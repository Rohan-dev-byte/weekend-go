# WeekendGo — Ready-to-Publish Website (with Google Gemini AI)

WeekendGo is an interactive 2-day weekend trip planner powered by **Google Gemini API (`gemini-2.5-flash`)** through a secure backend endpoint (`/api/ai-plan`).

## 1. Get Your Free Google Gemini API Key
1. Go to [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey) and sign in with Google.
2. Click **Create API Key** and copy your key.

## 2. Run Locally (with Real AI)
1. Copy `.env.example` to `.env` and paste your key:
   ```
   GEMINI_API_KEY=your_actual_key_here
   ```
2. Start the local server (no `npm install` needed):
   ```
   node server.js
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 3. Publish Online on Vercel (Recommended — Keeps Your Key Safe!)
1. Push this `weekend-go` folder to GitHub (`.gitignore` already excludes `.env` so your key stays private, and `.vercelignore` excludes `.pptx` and `.md` files).
2. Go to [https://vercel.com](https://vercel.com), click **Add New Project**, and import your repository.
3. In Vercel → **Settings → Environment Variables**, add:
   - Name: `GEMINI_API_KEY`
   - Value: *(your Google AI Studio key)*
4. Click **Deploy** — you get a live `https://...vercel.app` website where `/api/ai-plan` runs securely on Vercel!
