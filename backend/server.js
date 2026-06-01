import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,

  baseURL: "https://api.groq.com/openai/v1",
});

app.post("/parse", async (req, res) => {
  const { clipboardText, fields } = req.body;
  console.log("Received fields:", fields);

  try {
    const prompt = `Extract data from the text to fill the fields. Return ONLY a flat JSON object (no markdown/text).
    RULES:
    1. Keys MUST perfectly match the "label" property. Translate if needed.
    2. If a field has "choices", the value MUST exactly match one item from that array.
    3. Omit fields that cannot be filled.

    Fields: ${JSON.stringify(fields)}
    Text: "${clipboardText}"`;




   // const prompt = `
   // You are a form autofill AI.
//
   // Return ONLY valid JSON.
//
   // Form fields:
   // ${JSON.stringify(fields, null, 2)}
//
   // Clipboard text:
   // """
   // ${clipboardText}
   // """
   // `;

    const completion = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",

      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],

      temperature: 0,
    });

    const content = completion.choices[0].message.content;

    const cleaned = content
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    res.json(JSON.parse(cleaned));
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Parsing failed",
    });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
