// Foundation guard (v0.1): the landing serves, and the custodial model,
// partner APIs, and node-dependent off-ramps stay out of this repo.
// Run: npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 18931;
let child;

before(async () => {
  child = spawn("node", ["server.mjs"], { cwd: root, env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1" }, stdio: "ignore" });
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(`http://127.0.0.1:${PORT}/healthz`); if (r.ok) return; } catch { /* booting */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("server did not come up");
});

after(() => { child?.kill("SIGTERM"); });

test("no wallet API exists: users own their keys, the server holds nothing", async () => {
  for (const p of ["/api/yebente", "/api/wallet", "/api/keys"]) {
    const r = await fetch(`http://127.0.0.1:${PORT}${p}`);
    assert.equal(r.status, 404, `${p} must not exist in the foundation`);
  }
});

test("health endpoint answers", async () => {
  const r = await fetch(`http://127.0.0.1:${PORT}/healthz`);
  assert.equal(r.status, 200);
  assert.match(await r.text(), /^ok/);
});

test("landing page carries the Wavelength symbol and foundation status", async () => {
  const r = await fetch(`http://127.0.0.1:${PORT}/`);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /wavelength\.svg/, "symbol is on the page");
  assert.match(html, /stage v0\.2/i, "stage is stated plainly");
  // Demo-wallet look (yebente.onrender.com design tokens): dark plum canvas,
  // brand purple primary. Guards against drifting back to the placeholder look.
  assert.match(html, /#120e16/i, "demo dark canvas");
  assert.match(html, /#763698/i, "demo brand purple");
  assert.match(html, /Current Balance/, "demo balance label");
  assert.match(html, /10,000 sats/, "demo balance figure shows");
  assert.match(html, /Demo balance/, "demo figure is labelled as demo");
  assert.ok(fs.existsSync(path.join(root, "public/wavelength.svg")), "symbol file ships");
});

test("custodial model, partner APIs, and node off-ramps stay removed", () => {
  for (const gone of [
    "lib/ywallet.js",        // custodial ledger
    "lib/lightning.js",      // node settlement client
    "lib/unlock.js",         // node-invoice unlock gate
    "lib/mpesa-b2c.js",      // mobile money partner
    "lib/pesapal.js",        // card payments partner
    "lib/airtel.js",         // rail partner
    "lib/bitika.js",         // payment partner
    "lib/rails.js",          // partner address rails
    "lib/meta.js",           // AI provider shim
    "lib/email.js",          // mail relay for custodial codes
    "api/yebente.js",        // custodial wallet API
    "mpesa-daraja-collection.json",
  ]) assert.ok(!fs.existsSync(path.join(root, gone)), `${gone} stays removed`);
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.deepEqual(pkg.dependencies ?? {}, {}, "no runtime dependencies in the foundation");
  const server = fs.readFileSync(path.join(root, "server.mjs"), "utf8");
  assert.doesNotMatch(server, /ywallet|mpesa|pesapal|airtel|bitika|tando|unlock|macaroon/i, "server carries no custodial or partner wiring");
});

test("static hosting config serves public/", () => {
  const v = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  assert.equal(v.outputDirectory, "public");
  // framework preset detection treats server.mjs as the root entrypoint and
  // builds that instead of serving public/ (Vercel CLI 69 build log,
  // 2026-12-18). Null disables the preset so hosting stays purely static.
  assert.equal(v.framework, null, "no framework preset: Vercel serves public/ statically");
});
