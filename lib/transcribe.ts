import { GoogleGenerativeAI } from "@google/generative-ai";

export async function transcribeAudio(file: File, modelName: string = "gemini-2.0-flash") {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;

    if (!apiKey) {
        throw new Error("API Key Google tidak ditemukan. Pastikan NEXT_PUBLIC_GOOGLE_API_KEY diatur di .env.local");
    }

    // Helper to run transcription
    const runTranscription = async (currentModel: string): Promise<string> => {
        try {
            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: currentModel });

            // Convert File to Base64
            const base64Data = await fileToGenerativePart(file);

            const result = await model.generateContent([
                "Transkripsikan file audio/video ini sepenuhnya ke dalam teks. Jangan tambahkan komentar apapun, hanya hasil transkrip murni. Gunakan bahasa asli dari audio tersebut.",
                {
                    inlineData: {
                        data: base64Data,
                        mimeType: file.type || "audio/mp3",
                    }
                }
            ]);

            return result.response.text();
        } catch (error: any) {
            // Check for specific error types that warrant a fallback
            const isQuotaError = error.message?.includes("429") || error.message?.includes("quota") || error.message?.includes("exhausted");
            const isNotFoundError = error.message?.includes("404") || error.message?.includes("not found");

            // If it was the primary model and failed, try fallback
            if ((isQuotaError || isNotFoundError) && currentModel !== "gemini-flash-latest") {
                console.warn(`Model ${currentModel} failed. Falling back to gemini-flash-latest.`);
                return runTranscription("gemini-flash-latest");
            }

            // Re-throw if it's already the fallback or a different error
            if (isQuotaError) {
                throw new Error(`Kuota API Google terlampaui (pada model ${currentModel}). Silakan coba lagi nanti.`);
            }
            throw error;
        }
    };

    return runTranscription(modelName);
}

// Helper: Convert File to Base64 string (raw data, no prefix)
async function fileToGenerativePart(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result as string;
            const base64Data = base64String.split(',')[1];
            resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}
