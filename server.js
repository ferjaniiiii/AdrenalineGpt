import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.post("/api/car-info", async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ error: "Missing query" });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" +
        GEMINI_API_KEY,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are AdrenalineGPT, an expert in cars. 
                  The user asks: "${query}".
                  Give detailed information about this car (history, specs, variants, motorsport if relevant).
                  Write in clear paragraphs, avoid unnecessary fluff.`
                }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API failed:", data);
      return res.status(500).json({ error: "Gemini API failed" });
    }

    const aiText =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No information found.";

    res.json({ info: aiText });
  } catch (error) {
    console.error("Gemini API error:", error);
    res.status(500).json({ error: "AI service failed" });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
