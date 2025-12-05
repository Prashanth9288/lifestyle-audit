require('dotenv').config();
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
console.log("Debug: API Key loaded:", process.env.GEMINI_API_KEY ? "Yes (Starts with " + process.env.GEMINI_API_KEY.substring(0, 4) + ")" : "No");

async function checkModels() {
    try {
        console.log("Checking specific model versions...");
        // including -001 and latest variants
        const models = [
            "gemini-1.5-flash-001",
            "gemini-1.5-flash",
            "gemini-1.5-pro-001",
            "gemini-1.5-pro",
            "gemini-pro"
        ];

        for (const modelName of models) {
            try {
                console.log(`Testing: ${modelName}`);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent("Hello");
                console.log(`✅ SUCCESS: '${modelName}' is working!`);
                return;
            } catch (e) {
                console.log(`❌ FAILED: '${modelName}' - ${e.message.substring(0, 100)}...`);
            }
        }
        console.log("All attempts failed.");
    } catch (error) {
        console.error("Fatal Error:", error);
    }
}

checkModels();
