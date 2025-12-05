const mongoose = require('mongoose');

const SubmissionSchema = new mongoose.Schema({
    bio: {
        name: String,
        age: Number,
        height: Number,
        weight: Number
    },
    sugar: {
        consumes: Boolean,
        frequency: String,
        sources: [String]
    },
    staple: {
        type: { type: String }, // 'type' is reserved in mongoose schema if not careful, but inside nested object usually ok. Safe to use type: String
        heavyRiceEater: Boolean
    },
    formattedMeals: Object, // Store the raw meals object
    bioRhythm: {
        sleepTime: String,
        wakeTime: String
    },
    aiResponse: Object, // Store the full Gemini response
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Submission', SubmissionSchema);
