const http = require("http");
const fs = require("fs/promises");
const path = require("path");

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const SCORE_FILE = path.join(DATA_DIR, "scores.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

async function ensureDataFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(SCORE_FILE);
  } catch {
    await fs.writeFile(SCORE_FILE, "[]\n", "utf8");
  }
}

async function readScores() {
  await ensureDataFile();
  try {
    const raw = await fs.readFile(SCORE_FILE, "utf8");
    const scores = JSON.parse(raw);
    return Array.isArray(scores) ? scores : [];
  } catch {
    return [];
  }
}

async function writeScores(scores) {
  await ensureDataFile();
  await fs.writeFile(SCORE_FILE, `${JSON.stringify(scores, null, 2)}\n`, "utf8");
}

function cleanScore(input) {
  const name = String(input.name || "匿名耄耋").trim().slice(0, 18) || "匿名耄耋";
  const distance = clampNumber(input.distance, 0, 999999);
  const fish = clampNumber(input.fish, 0, 999999);
  const combo = clampNumber(input.combo, 1, 99);
  const reason = String(input.reason || "").trim().slice(0, 80);
  const skin = ["gentleman", "agent", "hoodie", "wizard", "samurai", "astronaut"].includes(input.skin) ? input.skin : "gentleman";
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name,
    distance,
    fish,
    combo,
    reason,
    skin,
    createdAt: new Date().toISOString()
  };
}

function clampNumber(value, min, max) {
  const number = Math.floor(Number(value));
  if (!Number.isFinite(number)) return min;
  return Math.max(min, Math.min(max, number));
}

function sortScores(scores) {
  return scores
    .sort((a, b) => b.distance - a.distance || b.fish - a.fish || b.combo - a.combo)
    .slice(0, 50);
}

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 1024 * 32) {
      throw new Error("Request body too large");
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(payload));
}

async function serveStatic(request, response, pathname) {
  const requested = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.resolve(ROOT, `.${decodeURIComponent(requested)}`);
  if (!filePath.startsWith(ROOT)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }
  try {
    const data = await fs.readFile(filePath);
    const type = MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    response.writeHead(200, {
      "Content-Type": type,
      "Cache-Control": type.startsWith("image/") ? "public, max-age=86400" : "no-store"
    });
    response.end(data);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}

async function handleRequest(request, response) {
  const url = new URL(request.url, `http://${request.headers.host || `${HOST}:${PORT}`}`);

  if (request.method === "GET" && url.pathname === "/api/health") {
    sendJson(response, 200, {
      ok: true,
      name: "dog-chase-maodie",
      version: "1.1.0",
      time: new Date().toISOString()
    });
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/leaderboard") {
    const scores = sortScores(await readScores()).slice(0, 10);
    sendJson(response, 200, { scores });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/score") {
    try {
      const body = await readBody(request);
      const payload = JSON.parse(body || "{}");
      const score = cleanScore(payload);
      const scores = sortScores([score, ...(await readScores())]);
      await writeScores(scores);
      sendJson(response, 201, { score, scores: scores.slice(0, 10) });
    } catch (error) {
      sendJson(response, 400, { error: "Invalid score payload" });
    }
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405);
    response.end("Method not allowed");
    return;
  }

  await serveStatic(request, response, url.pathname);
}

ensureDataFile()
  .then(() => {
    const server = http.createServer((request, response) => {
      handleRequest(request, response).catch(error => {
        console.error(error);
        sendJson(response, 500, { error: "Internal server error" });
      });
    });
    server.listen(PORT, HOST, () => {
      console.log(`大狗追耄耋已启动：http://${HOST}:${PORT}`);
    });
    process.on("SIGTERM", () => {
      server.close(() => process.exit(0));
    });
  })
  .catch(error => {
    console.error("启动失败", error);
    process.exit(1);
  });
