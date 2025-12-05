require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Submission = require('./models/Submission');

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Gemini Setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'AI Lifestyle Architect Backend Running' });
});

app.post('/api/analyze-lifestyle', async (req, res) => {
    try {
        const userProfile = req.body;
        console.log("Analyzing profile for:", userProfile.bio?.name);

        // Prompt Construction (Updated Model)
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        // Strict Nutritionist System Prompt as per PRD
        const systemPrompt = `
      SYSTEM: You are a strict but practical Indian nutritionist. Your goal is to improve health using MINIMAL lifestyle disruption.
      User eats staple food regularly. You MUST adapt suggestions to user's staple.
      
      TASK:
      1. Calculate BMI based on height (${userProfile.bio.height}cm) and weight (${userProfile.bio.weight}kg).
      2. Detect time gaps between meals and sleep using the provided schedule.
      3. Detect sugar spikes based on snacks & sugar frequency (${userProfile.sugar?.consumes ? 'Consumes Sugar' : 'No Sugar'}).
      4. Generate minimal-change routine (no unrealistic foods).
      5. Output STRICT JSON ONLY. No markdown formatting. No text before or after.
      
      Response Format (JSON):
      {
        "calculated_bmi": number,
        "current_health_status": "string",
        "critical_red_flags": ["string"],
        "suggested_routine_table": [
          { "time": "HH:MM", "activity": "string", "reason": "string" }
        ]
      }
      
      User Data: ${JSON.stringify(userProfile)}
    `;

        let jsonResponse;
        try {
            const result = await model.generateContent(systemPrompt);
            const response = await result.response;
            const text = response.text();
            const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
            jsonResponse = JSON.parse(cleanText);
        } catch (apiError) {
            console.error("Gemini API Failed, switching to Mock Fallback:", apiError.message);
            jsonResponse = generateMockResponse(userProfile);
        }

        // Save to MongoDB
        try {
            const submission = new Submission({
                ...userProfile,
                aiResponse: jsonResponse
            });
            await submission.save();
            console.log("Submission saved to DB");
        } catch (dbError) {
            console.error("DB Save Error:", dbError);
        }

        res.json(jsonResponse);

    } catch (error) {
        console.error("Analysis Error:", error);
        res.status(500).json({ error: "Failed to analyze lifestyle", details: error.message });
    }
});

// Mock Fallback Generator (Deterministic Logic)
function generateMockResponse(profile) {
    const heightM = profile.bio.height / 100;
    const bmi = profile.bio.weight / (heightM * heightM);

    let status = "Normal";
    if (bmi < 18.5) status = "Underweight";
    else if (bmi >= 25 && bmi < 30) status = "Overweight";
    else if (bmi >= 30) status = "Obese";

    const flags = [];
    if (profile.sugar?.consumes) flags.push("High Sugar Intake detected via " + (profile.sugar.sources?.join(', ') || "sweets"));
    if (profile.staple?.heavyRiceEater) flags.push("Carbohydrate loading detected (Heavy Rice)");
    const sleepHour = parseInt(profile.bioRhythm?.sleepTime?.split(':')[0] || "23");
    if (sleepHour >= 0 && sleepHour < 4) flags.push("Late Sleep Cycle disrupts Circadian Rhythm");

    return {
        "calculated_bmi": parseFloat(bmi.toFixed(1)),
        "current_health_status": status,
        "critical_red_flags": flags.length > 0 ? flags : ["None! Good job."],
        "suggested_routine_table": [
            { "time": "07:00", "activity": "Wake Up + 500ml Water", "reason": "Kickstart metabolism" },
            { "time": "08:30", "activity": "Protein-rich Breakfast", "reason": "Sustain energy, avoid sugar spike" },
            { "time": "13:00", "activity": "Balanced Lunch (Fiber first)", "reason": "Reduce glycemic load of staple" },
            { "time": "17:00", "activity": "Light Snack (Nuts/Fruit)", "reason": "Prevent pre-dinner hunger crash" },
            { "time": "20:00", "activity": "Light Dinner", "reason": "Aid digestion before sleep" },
            { "time": "22:30", "activity": "Tech Detox + Sleep", "reason": "Optimize melatonin production" }
        ]
    };
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
