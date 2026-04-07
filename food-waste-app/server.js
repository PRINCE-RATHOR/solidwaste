const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenAI } = require('@google/genai');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;

app.post('/api/chat', async (req, res) => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const { message } = req.body;
        
        let prompt = `You are an advanced, futuristic AI assistant integrated into a high-end environmental app focusing on food delivery waste in India. The user says: "${message}". Please respond concisely (under 3 sentences) with factual, eco-friendly strategies or data. Maintain a professional, AI persona.`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        res.json({ reply: response.text });
    } catch (error) {
        console.error("AI Gen Error:", error);
        res.status(500).json({ reply: "[Connection Error]: Warning, neural uplink to GEMINI failed. Please check your API key in the .env file." });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Neural Net Backend running on http://localhost:${PORT}`);
    console.log(`Add your GEMINI_API_KEY to the .env file to enable the AI.`);
});
