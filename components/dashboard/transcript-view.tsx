import React from 'react';
import { FileText, Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface TranscriptViewProps {
    text: string;
}

export function TranscriptView({ text }: TranscriptViewProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full min-h-[400px]">
            <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-gray-500" />
                    <h2 className="font-semibold text-gray-700">Transkrip Asli</h2>
                </div>
                <button
                    onClick={handleCopy}
                    className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-gray-500 hover:text-gray-700"
                    title="Salin Teks"
                >
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 text-gray-600 leading-relaxed text-sm lg:text-base whitespace-pre-wrap">
                {text ? text : <span className="text-gray-400 italic">Hasil transkripsi akan muncul di sini...</span>}
            </div>
        </div>
    );
}
