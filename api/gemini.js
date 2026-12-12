import { GoogleGenerativeAI } from '@google/generative-ai';

// Vercel Serverless Function Handler
export default async function handler(req, res) {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle preflight
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { prompt, imageBase64, systemInstruction, responseMode = 'text' } = req.body;

        // Get API key from environment
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return res.status(500).json({
                success: false,
                message: 'API key not configured'
            });
        }

        // Initialize Gemini
        const genAI = new GoogleGenerativeAI(apiKey);
        const modelName = 'gemini-1.5-flash';

        const generationConfig = responseMode === 'json'
            ? { responseMimeType: 'application/json' }
            : {};

        const model = genAI.getGenerativeModel({
            model: modelName,
            systemInstruction,
            generationConfig
        });

        // Prepare content
        let contentPart = [prompt];
        if (imageBase64) {
            const data = imageBase64.split(',')[1] || imageBase64;
            contentPart = [
                prompt,
                { inlineData: { data, mimeType: 'image/jpeg' } }
            ];
        }

        // Generate content
        const result = await model.generateContent(contentPart);
        const text = result.response.text();

        return res.status(200).json({
            success: true,
            text,
            usedModel: modelName
        });

    } catch (error) {
        console.error('Gemini API Error:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal server error'
        });
    }
}
