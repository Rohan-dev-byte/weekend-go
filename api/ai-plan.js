// Vercel Serverless Function (and shared handler for local server.js)
// Recommends trips and exact budget splits based on the user's exact budget using Google Gemini API.
// Includes automatic fallback across verified Gemini Flash models on temporary 503/429 spikes.

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash",
  "gemini-flash-lite-latest"
];

async function callSingleModel(modelName, promptText, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;
  const response = await fetch(url, {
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
    const err = new Error(`Upstream status ${response.status}`);
    err.status = response.status;
    throw err;
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  if (!rawText) {
    throw new Error("Empty model response");
  }

  const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  return JSON.parse(cleaned);
}

async function callGeminiWithFallback({ city, budgetAmount, budgetScope, days, travelers, vibe, interests, targetDest }, apiKey) {
  const targetInstructions = targetDest
    ? [
        `- Desired Destination: ${targetDest}`,
        ``,
        `IMPORTANT: The user specifically wants to go to "${targetDest}" from "${city}" with Rs. ${budgetAmount} (${budgetScope}) for ${days} day(s).`,
        `Evaluate HONESTLY whether "${targetDest}" is realistic inside Rs. ${budgetAmount} (including actual trains/flights/visa/stay).`,
        `- If it IS realistic, set budgetCheck.fitsBudget = true and plan that trip.`,
        `- If it is NOT realistic (for example international trips like Lahore or distant flights on a tiny budget), set budgetCheck.fitsBudget = false, explain the REAL minimum budget needed in budgetCheck.verdict, give the realistic cost breakdown for "${targetDest}" in bestTrip (do NOT fake a Rs. 4,000 cost!), AND list 2 closer trips from ${city} in "alternatives" that ACTUALLY fit inside Rs. ${budgetAmount}.`
      ].join("\n")
    : [
        ``,
        `Recommend the BEST ${days}-day trip that genuinely fits inside Rs. ${budgetAmount} (${budgetScope}), plus 2 realistic alternative trip options from ${city}.`,
        `Set budgetCheck.fitsBudget = true and budgetCheck.verdict = "Fits your Rs. ${budgetAmount} budget!".`
      ].join("\n");

  const promptText = [
    `You are a smart, honest, practical Indian travel planner.`,
    `User Inputs:`,
    `- Starting City: ${city}`,
    `- Exact Budget: Rs. ${budgetAmount} (${budgetScope})`,
    `- Trip Duration: ${days} day(s)`,
    `- Travelers: ${travelers}`,
    `- Preferred Vibe: ${vibe}`,
    `- Extra Interests: ${interests || "None specified"}`,
    targetInstructions,
    `In "itinerary", provide exactly ${days} items ("Day 1" through "Day ${days}").`,
    `Return ONLY valid JSON with these exact keys:`,
    `{`,
    `  "budgetCheck": {`,
    `    "fitsBudget": true,`,
    `    "verdict": "Short clear verdict about whether the budget is enough (mention realistic minimum if over budget)"`,
    `  },`,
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

  let lastErr = null;
  for (const modelName of MODELS) {
    try {
      const result = await callSingleModel(modelName, promptText, apiKey);
      return { modelName, result };
    } catch (err) {
      lastErr = err;
      // Retry next fallback model on temporary overload/rate/not-found errors
      if ([404, 429, 500, 502, 503, 504].includes(err.status)) {
        continue;
      }
      throw err;
    }
  }
  throw lastErr || new Error("All AI models are temporarily busy.");
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "The trip planner service is not configured right now. Please try again later."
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
    const targetDest = String(body.targetDest || "").trim();

    if (!city || budgetAmount < 500) {
      return res.status(400).json({
        error: "Please enter a starting city and a budget of at least Rs. 500."
      });
    }

    const { modelName, result } = await callGeminiWithFallback(
      { city, budgetAmount, budgetScope, days, travelers, vibe, interests, targetDest },
      apiKey
    );

    return res.status(200).json({
      model: modelName,
      result
    });
  } catch (err) {
    // Never expose raw provider JSON or API key details to end users
    return res.status(503).json({
      error: "Our AI planner is busy right now. Please click 'Tell Me What Trip to Make' again in a moment."
    });
  }
};
