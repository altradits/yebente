// Ye₿ente wallet standalone server: static app plus its API, behind a 20-sats unlock.
// Run: npm install && npm start   (see README.md and .env.example)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { isUnlocked, createUnlockInvoice, confirmUnlock, UNLOCK_SATS, unlockOff } from "./lib/unlock.js";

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

  if (url.pathname === "/api/unlock/invoice" && req.method === "POST") {
    try {
      const inv = await createUnlockInvoice();
      return json(res, 200, { ok: true, sats: UNLOCK_SATS, bolt11: inv.bolt11, paymentHash: inv.paymentHash, expiresAt: inv.expiresAt || null });
    } catch (e) { return json(res, 503, { ok: false, error: `Unlock invoice unavailable: ${e.message}` }); }
  }
  if (url.pathname === "/api/unlock/status" && req.method === "POST") {
    let body = {};
    try { const chunks = []; for await (const c of req) chunks.push(c); body = JSON.parse(Buffer.concat(chunks).toString() || "{}"); } catch { /* empty */ }
    const paid = await confirmUnlock(String(body.paymentHash || url.searchParams.get("hash") || ""), String(body.operatorCode || "")).catch(() => false);
    return json(res, 200, { ok: true, unlocked: paid === true, manual: paid === null });
  }

  if (url.pathname.startsWith("/api/yebente")) {
    if (!(await isUnlocked())) {
      return json(res, 402, { ok: false, error: `Locked. Pay the ${UNLOCK_SATS}-sat unlock fee (POST /api/unlock/invoice), then POST /api/unlock/status.`, unlockSats: UNLOCK_SATS });
    }
    try {
      const handler = (await import("./api/yebente.js"))[req.method];
      if (!handler) return json(res, 405, { error: "Method not allowed" });
      const chunks = []; let size = 0;
      for await (const c of req) { size += c.length; if (size > 1_000_000) return json(res, 413, { error: "Too large" }); chunks.push(c); }
      const headers = { ...req.headers, "x-remote-addr": req.socket.remoteAddress || "" };
      delete headers.host;
      const request = new Request(url, { method: req.method, headers, body: req.method === "GET" ? undefined : Buffer.concat(chunks) });
      const r = await handler(request);
      const body = Buffer.from(await r.arrayBuffer());
      const out = {};
      for (const h of ["content-type", "cache-control"]) { const v = r.headers.get(h); if (v) out[h] = v; }
      return res.writeHead(r.status, out).end(body);
    } catch (e) { return json(res, 500, { error: "Internal server error." }); }
  }

  if (url.pathname.startsWith("/api/")) return json(res, 404, { error: "Not found" });
  if (!unlockOff() && req.method !== "GET" && req.method !== "HEAD") return json(res, 405, { error: "Method not allowed" });
  if (!serveStatic(req, res, url.pathname)) json(res, 404, { error: "Not found" });
});

server.listen(PORT, process.env.HOST || "127.0.0.1", () => console.log("Ye₿ente wallet on %s:%s", process.env.HOST || "127.0.0.1", PORT));
