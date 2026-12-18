// YeBente Wavelength foundation server: static landing only, no wallet API yet.
// Self-host: npm install && npm start (see README.md). The same public/ folder
// also serves statically with no server (see vercel.json).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const PUBLIC = path.join(ROOT, "public");
const PORT = Number(process.env.PORT || 8651);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".woff2": "font/woff2", ".ttf": "font/ttf" };
const json = (res, status, body) => res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify(body));

function serveStatic(req, res, pathname) {
  const rel = pathname === "/" ? "index.html" : pathname.replace(/^\//, "");
  const file = path.join(PUBLIC, rel);
  if (!file.startsWith(PUBLIC + path.sep) && file !== PUBLIC) return false;
  try {
    const st = fs.statSync(file);
    if (!st.isFile()) return false;
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    return res.end(req.method === "HEAD" ? undefined : fs.readFileSync(file));
  } catch { return false; }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/healthz") { res.writeHead(200, { "Content-Type": "text/plain" }).end("ok"); return; }
  if (url.pathname.startsWith("/api/")) return json(res, 404, { error: "Not found" });
  if (!serveStatic(req, res, url.pathname)) json(res, 404, { error: "Not found" });
});

server.listen(PORT, process.env.HOST || "127.0.0.1", () => console.log("YeBente Wavelength on %s:%s", process.env.HOST || "127.0.0.1", PORT));
