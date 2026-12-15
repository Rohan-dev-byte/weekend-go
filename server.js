// Simple zero-dependency local server for WeekendGo + Gemini AI (/api/ai-plan)
// Run with: node server.js

const http = require("http");
const fs = require("fs");
const path = require("path");
const aiPlanHandler = require("./api/ai-plan");

// Load .env file if present (without needing dotenv package)
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex > 0) {
      const k = trimmed.slice(0, eqIndex).trim();
      const v = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
      if (!process.env[k]) process.env[k] = v;
    }
  }
}

const PORT = process.env.PORT || 3000;
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

// Express-style response wrapper for api/ai-plan.js
function wrapRes(nodeRes) {
  return {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(obj) {
      nodeRes.writeHead(this.statusCode, { "Content-Type": "application/json; charset=utf-8" });
      nodeRes.end(JSON.stringify(obj));
    }
  };
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url, `http://localhost:${PORT}`);

  if (reqUrl.pathname === "/api/ai-plan") {
    let rawBody = "";
    req.on("data", (chunk) => {
      rawBody += chunk;
      if (rawBody.length > 1e5) req.destroy();
    });
    req.on("end", async () => {
      req.body = rawBody || "{}";
      await aiPlanHandler(req, wrapRes(res));
    });
    return;
  }

  // Serve static website files safely
  const safePath = reqUrl.pathname === "/" ? "index.html" : reqUrl.pathname.replace(/^\/+/, "");
  const allowedFiles = new Set(["index.html", "style.css", "script.js"]);
  if (!allowedFiles.has(safePath)) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
    return;
  }

  const filePath = path.join(__dirname, safePath);
  const ext = path.extname(filePath);
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500, { "Content-Type": "text/plain" });
      res.end("Error loading file");
      return;
    }
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
});

server.listen(PORT, () => {
  const hasKey = Boolean(process.env.GEMINI_API_KEY);
  console.log(`WeekendGo running at http://localhost:${PORT}`);
  console.log(`Gemini API key loaded on server: ${hasKey ? "YES" : "NO (paste key in UI or add .env)"}`);
});
