import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Groq from 'groq-sdk';

dotenv.config();
console.log("Groq API Key loaded:", process.env.GROQ_API_KEY ? "YES ✅" : "NO ❌");

const app = express();
app.use(cors());
app.use(express.json());

// Initialize the Groq Engine
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const modelName = "llama-3.1-8b-instant"; // Fast, reliable, generous free limits

// --- ENDPOINT 1: Generate a Dynamic Question ---
app.post('/api/generate-question', async (req, res) => {
    try {
        const { scores, trait1, trait2 } = req.body;
        
        const prompt = `You are the core diagnostic engine of a stark, neo-brutalist web app.
        Generate ONE brief, everyday situational multiple-choice question to determine if a user leans toward '${trait1}' or '${trait2}' in the MBTI framework.
        
        CRITICAL CONSTRAINTS:
        1. Length: The scenario must be incredibly short (maximum 1 or 2 sentences).
        2. Simplicity: Use basic, everyday vocabulary. No clinical jargon.
        3. Context: Frame it around highly common daily events (e.g., getting a text, organizing a desk, a canceled plan) rather than abstract or high-stakes philosophical problems.
        4. Tone: Stark, direct, and slightly edgy. No fluff.

        Current user profile scores: E:${scores.E}, I:${scores.I}, S:${scores.S}, N:${scores.N}, T:${scores.T}, F:${scores.F}, J:${scores.J}, P:${scores.P}.
        
        You MUST return ONLY a valid JSON object. Format exactly like this:
        {
            "text": "The short scenario/question text.",
            "options": [
                {"text": "Short action leaning toward ${trait1}", "trait": "${trait1}"},
                {"text": "Short action leaning toward ${trait2}", "trait": "${trait2}"}
            ]
        }
        `;

        const chatCompletion = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: modelName,
            temperature: 0.9,
            response_format: { type: "json_object" } // Forces clean JSON output
        });

        res.json(JSON.parse(chatCompletion.choices[0].message.content));
    } catch (error) {
        console.error("Groq Generation Error:", error.message);
        res.status(500).json({ error: "Failed to synthesize question." });
    }
});

// --- ENDPOINT 2: Generate Strategic Career Paths ---
// --- ENDPOINT 2: Generate Strategic Paths & Enriched Data ---
app.post('/api/generate-careers', async (req, res) => {
    try {
        const { type, scores } = req.body;
        
        // Define global rarity and temperament data statically for speed
        const mbtiStats = {
            "INTJ": { rarity: "2.1%", guild: "Analysts (Strategic Thinkers)" },
            "INTP": { rarity: "3.3%", guild: "Analysts (Strategic Thinkers)" },
            "ENTJ": { rarity: "1.8%", guild: "Analysts (Strategic Thinkers)" },
            "ENTP": { rarity: "3.2%", guild: "Analysts (Strategic Thinkers)" },
            "INFJ": { rarity: "1.5%", guild: "Diplomats (Empathetic Idealists)" },
            "INFP": { rarity: "4.4%", guild: "Diplomats (Empathetic Idealists)" },
            "ENFJ": { rarity: "2.5%", guild: "Diplomats (Empathetic Idealists)" },
            "ENFP": { rarity: "8.1%", guild: "Diplomats (Empathetic Idealists)" },
            "ISTJ": { rarity: "11.6%", guild: "Sentinels (Practical Organizers)" },
            "ISFJ": { rarity: "13.8%", guild: "Sentinels (Practical Organizers)" },
            "ESTJ": { rarity: "8.7%", guild: "Sentinels (Practical Organizers)" },
            "ESFJ": { rarity: "12.3%", guild: "Sentinels (Practical Organizers)" },
            "ISTP": { rarity: "5.4%", guild: "Explorers (Spontaneous Creators)" },
            "ISFP": { rarity: "8.8%", guild: "Explorers (Spontaneous Creators)" },
            "ESTP": { rarity: "4.3%", guild: "Explorers (Spontaneous Creators)" },
            "ESFP": { rarity: "8.5%", guild: "Explorers (Spontaneous Creators)" }
        };

        const prompt = `
        The user has just completed a psychometric test and resulted in the MBTI type: ${type}.
        Their raw scores were E:${scores.E}, I:${scores.I}, S:${scores.S}, N:${scores.N}, T:${scores.T}, F:${scores.F}, J:${scores.J}, P:${scores.P}.
        
        Generate two things:
        1. 4 highly detailed, unconventional career paths that fit them perfectly.
        2. A list of 5 very famous, highly recognizable historical or modern figures who are widely considered to have the ${type} personality type. Choose people from 5 completely different fields (e.g., Science, Film, Politics, Business, Literature).
        
        Return ONLY a valid JSON object. Format exactly like this:
        {
            "careers": [
                {"name": "Career Title", "reason": "1-sentence explanation of why it fits."}
            ],
            "famousPeople": [
                {"name": "Famous Person Name", "field": "Their Field", "note": "One short sentence on why they embody this type."}
            ]
        }
        `;

        const chatCompletion = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: modelName,
            temperature: 0.7,
            response_format: { type: "json_object" }
        });

        const parsedData = JSON.parse(chatCompletion.choices[0].message.content);
        
        // Attach the static temperament data to the AI payload before sending it back
        parsedData.stats = mbtiStats[type] || { rarity: "Unknown", guild: "Unknown" };
        
        res.json(parsedData); 
    } catch (error) {
        console.error("Groq Data Gen Error:", error.message);
        res.status(500).json({ error: "Failed to generate enriched data." });
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Secure VibeType gateway running on http://localhost:${PORT}`));