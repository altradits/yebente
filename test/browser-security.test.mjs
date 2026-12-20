// Browser security guards (issue #4): framing and permission headers
// ride both transports, the review doc stays present and plain, and
// the page keeps its no-secrets shape (no external script, no markup
// sinks beyond the cleared lists and the QR SVG, no stored token).
// Run: npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 18951;
let child;

before(async () => {
  child = spawn("node", ["server.mjs"], { cwd: root, env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1", YEBENTE_BRIDGE: "0", YEBENTE_SPIKE_CSP: "0" }, stdio: "ignore" });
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
    assert.equal(r.headers.get("content-security-policy-report-only"), null, `${p} carries no report-only CSP while the spike flag is off`);
    assert.equal(r.headers.get("content-security-policy"), null, `${p} carries no enforced CSP while the spike flag is off`);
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

// Recompute the expected inline-block hashes from the page file itself,
// the same way a browser derives them: SHA-256 over the exact bytes
// between the opening and closing tags, base64 encoded.
function expectedInlineHashes(html, tag) {
  const hashes = [];
  const re = new RegExp(`<${tag}\\b([^>]*)>([\\s\\S]*?)</${tag}>`, "gi");
  for (const m of html.matchAll(re)) {
    if (tag === "script" && /\bsrc\s*=/i.test(m[1] || "")) continue;
    if (!m[2]) continue;
    hashes.push(`'sha256-${crypto.createHash("sha256").update(m[2], "utf8").digest("base64")}'`);
  }
  return [...new Set(hashes)];
}

test("CSP spike flag serves a report-only policy pinning the inline blocks by hash", async () => {
  const cspPort = 18953;
  const spike = spawn("node", ["server.mjs"], { cwd: root, env: { ...process.env, PORT: String(cspPort), HOST: "127.0.0.1", YEBENTE_BRIDGE: "0", YEBENTE_SPIKE_CSP: "1" }, stdio: "ignore" });
  try {
    for (let i = 0; i < 50; i++) {
      try { const r = await fetch(`http://127.0.0.1:${cspPort}/healthz`); if (r.ok) break; } catch { /* booting */ }
      await new Promise((r) => setTimeout(r, 100));
    }
    const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
    const scriptHashes = expectedInlineHashes(html, "script");
    const styleHashes = expectedInlineHashes(html, "style");
    assert.ok(scriptHashes.length > 0, "page carries an inline script block to pin");
    assert.ok(styleHashes.length > 0, "page carries an inline style block to pin");

    const r = await fetch(`http://127.0.0.1:${cspPort}/`);
    assert.equal(r.headers.get("content-security-policy"), null, "spike policy is report-only, never enforced");
    const csp = r.headers.get("content-security-policy-report-only");
    assert.ok(csp, "document response carries the report-only policy under the flag");
    const directives = Object.fromEntries(csp.split(";").map((s) => s.trim()).filter(Boolean).map((s) => {
      const [name, ...rest] = s.split(/\s+/);
      return [name, rest.join(" ")];
    }));
    assert.equal(directives["default-src"], "'self'", "default-src is self only");
    for (const h of scriptHashes) assert.ok(directives["script-src"].includes(h), `script-src pins ${h.slice(0, 20)}... computed from the current page`);
    assert.doesNotMatch(directives["script-src"], /unsafe-inline/, "script-src has no unsafe-inline escape hatch");
    assert.doesNotMatch(directives["script-src"], /unsafe-eval/, "script-src has no unsafe-eval escape hatch");
    assert.ok(directives["style-src"].includes("'self'"), "style-src keeps self");
    assert.ok(directives["style-src"].includes("https://fonts.googleapis.com"), "style-src lists the fonts stylesheet host");
    for (const h of styleHashes) assert.ok(directives["style-src"].includes(h), `style-src pins ${h.slice(0, 20)}... computed from the current page`);
    assert.doesNotMatch(directives["style-src"], /unsafe-inline/, "style-src has no unsafe-inline escape hatch");
    assert.equal(directives["img-src"], "'self' data:", "img-src is self pictures plus inline data");
    assert.match(directives["font-src"], /'self'/, "font-src keeps self");
    assert.match(directives["font-src"], /https:\/\/fonts\.googleapis\.com/, "font-src lists the fonts stylesheet host");
    assert.match(directives["font-src"], /https:\/\/fonts\.gstatic\.com/, "font-src lists the font file host");
    assert.equal(directives["connect-src"], "'self' https://blockchain.info https://api.coingecko.com https://open.er-api.com", "connect-src is self plus the two public rate hosts");

    const asset = await fetch(`http://127.0.0.1:${cspPort}/favicon.png`);
    assert.equal(asset.headers.get("content-security-policy-report-only"), null, "non-document assets carry no CSP header");
    const health = await fetch(`http://127.0.0.1:${cspPort}/healthz`);
    assert.equal(health.headers.get("content-security-policy-report-only"), null, "health responses carry no CSP header");
  } finally { spike.kill("SIGTERM"); }
});

test("hosted report-only CSP matches the page hashes (drift guard)", () => {
  const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
  assert.doesNotMatch(html, /\sstyle="/i, "page carries no inline style attribute");
  const scriptHashes = expectedInlineHashes(html, "script");
  const styleHashes = expectedInlineHashes(html, "style");
  const expected = [
    "default-src 'self'",
    `script-src ${scriptHashes.length ? scriptHashes.join(" ") : "'none'"}`,
    `style-src ${["'self'", ...styleHashes, "https://fonts.googleapis.com"].join(" ")}`,
    "img-src 'self' data:",
    "font-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com",
    "connect-src 'self' https://blockchain.info https://api.coingecko.com https://open.er-api.com",
  ].join("; ");
  const v = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  const flat = (v.headers || []).flatMap((h) => (h.headers || []).map((x) => ({ source: h.source, key: x.key, value: x.value })));
  assert.ok(!flat.some((h) => h.key === "Content-Security-Policy"), "hosted transport carries no enforced CSP");
  const csp = flat.filter((h) => h.key === "Content-Security-Policy-Report-Only");
  assert.ok(csp.length > 0, "hosted page routes carry the report-only CSP");
  for (const h of csp) {
    assert.equal(h.value, expected, `hosted report-only CSP for ${h.source} matches the current page hashes`);
    assert.doesNotMatch(h.value, /unsafe-inline/, "hosted policy has no unsafe-inline escape hatch");
    assert.doesNotMatch(h.value, /unsafe-eval/, "hosted policy has no unsafe-eval escape hatch");
  }
});

test("browser spike doc records the isolation findings", () => {
  const doc = fs.readFileSync(path.join(root, "docs/browser-spike.md"), "utf8");
  assert.match(doc, /YEBENTE_SPIKE_HEADERS/, "spike switch is documented");
  assert.match(doc, /crossOriginIsolated/, "isolation probe is recorded");
  assert.doesNotMatch(doc, /\u2014/, "spike doc carries no em-dash");
});

test("browser CSP spike doc records the report-only findings", () => {
  const doc = fs.readFileSync(path.join(root, "docs/browser-csp-spike.md"), "utf8");
  assert.match(doc, /YEBENTE_SPIKE_CSP/, "CSP spike switch is documented");
  assert.match(doc, /Content-Security-Policy-Report-Only/, "report-only header is stated");
  assert.match(doc, /script-src.*violations: 0/s, "zero script-src violations are recorded");
  assert.match(doc, /Path to enforcement/, "the enforcement path is recorded");
  assert.doesNotMatch(doc, /\u2014/, "CSP spike doc carries no em-dash");
  assert.doesNotMatch(doc, /[$\u20ac\u00a3\u00a5]/, "CSP spike doc carries no fiat symbols");
});

test("browser security closeout pins the ready-to-close verdict for issue #4", () => {
  const docPath = path.join(root, "docs/browser-security-closeout.md");
  assert.ok(fs.existsSync(docPath), "closeout doc ships");
  const doc = fs.readFileSync(docPath, "utf8");
  assert.match(doc, /^Date: 2026-12-19\./m, "closeout is dated");
  assert.match(doc, /^Verdict: ready to close #4 as a design issue\.$/m, "closeout verdict line is ready to close");
  assert.match(doc, /Flip to keep-open if/, "closeout states the flip conditions");
  assert.match(doc, /Cross-Origin-Opener-Policy: same-origin/, "COOP design marker is recorded");
  assert.match(doc, /Cross-Origin-Embedder-Policy: require-corp/, "COEP design marker is recorded");
  assert.match(doc, /SPIKE_HEADERS/, "isolation spike marker is recorded");
  assert.match(doc, /SPIKE_CSP/, "CSP spike marker is recorded");
  assert.match(doc, /frame-ancestors 'none'/, "enforced framing rule marker is recorded");
  assert.match(doc, /`img-src` `blob:` decision/, "QR photo blob decision is routed");
  assert.match(doc, /successful paste read/, "paste soak remainder is routed");
  assert.match(doc, /Pilot no-go criteria for #42/, "pilot gates are reconciled");
  assert.doesNotMatch(doc, /\u2014/, "closeout doc carries no em-dash");
  assert.doesNotMatch(doc, /[$\u20ac\u00a3\u00a5]/, "closeout doc carries no fiat symbols");
});
