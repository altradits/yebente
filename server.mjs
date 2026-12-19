// Yebente Wavelength server: static landing, plus an opt-in localhost bridge
// to the operator's own local Wavelength wallets (stage v0.2 inside-the-wallet
// proof). The bridge is OFF unless YEBENTE_BRIDGE=1. It holds no keys and no
// funds: it passes requests to the local wavecli binary, which talks to the
// user's own daemon on their own machine. Never deploy this server on a
// public host with the bridge on. The hosted site serves public/ statically
// (see vercel.json), where the bridge does not exist.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFile } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

// Vendored QR encoder (MIT, see lib/qr/LICENSE). CommonJS files under
// lib/qr carry their own package.json so they load despite type: module here.
const requireCjs = createRequire(import.meta.url);
const QRCodeCore = requireCjs("./lib/qr/core/qrcode.js");
const QRSvg = requireCjs("./lib/qr/renderer/svg-tag.js");

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SECURITY_HEADERS = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" };
const PUBLIC = path.join(ROOT, "public");
const PORT = Number(process.env.PORT || 8651);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".woff2": "font/woff2", ".ttf": "font/ttf" };
const json = (res, status, body) => res.writeHead(status, { ...SECURITY_HEADERS, "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify(body));

function serveStatic(req, res, pathname) {
  const rel = pathname === "/" ? "index.html" : pathname.replace(/^\//, "");
  const file = path.join(PUBLIC, rel);
  if (!file.startsWith(PUBLIC + path.sep) && file !== PUBLIC) return false;
  try {
    const st = fs.statSync(file);
    if (!st.isFile()) return false;
    res.writeHead(200, { ...SECURITY_HEADERS, "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    return res.end(req.method === "HEAD" ? undefined : fs.readFileSync(file));
  } catch { return false; }
}

// --- Localhost bridge (opt-in) -------------------------------------------------
// Two local wallets by default: wallet 1 is the wavecli default wallet,
// wallet 2 is a second daemon data dir. Every value is env-overridable.
const BRIDGE_ON = process.env.YEBENTE_BRIDGE === "1";
const WAVE_CLI = process.env.WAVE_CLI || "wavecli";
const TOKEN = crypto.randomBytes(24).toString("hex");
const WALLETS = {
  wallet1: [
    "--network=signet",
    ...(process.env.BRIDGE_W1_DATADIR ? [`--datadir=${process.env.BRIDGE_W1_DATADIR}`] : []),
    ...(process.env.BRIDGE_W1_RPC ? [`--rpcserver=${process.env.BRIDGE_W1_RPC}`] : []),
  ],
  wallet2: [
    "--network=signet",
    `--datadir=${process.env.BRIDGE_W2_DATADIR || path.join(fs.realpathSync("/tmp"), ".waved2")}`,
    `--rpcserver=${process.env.BRIDGE_W2_RPC || "127.0.0.1:10039"}`,
  ],
};
const bridgePasswords = {};
function password(walletId) {
  // Cache only a found password: a missing file at startup must not block
  // sign-in forever when the operator creates the file later.
  if (bridgePasswords[walletId]) return bridgePasswords[walletId];
  // Per-wallet files first (BRIDGE_W1_PASSWORD_FILE, BRIDGE_W2_PASSWORD_FILE),
  // then the shared BRIDGE_PASSWORD_FILE fallback.
  const perWallet = walletId === "wallet1" ? process.env.BRIDGE_W1_PASSWORD_FILE : process.env.BRIDGE_W2_PASSWORD_FILE;
  const file = perWallet || process.env.BRIDGE_PASSWORD_FILE || "";
  let pw = "";
  try { pw = file ? fs.readFileSync(file, "utf8").trim() : ""; } catch { pw = ""; }
  if (pw) bridgePasswords[walletId] = pw;
  return pw;
}
function runWave(walletId, args, timeoutMs = 60000, extraEnv = {}) {
  return new Promise((resolve) => {
    execFile(WAVE_CLI, [...WALLETS[walletId], ...args], {
      timeout: timeoutMs, maxBuffer: 4 * 1024 * 1024,
      env: { ...process.env, ...extraEnv },
    }, (err, stdout, stderr) => {
      const out = `${stdout || ""}${stderr || ""}`;
      resolve({ code: err ? (typeof err.code === "number" ? err.code : 1) : 0, out });
    });
  });
}
function parseLoose(text) {
  // wavecli send prints phase lines before its JSON and may print more after
  // it, so extract the first balanced JSON value instead of parsing to EOF.
  const start = text.search(/[[{]/);
  if (start < 0) return null;
  const open = text[start], close = open === "{" ? "}" : "]";
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inStr) { if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') { inStr = true; continue; }
    if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) { try { return JSON.parse(text.slice(start, i + 1)); } catch { return null; } }
    }
  }
  return null;
}
function waveJson(res, r, fallbackMsg) {
  const data = parseLoose(r.out);
  if (data && !data.error) return json(res, 200, data);
  const msg = data?.error?.message || r.out.trim().slice(0, 300) || fallbackMsg;
  return json(res, 502, { error: msg });
}
function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    let done = false;
    let over = false;
    const finish = (v) => { if (!done) { done = true; resolve(v); } };
    req.on("data", (chunk) => {
      // Once over the limit, resolve null at once (the handler answers 400)
      // and discard the rest of the upload. Destroying the socket here
      // would RST the connection before that 400 reaches the client.
      if (over) return;
      data += chunk;
      if (data.length > 65536) { over = true; data = ""; finish(null); }
    });
    req.on("end", () => { try { finish(JSON.parse(data || "{}")); } catch { finish(null); } });
    req.on("error", () => finish(null));
  });
}
async function getInfo(walletId) {
  const r = await runWave(walletId, ["getinfo"], 20000);
  return parseLoose(r.out);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function handleBridge(req, res, pathname) {
  if (!BRIDGE_ON) return json(res, 404, { error: "Not found" });
  // Localhost only: the Host header must name this machine. The per-start
  // token below keeps other local processes and websites out of the bridge.
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host || "")) return json(res, 403, { error: "Forbidden" });
  // Browsers send Origin on cross-origin requests. A website on another
  // origin must not mint a session or drive the bridge from the visitor's
  // browser; the wallet page itself always runs on a localhost origin.
  const origin = req.headers.origin;
  if (origin) {
    let ownOrigin = false;
    try { const u = new URL(origin); ownOrigin = u.hostname === "localhost" || u.hostname === "127.0.0.1"; } catch { ownOrigin = false; }
    if (!ownOrigin) return json(res, 403, { error: "Forbidden" });
  }
  if (pathname === "/bridge/session" && req.method === "GET") return json(res, 200, { token: TOKEN });
  if (req.headers["x-ye-bridge-token"] !== TOKEN) return json(res, 401, { error: "Unauthorized" });

  if (pathname === "/bridge/status" && req.method === "GET") {
    const wallets = [];
    for (const id of Object.keys(WALLETS)) {
      const info = await getInfo(id);
      wallets.push({
        id,
        ready: !!info && info.wallet_state === "WALLET_STATE_READY",
        state: info?.wallet_state || "unknown",
        network: info?.network || "signet",
        blockHeight: info?.block_height ?? null,
      });
    }
    return json(res, 200, { bridge: true, network: "signet", wallets });
  }

  if (pathname === "/bridge/qr" && req.method === "POST") {
    const body = await readBody(req);
    if (body === null) return json(res, 400, { error: "Bad JSON" });
    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (!text || text.length > 1600) return json(res, 400, { error: "text must be 1 to 1600 characters" });
    try {
      const data = QRCodeCore.create(text, { errorCorrectionLevel: "M" });
      return json(res, 200, { svg: QRSvg.render(data, { margin: 2 }) });
    } catch {
      return json(res, 400, { error: "text does not fit in a QR code" });
    }
  }

  const m = pathname.match(/^\/bridge\/(wallet1|wallet2)\/(balance|recv|send|activity|unlock)$/);
  if (!m || req.method !== "POST") return json(res, 404, { error: "Not found" });
  const [, walletId, action] = m;
  const body = await readBody(req);
  if (body === null) return json(res, 400, { error: "Bad JSON" });

  if (action === "balance") {
    const r = await runWave(walletId, ["balance"]);
    return waveJson(res, r, "balance failed");
  }

  if (action === "activity") {
    const r = await runWave(walletId, ["activity", "--format", "json"]);
    return waveJson(res, r, "activity failed");
  }

  if (action === "recv") {
    if (body.onchain === true) {
      const r = await runWave(walletId, ["recv", "--onchain"]);
      return waveJson(res, r, "boarding address failed");
    }
    const amt = Number(body.amt);
    if (!Number.isInteger(amt) || amt < 1 || amt > Number.MAX_SAFE_INTEGER) return json(res, 400, { error: "amt must be a whole number of sats" });
    const args = ["recv", "--offchain", "--amt", String(amt)];
    if (typeof body.memo === "string" && body.memo.trim()) args.push("--memo", body.memo.trim().slice(0, 200));
    const r = await runWave(walletId, args, 120000);
    return waveJson(res, r, "invoice creation failed");
  }

  if (action === "send") {
    if (body.onchain === true) {
      const address = typeof body.address === "string" ? body.address.trim() : "";
      const amt = Number(body.amt);
      if (!/^((tb1|bcrt1|bc1q|bc1)[a-z0-9]{10,90})$/i.test(address)) return json(res, 400, { error: "address must be a bech32 on-chain address" });
      if (!Number.isInteger(amt) || amt < 1 || amt > Number.MAX_SAFE_INTEGER) return json(res, 400, { error: "amt must be a whole number of sats" });
      const args = ["send", address, "--onchain", "--amt", String(amt), "--force"];
      if (body.preview === true) args.push("--dry-run");
      const r = await runWave(walletId, args, 330000);
      return waveJson(res, r, "on-chain send failed");
    }
    const invoice = typeof body.invoice === "string" ? body.invoice.trim() : "";
    if (!/^ln[A-Za-z0-9]{20,2000}$/.test(invoice)) return json(res, 400, { error: "invoice must be a BOLT-11 invoice" });
    const args = ["send", invoice, "--offchain", "--force"];
    if (body.preview === true) args.push("--dry-run");
    const r = await runWave(walletId, args, 330000);
    return waveJson(res, r, "send failed");
  }

  // action === "unlock": the password lives only in a server-side file the
  // operator controls (0600). It is never sent to or stored by the browser.
  const pw = password(walletId);
  if (!pw) return json(res, 400, { error: "Set a bridge password file on the server to enable wallet sign-in" });
  await runWave(walletId, ["unlock"], 60000, { WAVED_WALLET_PASSWORD: pw });
  for (let i = 0; i < 10; i++) {
    const info = await getInfo(walletId);
    if (info?.wallet_state === "WALLET_STATE_READY") return json(res, 200, { ok: true, state: info.wallet_state });
    await sleep(2000);
  }
  return json(res, 502, { error: "Wallet not ready yet. Check with wavecli getinfo." });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/healthz") { res.writeHead(200, { ...SECURITY_HEADERS, "Content-Type": "text/plain" }).end("ok"); return; }
  if (url.pathname.startsWith("/bridge/")) { try { return await handleBridge(req, res, url.pathname); } catch { return json(res, 500, { error: "bridge error" }); } }
  if (url.pathname.startsWith("/api/")) return json(res, 404, { error: "Not found" });
  if (!serveStatic(req, res, url.pathname)) json(res, 404, { error: "Not found" });
});

server.listen(PORT, process.env.HOST || "127.0.0.1", () => console.log("Yebente Wavelength on %s:%s (bridge %s)", process.env.HOST || "127.0.0.1", PORT, BRIDGE_ON ? "on, localhost only" : "off"));
