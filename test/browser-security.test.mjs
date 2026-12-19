// Browser security guards (issue #4): framing and permission headers
// ride both transports, the review doc stays present and plain, and
// the page keeps its no-secrets shape (no external script, no markup
// sinks beyond the cleared lists and the QR SVG, no stored token).
// Run: npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 18951;
let child;

before(async () => {
  child = spawn("node", ["server.mjs"], { cwd: root, env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1", YEBENTE_BRIDGE: "0" }, stdio: "ignore" });
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(`http://127.0.0.1:${PORT}/healthz`); if (r.ok) return; } catch { /* booting */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("server did not come up");
});

after(() => { child?.kill("SIGTERM"); });

test("static and JSON responses deny framing and narrow permissions", async () => {
  for (const p of ["/", "/api/yebente"]) {
    const r = await fetch(`http://127.0.0.1:${PORT}${p}`);
    assert.equal(r.headers.get("x-frame-options"), "DENY", `${p} cannot be framed`);
    const pp = r.headers.get("permissions-policy") || "";
    assert.match(pp, /camera=\(self\)/, `${p} keeps camera for this origin only`);
    assert.match(pp, /microphone=\(\)/, `${p} denies the microphone`);
    assert.match(pp, /geolocation=\(\)/, `${p} denies geolocation`);
    assert.match(pp, /payment=\(\)/, `${p} denies payment requests`);
    assert.equal(r.headers.get("x-content-type-options"), "nosniff", `${p} keeps nosniff`);
    assert.equal(r.headers.get("referrer-policy"), "no-referrer", `${p} keeps referrer policy`);
    assert.equal(r.headers.get("cross-origin-opener-policy"), null, `${p} carries no COOP while the spike flag is off`);
    assert.equal(r.headers.get("cross-origin-embedder-policy"), null, `${p} carries no COEP while the spike flag is off`);
  }
});

test("static hosting carries the same security header set", async () => {
  const v = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  const headers = Object.fromEntries((v.headers || []).flatMap((h) => h.headers || []).map((h) => [h.key, h.value]));
  assert.equal(headers["X-Frame-Options"], "DENY", "hosted responses deny framing");
  assert.equal(headers["X-Content-Type-Options"], "nosniff", "hosted responses keep nosniff");
  assert.equal(headers["Referrer-Policy"], "no-referrer", "hosted responses keep referrer policy");
  // Parity: the hosted permission policy is the exact value the
  // self-hosted server serves, so the two transports cannot drift.
  const r = await fetch(`http://127.0.0.1:${PORT}/`);
  assert.equal(r.headers.get("permissions-policy"), headers["Permissions-Policy"], "permission policy matches across transports");
});

test("browser security review doc ships with go and no-go gates", () => {
  const docPath = path.join(root, "docs/security-review-browser.md");
  assert.ok(fs.existsSync(docPath), "review doc ships");
  const doc = fs.readFileSync(docPath, "utf8");
  assert.match(doc, /Cross-Origin-Opener-Policy: same-origin/, "COOP design is stated");
  assert.match(doc, /Cross-Origin-Embedder-Policy: require-corp/, "COEP design is stated");
  assert.match(doc, /frame-ancestors 'none'/, "CSP framing rule is stated");
  assert.match(doc, /Go \/ no-go criteria for issue #42/, "go and no-go gates are stated");
  assert.match(doc, /no-go for the spike/, "spike gate is stated");
  assert.match(doc, /Confirmation shows the destination/, "destination display is required before signing");
  assert.doesNotMatch(doc, /\u2014/, "review doc carries no em-dash");
  assert.doesNotMatch(doc, /[$\u20ac\u00a3\u00a5]/, "review doc carries no fiat symbols");
});

test("page keeps one inline script and no code-evaluating sinks", () => {
  const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
  assert.doesNotMatch(html, /<script\s[^>]*src\s*=/i, "no external script loads");
  assert.equal((html.match(/<script>/g) || []).length, 1, "exactly one inline script block");
  assert.doesNotMatch(html, /\beval\s*\(/, "no eval");
  assert.doesNotMatch(html, /new\s+Function\s*\(/, "no Function constructor");
  assert.doesNotMatch(html, /document\.write\s*\(/, "no document.write");
  assert.doesNotMatch(html, /insertAdjacentHTML\s*\(/, "no insertAdjacentHTML");
  // The only innerHTML writes allowed are empty-string clears and
  // the bridge QR SVG sink reviewed in docs/security-review-browser.md.
  const sinks = [...html.matchAll(/\.innerHTML\s*=\s*([^;]+);/g)].map((m) => m[1].trim());
  assert.ok(sinks.length > 0, "innerHTML writes are enumerated");
  for (const rhs of sinks) assert.ok(rhs === '""' || rhs === "d.svg", `unexpected innerHTML sink: ${rhs}`);
});

test("page holds no seed, password, or persisted bridge token", () => {
  const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
  assert.doesNotMatch(html, /type="password"/i, "no password input on the page");
  // The seed phrase appears in help prose only (the page states it
  // never asks for it). No field may collect a seed or mnemonic.
  assert.doesNotMatch(html, /<(input|textarea)[^>]*(seed|mnemonic|password)/i, "no field collects a seed, mnemonic, or password");
  assert.doesNotMatch(html, /localStorage\.(set|get)Item\([^)]*token/i, "bridge token never enters storage");
  assert.match(html, /\/bridge\/session/, "token comes from the session endpoint into memory");
});

test("spike flag adds COOP and COEP to static and JSON responses", async () => {
  const spikePort = 18952;
  const spike = spawn("node", ["server.mjs"], { cwd: root, env: { ...process.env, PORT: String(spikePort), HOST: "127.0.0.1", YEBENTE_BRIDGE: "0", YEBENTE_SPIKE_HEADERS: "1" }, stdio: "ignore" });
  try {
    for (let i = 0; i < 50; i++) {
      try { const r = await fetch(`http://127.0.0.1:${spikePort}/healthz`); if (r.ok) break; } catch { /* booting */ }
      await new Promise((r) => setTimeout(r, 100));
    }
    for (const p of ["/", "/healthz"]) {
      const r = await fetch(`http://127.0.0.1:${spikePort}${p}`);
      assert.equal(r.headers.get("cross-origin-opener-policy"), "same-origin", `${p} carries COOP under the spike flag`);
      assert.equal(r.headers.get("cross-origin-embedder-policy"), "require-corp", `${p} carries COEP under the spike flag`);
    }
  } finally { spike.kill("SIGTERM"); }
});

test("browser spike doc records the isolation findings", () => {
  const doc = fs.readFileSync(path.join(root, "docs/browser-spike.md"), "utf8");
  assert.match(doc, /YEBENTE_SPIKE_HEADERS/, "spike switch is documented");
  assert.match(doc, /crossOriginIsolated/, "isolation probe is recorded");
  assert.doesNotMatch(doc, /\u2014/, "spike doc carries no em-dash");
});
