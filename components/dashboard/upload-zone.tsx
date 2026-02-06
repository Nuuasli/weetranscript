import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileAudio, Loader2, Link as LinkIcon, File } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadZoneProps {
    onFileSelect: (file: File) => void;
    onUrlSelect?: (url: string) => void;
    isProcessing: boolean;
}

export function UploadZone({ onFileSelect, onUrlSelect, isProcessing }: UploadZoneProps) {
    const [mode, setMode] = useState<'upload' | 'link'>('upload');
    const [url, setUrl] = useState('');

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            onFileSelect(acceptedFiles[0]);
        }
    }, [onFileSelect]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'audio/mpeg': ['.mp3'],
            'audio/wav': ['.wav'],
            'audio/m4a': ['.m4a'],
            'audio/x-m4a': ['.m4a'],
            'video/mp4': ['.mp4'],
        },
        maxFiles: 1,
        disabled: isProcessing || mode === 'link',
    });

    const handleUrlSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (url.trim() && onUrlSelect) {
            onUrlSelect(url.trim());
        }
    };

    return (
        <div className="flex flex-col gap-4">
            {/* Tabs */}
            <div className="flex p-1 bg-slate-100 rounded-lg self-center">
                <button
                    onClick={() => setMode('upload')}
                    disabled={isProcessing}
                    className={cn(
                        "px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2",
                        mode === 'upload' ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700",
                        isProcessing && "opacity-50 cursor-not-allowed"
                    )}
                >
                    <UploadCloud className="w-4 h-4" />
                    Upload File
                </button>
                <button
                    onClick={() => setMode('link')}
                    disabled={isProcessing}
                    className={cn(
                        "px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2",
                        mode === 'link' ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700",
                        isProcessing && "opacity-50 cursor-not-allowed"
                    )}
                >
                    <LinkIcon className="w-4 h-4" />
                    Link File Langsung
                </button>
            </div>

            {mode === 'upload' ? (
                <div
                    {...getRootProps()}
                    className={cn(
                        "border-2 border-dashed rounded-xl p-10 transition-all duration-300 ease-in-out cursor-pointer flex flex-col items-center justify-center text-center group bg-white",
                        isDragActive ? "border-blue-500 bg-blue-50/50" : "border-gray-300 hover:border-blue-400 hover:bg-slate-50",
                        isProcessing && "opacity-50 cursor-not-allowed"
                    )}
                >
                    <input {...getInputProps()} />

                    <div className="bg-blue-100 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
                        {isProcessing ? (
                            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                        ) : (
                            <UploadCloud className="w-8 h-8 text-blue-600" />
                        )}
                    </div>

                    <h3 className="text-lg font-semibold text-gray-700 mb-1">
                        {isProcessing ? 'Sedang Memproses...' : 'Seret & Lepas File Audio/Video'}
                    </h3>
                    <p className="text-sm text-gray-500 mb-4 max-w-xs">
                        Mendukung MP3, WAV, M4A, dan MP4. Maksimal upload file untuk transkripsi AI.
                    </p>

                    {!isProcessing && (
                        <button className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
                            Pilih File
                        </button>
                    )}
                </div>
            ) : (
                <form onSubmit={handleUrlSubmit} className="bg-white border text-center border-gray-200 rounded-xl p-10 flex flex-col items-center justify-center gap-4">
                    <div className="bg-purple-100 p-4 rounded-full mb-2">
                        {isProcessing ? (
                            <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
                        ) : (
                            <LinkIcon className="w-8 h-8 text-purple-600" />
                        )}
                    </div>

                    <h3 className="text-lg font-semibold text-gray-700">
                        Link File Audio/Video Langsung
                    </h3>
                    <p className="text-sm text-gray-500 max-w-sm mb-2">
                        Masukkan link langsung yang berakhiran <b>.mp3, .mp4, .m4a</b>. <br />
                        <span className="text-xs text-red-500">(Maaf, belum support link YouTube/TikTok karena proteksi mereka cukup ketat 🙏)</span>
                    </p>

                    <div className="flex gap-2 w-full max-w-md">
                        <input
                            type="url"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="https://example.com/audio.mp3"
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            required
                            disabled={isProcessing}
                        />
                        <button
                            type="submit"
                            disabled={isProcessing}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                        >
                            Proses
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}
