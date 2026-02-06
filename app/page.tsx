"use client";

import { useState } from "react";
import { UploadZone } from "@/components/dashboard/upload-zone";
import { TranscriptView } from "@/components/dashboard/transcript-view";
import { SummaryView } from "@/components/dashboard/summary-view";
import { transcribeAudio } from "@/lib/transcribe";
import { FileAudio, Settings } from "lucide-react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [transcript, setTranscript] = useState<string>("");
  const [summary, setSummary] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [status, setStatus] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("gemini-2.0-flash");

  const processFile = async (selectedFile: File) => {
    setFile(selectedFile);
    setLoading(true);
    setTranscript("");
    setSummary("");

    try {
      // 1. Transkripsi (Client-side)
      setStatus(`Mentranskripsi audio (${selectedModel})...`);
      const text = await transcribeAudio(selectedFile, selectedModel);
      setTranscript(text);

      // 2. Peringkasan (Server-side)
      setStatus(`Meringkas teks (${selectedModel})...`);
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, model: selectedModel }),
      });

      if (!response.ok) {
        throw new Error("Gagal membuat ringkasan.");
      }

      const data = await response.json();
      setSummary(data.summary);
      setStatus("Selesai!");

    } catch (error: any) {
      console.error(error);
      setStatus("Terjadi kesalahan: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const processUrl = async (url: string) => {
    setLoading(true);
    setStatus("Mendownload file (via Proxy)...");
    setTranscript("");
    setSummary("");

    try {
      // Panggil API Proxy kita sendiri
      const response = await fetch('/api/process-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Gagal memproses link.");
      }

      const blob = await response.blob();

      // Cek tipe konten
      if (blob.type.includes('text/html')) {
        throw new Error("Link valid, tapi sistem gagal menemukan file video didalamnya.");
      }

      // Tebak nama file dari URL atau konten type
      const filename = url.split('/').pop()?.split('?')[0] || "downloaded_file";
      const mimeType = blob.type || "audio/mp3";

      // Buat file object
      const downloadedFile = new File([blob], filename, { type: mimeType });

      // Lanjut ke proses file biasa
      await processFile(downloadedFile);

    } catch (error: any) {
      console.error("URL Error:", error);
      setStatus("Gagal memproses URL: " + error.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <FileAudio className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
              WeTranscript
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Model Selector */}
            <div className="hidden sm:flex items-center gap-2 bg-slate-100 rounded-lg p-1">
              <Settings className="w-4 h-4 text-gray-500 ml-2" />
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="bg-transparent text-sm font-medium text-gray-700 border-none focus:ring-0 cursor-pointer py-1 pr-8 pl-2"
              >
                <option value="gemini-2.0-flash">Gemini 2.0 Flash (Cepat)</option>
                <option value="gemini-flash-latest">Gemini 1.5 Flash (Stabil)</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Upload Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-1">
          <UploadZone
            onFileSelect={processFile}
            onUrlSelect={processUrl}
            isProcessing={loading}
          />
          {status && (
            <div className="px-6 pb-4 text-center mt-2 flex flex-col items-center">
              <span className={`text-sm font-medium ${status.includes("kesalahan") || status.includes("Gagal") ? "text-red-500" : "text-blue-600 animate-pulse"}`}>
                {status}
              </span>
              {status.includes("Kuota") && (
                <p className="text-xs text-gray-500 mt-1">Sistem mencoba beralih ke model cadangan...</p>
              )}
            </div>
          )}
        </section>

        {/* Results Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Transcript Column */}
          <section className="h-full">
            <TranscriptView text={transcript} />
          </section>

          {/* Summary Column */}
          <section className="h-full">
            <SummaryView markdown={summary} isLoading={loading && !summary} />
          </section>
        </div>
      </main>
    </div>
  );
}
