
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || '';
if (!API_KEY) {
    console.error('Missing GEMINI_API_KEY environment variable');
    process.exit(1);
}

async function test() {
    console.log("Testing Gemini API with Key:", API_KEY.substring(0, 10) + "...");
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    try {
        const result = await model.generateContent("Hello, are you working?");
        const response = await result.response;
        console.log("Response:", response.text());
        console.log("SUCCESS!");
    } catch (error) {
        console.error("FAILURE:");
        console.error(error);
    }
}

test();
