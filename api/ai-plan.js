// Vercel Serverless Function (and shared handler for local server.js)
// Recommends trips and exact budget splits based on the user's exact budget using Google Gemini API.

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

async function callGemini({ city, budgetAmount, budgetScope, days, travelers, vibe, interests }, apiKey) {
  const promptText = [
    `You are a smart, practical Indian budget travel planner.`,
    `The user wants to know WHAT trip they should make strictly according to their budget.`,
    `User Inputs:`,
    `- Starting City: ${city}`,
    `- Exact Budget: Rs. ${budgetAmount} (${budgetScope})`,
    `- Trip Duration: ${days} day(s)`,
    `- Travelers: ${travelers}`,
    `- Preferred Vibe: ${vibe}`,
    `- Extra Interests: ${interests || "None specified"}`,
    ``,
    `Recommend the BEST ${days}-day trip that genuinely fits inside Rs. ${budgetAmount} (${budgetScope}), plus 2 realistic alternative trip options from ${city}.`,
    `In "itinerary", provide exactly ${days} items ("Day 1" through "Day ${days}").`,
    `Return ONLY valid JSON with these exact keys:`,
    `{`,
    `  "bestTrip": {`,
    `    "destination": "Place Name",`,
    `    "whyItFits": "1-2 short sentences explaining why this fits their exact budget",`,
    `    "transport": "Recommended bus/train/car option and approx duration",`,
    `    "totalEstimated": "Rs. X,XXX",`,
    `    "budgetSplit": {`,
    `      "travel": "Rs. X",`,
    `      "stay": "Rs. Y",`,
    `      "food": "Rs. Z",`,
    `      "activities": "Rs. W"`,
    `    },`,
    `    "itinerary": [`,
    `      { "day": "Day 1", "plan": "Morning -> Afternoon -> Evening activities" }`,
    `    ],`,
    `    "moneySavingTip": "One practical tip to stay under budget"`,
    `  },`,
    `  "alternatives": [`,
    `    { "destination": "Alt Place 1", "estimatedCost": "Rs. X,XXX", "reason": "1 short line why it works for this budget" },`,
    `    { "destination": "Alt Place 2", "estimatedCost": "Rs. X,XXX", "reason": "1 short line why it works for this budget" }`,
    `  ]`,
    `}`
  ].join("\n");

  const response = await fetch(GEMINI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: promptText }] }],
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json"
      }
    })
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errBody.slice(0, 200)}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  if (!rawText) {
    throw new Error("Gemini returned an empty response.");
  }

  const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  return JSON.parse(cleaned);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "GEMINI_API_KEY is not configured on the server yet.",
      needsKey: true
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const city = String(body.city || "").trim();
    const budgetAmount = Number(body.budgetAmount || 0);
    const budgetScope = String(body.budgetScope || "Per Person").trim();
    const days = Math.min(15, Math.max(1, Number(body.days || 2)));
    const travelers = Number(body.travelers || 2);
    const vibe = String(body.vibe || "Any").trim();
    const interests = String(body.interests || "").trim();

    if (!city || budgetAmount < 500) {
      return res.status(400).json({
        error: "Please enter a starting city and a budget of at least Rs. 500."
      });
    }

    const result = await callGemini(
      { city, budgetAmount, budgetScope, days, travelers, vibe, interests },
      apiKey
    );

    return res.status(200).json({
      model: "gemini-3.5-flash-lite",
      result
    });
  } catch (err) {
    return res.status(500).json({
      error: err.message || "Failed to generate AI budget trip plan."
    });
  }
};
