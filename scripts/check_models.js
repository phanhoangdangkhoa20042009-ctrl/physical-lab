
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || '';
if (!API_KEY) {
    console.error('Missing GEMINI_API_KEY environment variable');
    process.exit(1);
}

async function checkModels() {
    const genAI = new GoogleGenerativeAI(API_KEY);
    const models = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-pro", "gemini-2.0-flash-exp"];

    console.log("=== CHECKING GEMINI MODELS (ESM) ===");

    for (const m of models) {
        process.stdout.write(`Testing ${m}... `);
        try {
            const model = genAI.getGenerativeModel({ model: m });
            // Use a simple prompt and limited output for speed
            const result = await model.generateContent({
                contents: [{ role: "user", parts: [{ text: "Hi" }] }],
                generationConfig: { maxOutputTokens: 5 }
            });
            const text = result.response.text();
            console.log(`[OK] Response: "${text.trim()}"`);
        } catch (e) {
            console.log(`[FAIL] Error: ${e.message}`);
        }
    }
}

checkModels();
