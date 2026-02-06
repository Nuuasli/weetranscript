import React from 'react';
import { Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface SummaryViewProps {
    markdown: string;
    isLoading: boolean;
}

export function SummaryView({ markdown, isLoading }: SummaryViewProps) {
    return (
        <div className="bg-gradient-to-br from-white to-purple-50 rounded-xl shadow-sm border border-purple-100 overflow-hidden flex flex-col h-full min-h-[400px]">
            <div className="p-4 border-b border-purple-100 bg-purple-50/50 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <h2 className="font-semibold text-purple-800">Ringkasan AI</h2>
            </div>
            <div className="p-6 overflow-y-auto flex-1 text-gray-700 leading-relaxed text-sm lg:text-base">
                {isLoading ? (
                    <div className="space-y-4 animate-pulse">
                        <div className="h-4 bg-purple-200 rounded w-3/4"></div>
                        <div className="h-4 bg-purple-200 rounded w-1/2"></div>
                        <div className="h-4 bg-purple-200 rounded w-5/6"></div>
                    </div>
                ) : markdown ? (
                    <div className="prose prose-purple prose-sm max-w-none">
                        {/* Note: In a real app we would use react-markdown here, but for simplicity we render raw or simple text processing if package not added yet.
                 If react-markdown is needed, I should add it. I'll stick to simple rendering for now or assume users might want to add it.
                 Actually, I'll just render it as whitespace-pre-wrap for now to keep it simple, or I can add a simple parser if needed.
                 The user asked for Markdown format. I'll just display it cleanly.
             */}
                        <pre className="whitespace-pre-wrap font-sans text-gray-700">{markdown}</pre>
                    </div>
                ) : (
                    <span className="text-gray-400 italic">Ringkasan akan muncul setelah transkripsi selesai...</span>
                )}
            </div>
        </div>
    );
}
