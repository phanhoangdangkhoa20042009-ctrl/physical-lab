import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { VertexAI } from "@google-cloud/vertexai";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Vertex AI
// Note: Project ID and Location will be auto-detected in Cloud Functions environment
// IF NOT, users might need to hardcode it or use process.env.GCLOUD_PROJECT
const vertex_ai = new VertexAI({ project: process.env.GCLOUD_PROJECT || 'physical-lab-hydro-2026', location: 'us-central1' });

const model = vertex_ai.getGenerativeModel({
    model: 'gemini-1.5-flash',
});

interface SimulationData {
    context: string; // "Elastic Collision", "Pendulum", etc.
    parameters: Record<string, any>; // { speed: 10, mass: 5 ... }
    question?: string; // Optional specific question
}

export const explainPhysicalPhenomenon = onCall({ cors: true }, async (request) => {
    // 1. Validate Authentication (Optional - for now open to all)
    // if (!request.auth) {
    //     throw new HttpsError('unauthenticated', 'User must be logged in.');
    // }

    const data = request.data as SimulationData;
    const { context, parameters, question } = data;

    logger.info("AI Request Received", { context, parameters });

    try {
        // 2. Construct Prompt
        const prompt = `
        Role: You are a friendly and expert high school physics tutor.
        Context: The student is running a "${context}" simulation.
        Current Parameters: ${JSON.stringify(parameters)}
        
        Student Question: ${question || "Explain what is happening in this simulation right now based on the parameters."}
        
        Instruction: 
        - Provide a concise explanation (max 3 sentences).
        - Use simple language suitable for Vietnamese high school students.
        - Mention specific physics laws if relevant (e.g. Conservation of Momentum).
        - Reply in Vietnamese.
        `;

        // 3. Call Gemini
        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.candidates?.[0].content.parts[0].text;

        if (!text) {
            throw new Error("No response from AI model.");
        }

        return {
            success: true,
            explanation: text.trim()
        };

    } catch (error) {
        logger.error("AI Error", error);
        throw new HttpsError('internal', 'Failed to generate explanation.', error);
    }
});

// ========== GEMINI API PROXY (for Second Brain & AI Assistant) ==========
// This function acts as a secure proxy to Gemini API, keeping API keys server-side

interface GeminiRequest {
    prompt: string;
    imageBase64?: string;
    systemInstruction?: string;
    responseMode?: 'text' | 'json';
}

export const callGeminiAPI = onCall({ cors: true }, async (request) => {
    const data = request.data as GeminiRequest;
    const { prompt, imageBase64, systemInstruction, responseMode = 'text' } = data;

    logger.info("Gemini API Proxy Request", { hasImage: !!imageBase64, responseMode });

    try {
        // Get API key from Firebase environment config
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new HttpsError('failed-precondition', 'GEMINI_API_KEY not configured. Run: firebase functions:config:set gemini.api_key="YOUR_KEY"');
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const generationConfig = responseMode === 'json' ? { responseMimeType: 'application/json' } : undefined;
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.0-flash-exp',
            systemInstruction: systemInstruction || undefined,
            generationConfig
        });

        let result;
        if (imageBase64) {
            // Handle image + text request
            result = await model.generateContent([
                prompt,
                {
                    inlineData: {
                        data: imageBase64,
                        mimeType: 'image/jpeg'
                    }
                }
            ]);
        } else {
            // Text-only request
            result = await model.generateContent(prompt);
        }

        const response = result.response;
        const text = response.text();

        if (!text) {
            throw new Error("No response from Gemini model.");
        }

        logger.info("Gemini API Response Generated", { length: text.length });

        return {
            success: true,
            text: text,
            usedModel: 'gemini-2.0-flash-exp'
        };

    } catch (error: any) {
        logger.error("Gemini API Error", error);

        // Return user-friendly error messages
        if (error.message?.includes('API key not valid')) {
            throw new HttpsError('permission-denied', 'Invalid API key configured.');
        }
        if (error.status === 429) {
            throw new HttpsError('resource-exhausted', 'API quota exceeded. Please try again later.');
        }

        throw new HttpsError('internal', 'Failed to generate AI response.', error.message);
    }
});
