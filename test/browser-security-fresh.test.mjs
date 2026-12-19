// Fresh-eyes browser security review guard (issue #42 pilot
// gates evidence): the dated review ships, pins the NO-GO
// verdict per finding F1 to F12, records the live header
// probes, and lists the browser-pilot blockers.
// Docs only. No behaviour change.
// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const docPath = path.join(root, "docs/browser-security-review-fresh.md");
const doc = fs.readFileSync(docPath, "utf8");
const flat = doc.replace(/\s+/g, " ");

test("fresh browser review ships dated with the NO-GO verdict", () => {
  assert.ok(fs.existsSync(docPath), "fresh review doc ships");
  assert.match(doc, /^Date: 2026-12-19\./m, "review is dated 2026-12-19");
  assert.match(doc, /origin\/main.*e87806a/, "review names the base commit");
  assert.match(doc, /^Verdict: browser pilot NO-GO today\.$/m, "verdict line is NO-GO today");
  assert.match(flat, /Waved-first may proceed only on Signet under the conditions below/, "waved-first Signet scope is stated");
  assert.match(flat, /Scope: assessment only\. Docs and tests only\. No behaviour change\./, "docs-only scope is stated");
  assert.match(flat, /Part of issue #42/, "review is tied to issue #42 pilot gates");
});

test("fresh review records the live header probes on port 18770", () => {
  assert.match(flat, /spawned on its own port 18770 with the bridge off/, "probe port and bridge-off state are stated");
  assert.match(flat, /no listener remained on 18770/, "probe server stop is recorded");
  assert.match(flat, /X-Frame-Options: DENY/, "default framing header is recorded");
  assert.match(flat, /Permissions-Policy: camera=\(self\)/, "default permission policy is recorded");
  assert.match(flat, /Default run: COOP absent, COEP absent, CSP absent/, "default absence of COOP, COEP, and CSP is recorded");
  assert.match(doc, /YEBENTE_SPIKE_CSP=1/, "CSP spike flag is named");
  assert.match(flat, /hashes match the current page hashes/, "spike CSP hashes matching the page are recorded");
  assert.match(flat, /carries `unsafe-inline` or `unsafe-eval`/, "neither escape hatch in the spike policy is recorded");
  assert.match(doc, /YEBENTE_SPIKE_HEADERS=1/, "isolation spike flag is named");
  assert.match(flat, /Cross-Origin-Opener-Policy: same-origin/, "spike COOP value is recorded");
  assert.match(flat, /Cross-Origin-Embedder-Policy: require-corp/, "spike COEP value is recorded");
  assert.match(flat, /The hosted transport sets neither COOP nor COEP today/, "hosted isolation parity gap is recorded");
});

test("fresh review pins a verdict per finding F1 to F12", () => {
  const pins = [
    [/F1 verdict: Partially delivered/, "F1 pinned"],
    [/F2 verdict: Delivered as a header, partial as a policy/, "F2 pinned"],
    [/F3 verdict: Still open by design/, "F3 pinned"],
    [/F4 verdict: Still open/, "F4 pinned"],
    [/F5 verdict: Still open/, "F5 pinned"],
    [/F6 verdict: Still open/, "F6 pinned"],
    [/F7 verdict: Still open/, "F7 pinned"],
    [/F8 verdict: Still open/, "F8 pinned"],
    [/F9 verdict: Still open/, "F9 pinned"],
    [/F10 verdict: Delivered as a guard/, "F10 pinned"],
    [/F11 verdict: Delivered/, "F11 pinned"],
    [/F12 verdict: Delivered as designed/, "F12 pinned"],
  ];
  for (const [re, label] of pins) assert.match(flat, re, label);
  assert.match(flat, /timing-safe compare/, "F4 timing-safe remainder is named");
  assert.match(flat, /frame-ancestors 'none'.*exists only in the design/, "F2 frame-ancestors remainder is named");
  assert.match(doc, /docs\/security-review-browser\.md/, "F1 to F12 source review is pointed at");
});

test("fresh review covers the new and sharpened surfaces", () => {
  assert.match(doc, /Bridge token handling: the token is the spending authority/, "bridge token surface is covered");
  assert.match(flat, /--force/, "force send flag is named");
  assert.match(flat, /Lightning address receive .* sits outside the token gate/, "LNURL receive surface is covered");
  assert.match(doc, /Service-address override surface/, "service address surface is covered");
  assert.match(flat, /yebente-service-addr/, "service override key is named");
  assert.match(flat, /yebente-svc-accrued/, "accrued state key is named");
  assert.match(doc, /### CSV export/, "CSV surface is covered");
  assert.match(flat, /live spreadsheet formula|live formula/, "CSV formula risk is named");
  assert.match(doc, /### innerHTML sinks/, "innerHTML surface is covered");
  assert.match(doc, /### QR, photo, and blob paths/, "QR photo blob surface is covered");
  assert.match(doc, /### Confirm before signing/, "confirm-before-signing surface is covered");
  assert.match(flat, /never shows the destination/, "missing destination row is named");
  assert.match(flat, /hostile QR/, "hostile QR confirm test is required");
});

test("fresh review lists explicit browser-pilot blockers", () => {
  assert.match(doc, /## Browser-pilot blockers/, "blockers section ships");
  assert.match(flat, /Any one open keeps the browser pilot no-go/, "any-miss no-go rule is stated");
  assert.match(flat, /Enforced CSP on both transports/, "enforced CSP blocker is listed");
  assert.match(flat, /Default isolation on both transports/, "default isolation blocker is listed");
  assert.match(flat, /img-src blob:/, "blob image decision blocker is listed");
  assert.match(flat, /Confirmation shows the destination before signing/, "destination blocker is listed");
  assert.match(flat, /Key storage shipped and reviewed/, "key storage blocker is listed");
  assert.match(flat, /One script story/, "pinned SDK blocker is listed");
  assert.match(flat, /QR sink closed/, "QR sink blocker is listed");
  assert.match(flat, /Fresh-eyes review of the exact build that ships/, "shipped-build review blocker is listed");
});

test("fresh review keeps honesty limits and public text rules", () => {
  assert.match(doc, /## Honest limits/, "honest limits ship");
  assert.match(flat, /No fresh browser was driven here/, "no-browser limit is stated");
  assert.match(flat, /No Signet wallet was driven and no funds moved/, "no-funds limit is stated");
  assert.match(doc, /Ye₿ente/, "written brand Ye₿ente is used");
  assert.doesNotMatch(doc, /—/, "review carries no em-dash");
  assert.doesNotMatch(doc, /–/, "review carries no en-dash");
  assert.doesNotMatch(doc, /[$€£¥]/, "review carries no fiat currency symbols");
});
