
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || '';
if (!API_KEY) {
    console.error('Missing GEMINI_API_KEY environment variable');
    process.exit(1);
}

async function test() {
    console.log("Testing Gemini API with provided key...");
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    try {
        const result = await model.generateContent("Hello");
        console.log("Response:", result.response.text());
        console.log("SUCCESS");
    } catch (error) {
        console.error("FAILURE CODE:", error);
        console.error("FAILURE MESSAGE:", error.message);
        if (error.response) {
            console.error("FAILURE RESPONSE:", JSON.stringify(error.response, null, 2));
        }
    }
}

test();
