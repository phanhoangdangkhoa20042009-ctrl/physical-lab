
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "TEST_INVALID_KEY_12345";

async function test() {
    console.log("Testing Gemini API with INVALID key:", API_KEY);
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    try {
        await model.generateContent("Hello");
        console.log("UNEXPECTED SUCCESS (Should have failed)");
    } catch (error) {
        console.log("--- ERROR CAUGHT ---");
        console.log("Message:", error.message);
        console.log("Status:", error.status);
        console.log("Full Error Object keys:", Object.keys(error));

        // Simulate the logic in geminiService.ts
        if (error.message?.includes("API key not valid") || error.status === 400 || error.status === 401) {
            console.log(">>> VERIFICATION SUCCESS: Logic correctly identifies this as Auth Error (401).");
        } else {
            console.log(">>> VERIFICATION FAILURE: Logic would NOT catch this error.");
        }
    }
}

test();
