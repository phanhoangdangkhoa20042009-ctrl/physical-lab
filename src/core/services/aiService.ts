import { AntigravityClient } from "./AntigravityService";

const getApiKeys = (): string[] => {
    try {
        const local = localStorage.getItem('GEMINI_API_KEY');
        if (local) {
            return local.split(',').map(k => k.trim()).filter(k => k);
        }
    } catch (e) {
        // Safe check
    }
    const envKeys = import.meta.env.VITE_GEMINI_API_KEY;
    if (envKeys) {
        return envKeys.split(',').map((k: string) => k.trim()).filter((k: string) => k);
    }
    return [];
};

export const getAIExplanation = async (context: string, parameters: Record<string, any>, question?: string) => {
    const keys = getApiKeys();
    if (keys.length === 0) {
        throw new Error("Missing API Key. Please configure API Key in settings.");
    }

    try {
        const client = new AntigravityClient(keys);

        const prompt = `
        Role: You are a friendly and expert high school physics tutor.
        Context: The student is running a "${context}" simulation.
        Current Parameters: ${JSON.stringify(parameters)}
        
        Student Question: ${question || "Explain what is happening in this simulation right now based on the parameters."}
        
        Instruction: 
        - Provide a concise explanation (max 3 sentences).
        - Use simple language suitable for Vietnamese high school students.
        - Mention specific physics laws if relevant.
        - Analyze the specific values provided (e.g. why energy is decreasing or constant).
        - Reply in Vietnamese.
        `;

        const directResult = await client.generateContent(prompt);
        const text = directResult.result.response.text();

        return { success: true, explanation: text.trim() };
    } catch (error) {
        console.error("AI Service Error:", error);
        throw error;
    }
};
