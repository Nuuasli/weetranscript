import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { text, model: requestedModel } = await req.json();

        if (!text) {
            return NextResponse.json({ error: "Teks tidak boleh kosong" }, { status: 400 });
        }

        const apiKey = process.env.GOOGLE_API_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: "API Key Google tidak ditemukan" }, { status: 500 });
        }

        const runSummarization = async (currentModel: string): Promise<string> => {
            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: currentModel });

            const prompt = `
            Tolong ringkas transkrip berikut menjadi catatan yang terstruktur.
            Gunakan format Markdown.
            Struktur yang diinginkan:
            1. **Poin-poin Utama**: Daftar bullet point dari informasi penting.
            2. **Sub-judul**: Jika ada topik yang berbeda, pisahkan dengan sub-judul.
            3. **Kesimpulan Singkat**: 1-2 kalimat yang merangkum keseluruhan.
            
            Pastikan bahasa yang digunakan adalah **Bahasa Indonesia** yang baku namun mudah dipahami.
            
            Transkrip:
            ${text}
            `;

            try {
                const result = await model.generateContent(prompt);
                const response = await result.response;
                return response.text();
            } catch (error: any) {
                const isQuotaError = error.message?.includes("429") || error.message?.includes("quota");
                const isNotFoundError = error.message?.includes("404") || error.message?.includes("not found");

                if ((isQuotaError || isNotFoundError) && currentModel !== "gemini-flash-latest") {
                    console.warn(`Summarization with ${currentModel} failed. Falling back to gemini-flash-latest.`);
                    return runSummarization("gemini-flash-latest");
                }
                throw error;
            }
        };

        const targetModel = requestedModel || "gemini-2.0-flash";
        const summary = await runSummarization(targetModel);

        return NextResponse.json({ summary });

    } catch (error) {
        console.error("Summarization Error:", error);
        return NextResponse.json({ error: "Gagal membuat ringkasan" }, { status: 500 });
    }
}
