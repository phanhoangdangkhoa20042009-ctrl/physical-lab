
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || '';
if (!API_KEY) {
    console.error('Missing GEMINI_API_KEY environment variable');
    process.exit(1);
}

async function listModels() {
    const genAI = new GoogleGenerativeAI(API_KEY);
    try {
        // Did not find a direct listModels method in the main class in some versions,
        // but typically it's implied or we test a few.
        // Actually, let's just try multiple models and see which one returns 200.
        const models = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-pro", "gemini-1.0-pro"];

        for (const m of models) {
            console.log("Testing model:", m);
            const model = genAI.getGenerativeModel({ model: m });
            try {
                const _result = await model.generateContent("Hi");
                console.log(`[SUCCESS] Model ${m} works!`);
                return;
            } catch (e) {
                console.log(`[FAIL] Model ${m}: ${e.message || e.statusText}`);
            }
        }
    } catch (e) {
        console.error("Global Error:", e);
    }
}

listModels();
