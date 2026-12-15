# WeekendGo — Interactive Demo & Speaking Guide

## What Is Inside This Folder
- `index.html`, `style.css`, `script.js` — Interactive frontend (slider, wishlist, itinerary popup, cost calculator, AI Planner UI, forms)
- `api/ai-plan.js` — Vercel serverless backend calling **Google Gemini API (`gemini-3.5-flash-lite`)**
- `server.js` — Local Node.js server (`node server.js` at `http://localhost:3000`)
- `.env.example` — Template showing where to put `GEMINI_API_KEY` (never commit `.env`!)
- `WeekendGo_Presentation.pptx` — 9 short slides explaining everything including the Gemini API

---

## 30-Second Intro (Say It Naturally)
> "Hi everyone! My project is **WeekendGo**. When people only have Saturday and Sunday free on a tight budget, finding a realistic 2-day trip takes too long.
> On WeekendGo, you can filter trips with a live budget slider, calculate exact per-person costs, and even ask our built-in **Google Gemini AI Trip Planner** for a custom Saturday-Sunday plan from your city."

---

## 1-Minute Live Demo Steps
1. **Explore & Filter:** Slide the budget or click **Beach** / **Hills & Nature** to show instant filtering.
2. **Wishlist & Popup:** Heart a card, open **Saved**, and click **View 2-Day Plan** -> **Copy 2-Day Plan**.
3. **AI Trip Planner (Google Gemini):** Go to **AI Weekend Trip Planner**, enter your city (e.g., `Pune`), pick a budget & vibe, and click **Generate AI Weekend Plan** -> click **Use This AI Plan in Enquiry Form**.
4. **Cost Calculator & Save:** Adjust travelers/stay tier and save an enquiry.

---

## Exact Answers for Teacher Questions About the AI & API Key

- **"Which AI and API key did you use?"**
  *"We used the **Google Gemini API** with the **`gemini-3.5-flash-lite`** model, using a free `GEMINI_API_KEY` from **Google AI Studio** (`aistudio.google.com/apikey`)."*

- **"Where did you put the API key? Is it safe?"**
  *"We did NOT hardcode the API key in public HTML or frontend JavaScript, because anyone could view-source and steal it. Instead, the frontend calls our `/api/ai-plan` endpoint (`api/ai-plan.js` on Vercel or `server.js` locally), which reads `GEMINI_API_KEY` safely from environment variables."*

- **"How is the website reactive?"**
  *"JavaScript holds one central `state` object for filters, wishlist, and the cost calculator, so every click or slider change updates the page immediately without refreshing."*
