import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { url } = await req.json();

        if (!url) {
            return NextResponse.json({ error: 'URL diperlukan' }, { status: 400 });
        }

        console.log("Processing URL:", url);

        // 1. Fetch halaman/file
        // Trik: Gunakan User-Agent seperti bot sosial media agar website merender meta tags (Server Side Rendering)
        // alih-alih loading aplikasi berat (Client Side Rendering)
        const headers = {
            'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'
        };

        let response = await fetch(url, { headers });
        let contentType = response.headers.get('content-type') || '';

        // 2. Cek apakah ini file Media langsung, atau Halaman Web (HTML)
        if (contentType.includes('text/html')) {
            console.log("Detected HTML Page. Attempting to parse video URL...");
            const html = await response.text();

            // Cari meta tags umum (Open Graph)
            // Pola: <meta property="og:video" content="..." />
            // Pola: <meta property="og:video:secure_url" content="..." />

            const ogVideoRegex = /<meta\s+property="og:video"\s+content="([^"]+)"/i;
            const secureVideoRegex = /<meta\s+property="og:video:secure_url"\s+content="([^"]+)"/i;
            const twitterVideoRegex = /<meta\s+name="twitter:player:stream"\s+content="([^"]+)"/i;

            // JSON-LD Parsing (Schema.org) - Sering dipakai TikTok/Insta
            const jsonLdRegex = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/i;

            let match = html.match(ogVideoRegex) || html.match(secureVideoRegex) || html.match(twitterVideoRegex);
            let videoUrl = match ? match[1] : null;

            // Coba cari di JSON-LD jika regex biasa gagal
            if (!videoUrl) {
                const jsonMatch = html.match(jsonLdRegex);
                if (jsonMatch && jsonMatch[1]) {
                    try {
                        const json = JSON.parse(jsonMatch[1]);
                        // Cari contentUrl di struktur JSON
                        if (json.contentUrl) videoUrl = json.contentUrl;
                        if (Array.isArray(json) && json[0]?.contentUrl) videoUrl = json[0].contentUrl;
                    } catch (e) {
                        console.error("JSON-LD parse error", e);
                    }
                }
            }

            if (videoUrl) {
                // Decode HTML entities (fix &amp;)
                videoUrl = videoUrl.replace(/&amp;/g, '&');
                console.log("Found Video URL:", videoUrl);

                // Redirect fetch ke URL video asli
                response = await fetch(videoUrl, {
                    headers: {
                        // Saat fetch video asli, gunakan UA normal
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                    }
                });
                contentType = response.headers.get('content-type') || '';
            } else {
                console.warn("No video tag found. Returning original content.");
                // Fallback: biarkan apa adanya, mungkin client bisa handle atau fail
                // Atau kembalikan error spesifik
                return NextResponse.json({
                    error: 'Gagal mendeteksi video di halaman ini. Pastikan link publik atau coba link file langsung (.mp4).'
                }, { status: 422 });
            }
        }

        if (!response.ok) {
            return NextResponse.json({ error: `Gagal mengambil data: ${response.statusText}` }, { status: response.status });
        }

        // 3. Stream data kembali ke client (sebagai Proxy)
        // Penting: Ubah ke ArrayBuffer lalu return sebagai Response body
        const data = await response.arrayBuffer();

        return new NextResponse(data, {
            headers: {
                'Content-Type': contentType,
                'Content-Disposition': 'inline; filename="downloaded_media.mp4"',
                // Set agar browser tahu ini binary
            }
        });

    } catch (error: any) {
        console.error('Proxy Error:', error);
        return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
    }
}
