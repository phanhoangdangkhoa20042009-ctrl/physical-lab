const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Health check
app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'Physical Lab API' });
});

// Gemini API endpoint
app.post('/api/gemini', async (req, res) => {
    try {
        const { prompt, imageBase64, systemInstruction, responseMode = 'text' } = req.body;

        // Get API key from environment
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.error('❌ GEMINI_API_KEY not set');
            return res.status(500).json({
                success: false,
                message: 'API key not configured'
            });
        }

        console.log('✅ API Key found, initializing Gemini...');

        // Initialize Gemini
        const genAI = new GoogleGenerativeAI(apiKey);
        const modelName = 'gemini-1.5-flash-latest'; // Use latest flash model

        const model = genAI.getGenerativeModel({
            model: modelName,
            systemInstruction,
            ...(responseMode === 'json' && {
                generationConfig: { responseMimeType: 'application/json' }
            })
        });

        console.log(`🤖 Using model: ${modelName}`);

        // Prepare content
        let contentPart = [prompt];
        if (imageBase64) {
            const data = imageBase64.split(',')[1] || imageBase64;
            contentPart = [
                prompt,
                { inlineData: { data, mimeType: 'image/jpeg' } }
            ];
        }

        console.log('📤 Sending request to Gemini...');

        // Generate content
        const result = await model.generateContent(contentPart);
        const text = result.response.text();

        console.log('✅ Response received');

        return res.status(200).json({
            success: true,
            text,
            usedModel: modelName
        });

    } catch (error) {
        console.error('❌ Gemini API Error:', error);
        console.error('Error details:', {
            message: error.message,
            status: error.status,
            statusText: error.statusText
        });
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal server error',
            details: error.status ? `HTTP ${error.status}` : undefined
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 API running on port ${PORT}`);
});
