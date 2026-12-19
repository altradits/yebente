// Foundation guard (v0.1): the landing serves, and the custodial model,
// partner APIs, and node-dependent off-ramps stay out of this repo.
// Run: npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

// Minimal bech32 encoder (BIP-173) so tests can mint a real lnurl1 form of
// a mock endpoint URL and prove the bridge decoder accepts it.
function bech32EncodeLnurl(url) {
  const CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
  const bytes = Buffer.from(url, "utf8");
  let acc = 0, bits = 0;
  const data = [];
  for (const b of bytes) { acc = (acc << 8) | b; bits += 8; while (bits >= 5) { bits -= 5; data.push((acc >> bits) & 31); } }
  if (bits) data.push((acc << (5 - bits)) & 31);
  const hrp = "lnurl";
  const hrpExpand = [...hrp].map((c) => c.charCodeAt(0) >> 5).concat([0], [...hrp].map((c) => c.charCodeAt(0) & 31));
  let chk = 1;
  for (const v of [...hrpExpand, ...data, 0, 0, 0, 0, 0, 0]) {
    const top = chk >> 25;
    chk = ((chk & 0x1ffffff) << 5) ^ v;
    for (let i = 0; i < 5; i++) if ((top >> i) & 1) chk ^= [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3][i];
  }
  chk ^= 1;
  const out = [...data];
  for (let i = 0; i < 6; i++) out.push((chk >> (5 * (5 - i))) & 31);
  return hrp + "1" + out.map((v) => CHARSET[v]).join("");
}
const PORT = 18931;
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

test("no custodial API: users own their keys, the server holds nothing", async () => {
  for (const p of ["/api/yebente", "/api/wallet", "/api/keys"]) {
    const r = await fetch(`http://127.0.0.1:${PORT}${p}`);
    assert.equal(r.status, 404, `${p} must not exist in the foundation`);
  }
  // The v0.2 localhost bridge is off unless YEBENTE_BRIDGE=1 (this server
  // has it off): no bridge surface exists by default.
  const b = await fetch(`http://127.0.0.1:${PORT}/bridge/status`);
  assert.equal(b.status, 404, "bridge stays off by default");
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
  assert.doesNotMatch(html, /Current Balance/, "balance label removed: digits carry the meaning");
  // No mock figures: the balance element shows a dash until the local
  // bridge serves a real wallet balance through the server (v0.2).
  assert.doesNotMatch(html, /10,000 sats/, "no mock balance figure");
  assert.doesNotMatch(html, /Demo balance/, "no mock balance label");
  assert.match(html, /No local wallet connected/, "preview states no wallet is connected");
  assert.match(html, /walletSwitcher/, "live wallet switcher ships for the local bridge");
  assert.match(html, /function walletLabel/, "switcher labels derive from wallet ids, not a fixed pair");
  assert.match(html, /yebente-wlabel-/, "device wallet names override bridge labels");
  assert.match(html, /Name this wallet\. Leave empty/, "tapping the active wallet renames it");
  assert.doesNotMatch(html, /data-wallet="wallet2"/, "switcher buttons are built from the bridge status list");
  assert.match(html, /recvQrBox/, "invoice QR container ships");
  assert.match(html, /BarcodeDetector/, "camera scan ships with paste fallback");
  assert.match(html, /requestVideoFrameCallback/, "scan runs per video frame");
  assert.match(html, /getCapabilities\(\)/, "scan reads device capabilities");
  assert.match(html, /scanTorchBtn/, "torch control ships for low light");
  assert.match(html, /sendModeOnchain/, "on-chain exit mode ships");
  assert.match(html, /connectPanel/, "disconnected state explains how to connect the local wallet");
  assert.match(html, /Connect again/, "disconnected state offers a reconnect action");
  assert.match(html, /Wallet locked/, "locked wallet state is stated plainly on load");
  assert.match(html, /pending out/, "pending-out exits are shown beside the balance");
  assert.match(html, /panel-title/, "panels carry titled component structure");
  assert.match(html, /aria-live="polite"/, "wallet status changes are announced");
  assert.match(html, /role="alert"/, "panel errors are alerts");
  assert.match(html, /Connect your wallet/, "connect panel is titled plainly");
  assert.match(html, /setWalletUi/, "wallet states render through one component function");
  assert.match(html, /tx-details/, "activity rows carry expandable transaction details");
  assert.match(html, /tx-group/, "activity rows group by day");
  assert.match(html, /t\("feeLabel"\) \+ " " \+ fmtAmt\(fee\)/, "activity subline shows the fee");
  // Batch guards: real Ye₿ente logo, send fee preview + confirmation,
  // balance unit toggle, activity filter/refresh/export tools.
  assert.match(html, /src="\/logo\.png"/, "header carries the real Ye₿ente logo");
  assert.match(html, /rel="icon"[^>]*favicon\.png/, "page ships the Ye₿ente favicon");
  assert.match(html, /id="sendConfirm"/, "send confirmation step ships");
  assert.match(html, /id="sendConfirmBtn"/, "send confirmation button ships");
  assert.match(html, /Switch amount format/, "balance offers a unit toggle labeled by the Bitcoin symbol");
  assert.match(html, /data-filter=/, "activity filter chips ship");
  assert.match(html, /id="activityExport"/, "activity CSV export ships");
  assert.match(html, /id="activityRefresh"/, "activity refresh ships");
  assert.ok(fs.existsSync(path.join(root, "public/logo.png")), "logo file ships");
  assert.ok(fs.existsSync(path.join(root, "public/favicon.png")), "favicon file ships");
  assert.equal(r.headers.get("x-content-type-options"), "nosniff", "static responses carry nosniff");
  // Batch 2 guards: invoice expiry decoded from the invoice, receive
  // quick amounts, and the on-device address book.
  assert.match(html, /id="recvExpiry"/, "invoice expiry line ships");
  assert.match(html, /invoiceExpiryUnix/, "expiry is decoded from the invoice words");
  assert.match(html, /id="recvQuick"/, "receive quick amounts ship");
  assert.match(html, /data-amt="10000"/, "quick amount presets ship");
  assert.match(html, /id="addrSave"/, "address book save ships");
  assert.match(html, /id="addrBookList"/, "address book list ships");
  assert.match(html, /localStorage/, "address book persists on this device");
  assert.match(html, /Saved on this device only/, "address book storage is stated plainly");
  // Batch 3 guards: pasted-invoice info decoded in the page, send
  // quick amounts and paste button, remembered wallet choice.
  assert.match(html, /id="sendInvInfo"/, "pasted invoice info line ships");
  assert.match(html, /decodeInvoiceInfo/, "pasted invoice is decoded in the page");
  assert.match(html, /id="sendQuick"/, "send quick amounts ship");
  assert.match(html, /id="sendPaste"/, "paste button ships");
  assert.match(html, /yebente-wallet/, "wallet choice is remembered on this device");
  // Batch 4 guards: full references copyable from activity details,
  // and the receive amount echo.
  assert.match(html, /ref-copy/, "activity details carry copy buttons for full references");
  assert.match(html, /Copy full/, "copy buttons are labelled by what they copy");
  assert.match(html, /id="recvEcho"/, "receive amount echo ships");
  assert.match(html, /Created invoice for/, "receive echo states the created amount");
  // Batch 5 guards: remembered balance unit, send Max button.
  assert.match(html, /yebente-unit/, "balance unit choice is remembered on this device");
  assert.match(html, /id="sendMax"/, "send Max button ships");
  // Batch 6 guards: activity text search, expiry countdown,
  // visible keyboard focus.
  assert.match(html, /id="activitySearch"/, "activity search ships");
  assert.match(html, /txQuery/, "activity search filters entries");
  assert.match(html, /recvExpiryUnix/, "receive expiry carries a live countdown");
  assert.match(html, /:focus-visible/, "keyboard focus is visible");
  // Loop 2 guards: recent destinations from activity, expired
  // invoice flagging, remembered hidden-balance state.
  assert.match(html, /id="recentList"/, "recent destinations ship");
  assert.match(html, /renderRecent/, "recent destinations derive from activity");
  assert.match(html, /yebente-hidden/, "hidden-balance choice is remembered");
  assert.match(html, /"expired"/, "past-invoice readout flags expired invoices");
  // Loop 3 guards: amounts follow the chosen unit everywhere,
  // fee-cap warning at confirmation, dimmed expired QR.
  assert.match(html, /function fmtAmt/, "amounts format in the chosen unit");
  assert.match(html, /Fee above the 1% cap/, "confirm warns when the fee breaks the 1% cap");
  assert.match(html, /style\.opacity/, "expired invoice QR is dimmed");
  // Fee loop guards: the 1% cap covers rail plus service only,
  // mining fees are labeled and never presented as capped, every
  // fee surface follows the chosen unit, boarding warns of its fee.
  assert.match(html, /On-chain mining fee/, "fees panel scopes the 1% cap");
  assert.match(html, /id="cfFeeLabel"/, "confirmation labels the fee kind");
  assert.match(html, /Mining fees are not capped/, "mining fee warning explains the cap");
  assert.match(html, /addRow\(t\("feeLabel"\), fmtAmt\(fee\)\)/, "activity detail fee follows the unit");
  assert.match(html, /id="recvBoardNote"/, "boarding receive warns of the operator fee");
  // Revenue loop guards: cap-aware service fee math, waive
  // threshold, itemized confirmation, honest collection
  // failure, and the design note itself (docs/revenue.md).
  assert.match(html, /function serviceFeeSat/, "service fee follows the 1% cap math");
  assert.match(html, /SERVICE_COLLECT_AT/, "service fees collect in bulk above the threshold");
  assert.match(html, /bc1qqlhxnwea0p4uvja4kqup8xtn87th5cemrk6496/, "default service address is Stanley's");
  assert.match(html, /yebente-svc-accrued/, "every send accrues its service fee on the device");
  assert.match(html, /function networkMatches/, "collection respects the wallet network");
  assert.match(html, /held for mainnet collection/, "testnet accrual is held, not failed");
  assert.match(html, /pendingBulkFeeSat/, "bulk mining fee is quoted before confirming");
  assert.match(html, /0\.25% on every send/, "fees panel shows the benchmarked pilot rate");
  assert.match(html, /id="cfService"/, "confirmation itemizes the service fee");
  assert.match(html, /Service fees were not collected yet/, "failed collection is reported, not hidden");
  // Collect-at guards: the bulk threshold is a device choice
  // (500 / 1,000 / 5,000 sats, default 1,000 sats) with plain
  // Fees wording and accrued progress toward it.
  assert.match(html, /yebente-collect-at/, "collect threshold persists on this device");
  assert.match(html, /function serviceCollectAt/, "collection reads the configured threshold");
  assert.match(html, /SERVICE_COLLECT_AT_PRESETS/, "collect threshold offers fixed presets");
  assert.match(html, /SERVICE_COLLECT_AT_DEFAULT/, "invalid stored threshold falls back to the default");
  assert.match(html, /value="500"/, "500 sat preset ships");
  assert.match(html, /value="5000"/, "5,000 sat preset ships");
  assert.match(html, /id="collectAtSelect"/, "fees panel preset picker ships");
  assert.match(html, /id="feesCollectAt"/, "fees panel threshold line ships");
  assert.match(html, /Service fees collect in bulk at/, "fees panel states the threshold plainly");
  assert.match(html, /" of "/, "service balance shows progress toward the threshold");
  assert.doesNotMatch(html, />=\s*SERVICE_COLLECT_AT\b/, "no hardcoded threshold comparison remains");
  assert.match(fs.readFileSync(path.join(root, "docs/revenue.md"), "utf8"), /yebente-collect-at/, "revenue note records the device threshold");
  assert.ok(fs.existsSync(path.join(root, "docs/revenue.md")), "revenue design note ships");
  assert.ok(fs.existsSync(path.join(root, "docs/revenue-ledger.md")), "break-even ledger ships");
  assert.ok(fs.existsSync(path.join(root, "scripts/local-signet.sh")), "one-command local start ships");
  assert.match(fs.readFileSync(path.join(root, "scripts/local-signet.sh"), "utf8"), /BRIDGE_W1_RPC/, "startup script wires the bridge to wallet 1");
  assert.match(html, /id="activityMore"/, "activity shows more than the first 20 rows on request");
  assert.match(html, /S\.txShown/, "activity window grows with Show more");
  // Inclusion loop guards: amount inputs follow the unit, QR
  // photos decode, first-run card and text size persist,
  // questions are answered on the page itself.
  assert.match(html, /function parseAmtInput/, "amount inputs parse in the chosen unit");
  assert.match(html, /id="scanFile"/, "QR photo import ships");
  assert.match(html, /yebente-started/, "first-run card dismisses for good");
  assert.match(html, /yebente-text/, "text size choice is remembered");
  assert.match(html, /prefers-reduced-motion/, "reduced motion is respected");
  assert.match(html, /id="questionsHeading"/, "questions section ships");
  assert.match(html, /No fee to receive/, "receive echo states the receive cost");
  assert.match(html, /Quote valid until/, "confirmations show quote validity");
  assert.match(html, /What does getting coins out cost/, "exit cost is answered on the page");
  assert.match(html, /Can I send to a Lightning address or LNURL/, "questions answer LNURL sending");
  assert.match(html, /bridge asks the endpoint for an invoice/, "questions explain how LNURL sending resolves");
  assert.match(html, /What if camera scanning does not work/, "questions answer camera-unsupported fallback");
  assert.match(html, /Use QR photo, Paste, or type the invoice yourself/, "questions name the paste fallback for camera scanning");
  assert.match(html, /collected in bulk once at least 1,000 ₿ has accrued by default/, "questions state the service fee bulk collection threshold");
  assert.ok(fs.existsSync(path.join(root, "docs/transaction-paths.md")), "transaction paths map ships");
  // LNURL send guards: destinations resolve through the bridge, and the
  // page hints while a resolvable destination is typed.
  assert.match(html, /"\/bridge\/resolve"/, "send resolves LNURL destinations through the bridge");
  assert.match(html, /Lightning address or LNURL\. Enter an amount/, "resolvable destinations are hinted while typing");
  // LNURL receive guards (issue #44): the bridge serves one address on
  // loopback when configured, the page shows it only then, and Questions
  // states the public-host limit plainly. No fake address ships.
  assert.match(html, /Can I receive on a Lightning address\?/, "questions cover Lightning address receive");
  assert.match(html, /When the local bridge sets a Lightning name/, "questions explain the served address");
  assert.match(html, /This bridge only serves this machine/, "questions state the loopback limit");
  assert.match(html, /id="recvLnurlBox"/, "receive panel carries the Lightning address box");
  assert.match(html, /id="recvLnurlCopy"/, "receive panel carries the address copy button");
  assert.match(html, /lnurlUsername/, "page reads the advertised lnurl name from bridge status");
  assert.doesNotMatch(html, /Not yet\. Share a Lightning invoice/, "questions no longer claim receive is missing");
  assert.ok(fs.existsSync(path.join(root, "docs/lnurl-receive-probe.md")), "lnurl receive note ships");
  const probe = fs.readFileSync(path.join(root, "docs/lnurl-receive-probe.md"), "utf8");
  assert.match(probe, /implemented on the loopback bridge/, "note records the implemented loopback slice");
  assert.match(probe, /public HTTPS host/, "note states the public hosting limit");
  assert.doesNotMatch(probe, /\u2014/, "probe carries no em-dash");
  // USDT watch guards (issue #9): dated probe only, no stablecoin ships.
  assert.ok(fs.existsSync(path.join(root, "docs/usdt-watch.md")), "usdt watch note ships");
  const usdtWatch = fs.readFileSync(path.join(root, "docs/usdt-watch.md"), "utf8");
  assert.match(usdtWatch, /2026-12-19/, "usdt watch is dated");
  assert.match(usdtWatch, /v0\.3\.0-rc1/, "usdt watch records the release candidate");
  assert.match(usdtWatch, /regtest only/, "usdt watch records the regtest limit");
  assert.match(usdtWatch, /keep the Ethiopia ramp \(#8\) BTC only/, "usdt watch keeps #8 BTC only");
  assert.match(usdtWatch, /Refresh on 2026-12-19/, "usdt watch carries the dated refresh");
  assert.match(usdtWatch, /latest stable release is v0\.2\.1/, "usdt refresh pins the latest stable release");
  assert.match(usdtWatch, /Gate verdict on 2026-12-19: unmet/, "usdt refresh pins the gate verdict");
  assert.match(usdtWatch, /no-stablecoin-until-gate policy is unchanged/, "usdt refresh keeps the policy gate");
  assert.doesNotMatch(usdtWatch, /\u2014/, "usdt watch carries no em-dash");
  // Payload loop guards: one parser routes camera, photo, paste and
  // typing; expired invoices stop at review, not at the daemon.
  assert.match(html, /function parsePayload/, "destinations parse through one payload parser");
  assert.match(html, /function applyScannedPayload/, "camera, photo and paste share the payload route");
  assert.match(html, /has expired\. Ask the sender/, "expired invoices are blocked at review");
  assert.match(html, /does not look like an invoice/, "unknown destinations stop with plain words");
  assert.match(html, /different network than this wallet/, "wrong-network invoices stop at review");
  assert.match(html, /Could not reach the local bridge/, "bridge-down failures speak plainly");
  assert.match(html, /bech32ChecksumValid/, "on-chain addresses pass checksum before the daemon");
  assert.match(html, /does not look valid\. Check it/, "bad-checksum addresses stop with plain words");
  assert.match(html, /did not pass its checksum/, "daemon checksum failures are translated");
  assert.ok(fs.existsSync(path.join(root, "public/wavelength.svg")), "symbol file ships");
  // Ye₿ente brand font: the wordmark stack names Banana Yeti, so the
  // file itself must ship and be declared, not silently fall back.
  assert.match(html, /@font-face/, "brand font is declared");
  assert.match(html, /font-family:\s*"Banana Yeti"/, "brand font family is Banana Yeti");
  assert.match(html, /banana-yeti\.ttf/, "brand font file is referenced");
  assert.match(html, /rel="preload"[^>]*banana-yeti\.ttf/, "brand font preloads with the page");
  assert.ok(fs.existsSync(path.join(root, "public/banana-yeti.ttf")), "brand font file ships");
  assert.ok(fs.statSync(path.join(root, "public/banana-yeti.ttf")).size > 100000, "brand font file is the real font, not a stub");
});

test("support operations runbook ships and maps the likely problems", () => {
  const docPath = path.join(root, "docs/support-operations.md");
  assert.ok(fs.existsSync(docPath), "support operations runbook ships");
  const doc = fs.readFileSync(docPath, "utf8").replace(/\s+/g, " ");
  // The ten likely problems, each tied to a page section or error.
  for (const heading of [
    "Bridge not running",
    "Wallet locked",
    "Missing password file",
    "QR camera unsupported",
    "Expired invoice",
    "Amount over balance",
    "LNURL unreachable",
    "Boarding pending",
    "Service fees held on testnet",
    "Restart locally",
  ]) assert.match(doc, new RegExp(heading), `runbook covers: ${heading}`);
  assert.match(doc, /Could not reach the local bridge/, "runbook quotes the bridge-down error");
  assert.match(doc, /Wallet locked/, "runbook quotes the locked wallet state");
  assert.match(doc, /BRIDGE_W1_PASSWORD_FILE/, "runbook names the wallet 1 password file setting only");
  assert.match(doc, /BRIDGE_W2_PASSWORD_FILE/, "runbook names the wallet 2 password file setting only");
  assert.match(doc, /Camera scan needs Chrome or Edge here\. Paste the invoice instead\./, "runbook quotes the camera-unsupported error");
  assert.match(doc, /That invoice has expired\. Ask the sender for a fresh one\./, "runbook quotes the expired invoice error");
  assert.match(doc, /Amount is more than the confirmed balance\./, "runbook quotes the amount-over-balance error");
  assert.match(doc, /That address could not be reached/, "runbook quotes the LNURL unreachable error");
  assert.match(doc, /On-chain receives board through a round/, "runbook quotes the boarding pending note");
  assert.match(doc, /held for mainnet collection/, "runbook quotes the testnet service fee hold");
  assert.match(doc, /collected in bulk once at least 1,000 sats has accrued by default/, "runbook states the bulk collection threshold");
  assert.match(doc, /scripts\/local-signet\.sh/, "runbook names the local restart script");
  assert.match(doc, /Escalation to Stanley/, "runbook names the escalation path");
  assert.match(doc, /Never ask for keys, passwords/, "runbook forbids asking for secret values");
  assert.doesNotMatch(doc, /—/, "runbook carries no em-dashes");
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
  assert.doesNotMatch(server, /ywallet|mpesa|pesapal|airtel|bitika|tando|macaroon/i, "server carries no custodial or partner wiring");
  // The v0.2 bridge passes through to the operator's own local daemon via
  // wavecli. It is opt-in, localhost-only, and token-gated; it holds no
  // keys (sign-in goes through a server-side password file, never the page).
  assert.match(server, /YEBENTE_BRIDGE === "1"/, "bridge is opt-in");
  assert.match(server, /x-ye-bridge-token/, "bridge requires its token");
});

test("static hosting config serves public/", () => {
  const v = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  assert.equal(v.outputDirectory, "public");
  // framework preset detection treats server.mjs as the root entrypoint and
  // builds that instead of serving public/ (Vercel CLI 69 build log,
  // 2026-12-18). Null disables the preset so hosting stays purely static.
  assert.equal(v.framework, null, "no framework preset: Vercel serves public/ statically");
  assert.match(JSON.stringify(v.headers || []), /nosniff/, "production static responses carry nosniff");
});

test("bridge passes through to a local wallet binary when enabled", async () => {
  // Fake wavecli: canned JSON per subcommand, so the bridge contract is
  // tested without a daemon. The real binary is exercised in the Signet
  // spike on the operator machine (docs/signet-quickstart.md).
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ye-bridge-test-"));
  const fake = path.join(dir, "wavecli-fake.mjs");
  fs.writeFileSync(fake, `#!/usr/bin/env node
const a = process.argv.slice(2).join(" ");
if (a.includes("getinfo")) console.log(JSON.stringify({ wallet_state: "WALLET_STATE_READY", network: "signet", block_height: 335711 }));
else if (a.includes("balance")) console.log(JSON.stringify({ confirmed_sat: "56745", pending_in_sat: "0", pending_out_sat: "0" }));
else if (a.includes("recv") && a.includes("--onchain")) console.log(JSON.stringify({ address: "tb1pfakeboardingaddress000000000000000000" }));
else if (a.includes("recv")) console.log(JSON.stringify({ invoice: { invoice: "lntbs1fakeinvoice0000000000000000000000000000000000000000", payment_hash: "abc" } }));
else if (a.includes("send") && a.includes("--dry-run")) console.log(JSON.stringify({ dry_run: true, preview: { amount_sat: "1000", expected_fee_sat: "0", fee_known: true, expected_total_outflow_sat: "1000", total_outflow_known: true, rail: "SEND_RAIL_IN_ARK", quote_status: "SEND_QUOTE_STATUS_COMPLETE", invoice_description: "", expires_at_unix: "0" } }));
else if (a.includes("send")) console.log("phase: confirmed\\n" + JSON.stringify({ status: "COMPLETE", amount_sat: -7000, fee_sat: 0, settlement: "IN_ARK" }) + "\\ntrailing junk");
else if (a.includes("activity")) console.log(JSON.stringify([{ kind: "RECV", status: "COMPLETE", amount_sat: "7000", fee_sat: "0", note: "hi", created_at_unix: 1797586136, progress: { txid: "faketxid0000000000000000000000000000000000000000000000000", confirmation_height: 335711, phase_label: "confirmed" } }]));
else if (a.includes("unlock-mode")) console.log("{}");
else console.log("{}");
`);
  fs.chmodSync(fake, 0o755);
  const pwFile = path.join(dir, "w1.pass");
  fs.writeFileSync(pwFile, "test-dummy-password\n"); // dummy value, exists only to prove the file path

  const BP = 18932;
  const srv = spawn("node", ["server.mjs"], {
    cwd: root,
    env: { ...process.env, PORT: String(BP), HOST: "127.0.0.1", YEBENTE_BRIDGE: "1", WAVE_CLI: fake, BRIDGE_W1_PASSWORD_FILE: pwFile },
    stdio: "ignore",
  });
  const base = `http://127.0.0.1:${BP}`;
  try {
    for (let i = 0; i < 50; i++) {
      try { const r = await fetch(`${base}/healthz`); if (r.ok) break; } catch { /* booting */ }
      await new Promise((r) => setTimeout(r, 100));
    }
    const noToken = await fetch(`${base}/bridge/status`);
    assert.equal(noToken.status, 401, "bridge rejects requests without its token");

    const { token } = await (await fetch(`${base}/bridge/session`)).json();
    assert.ok(token, "session issues the per-start token");
    const H = { "x-ye-bridge-token": token, "Content-Type": "application/json" };

    const status = await (await fetch(`${base}/bridge/status`, { headers: H })).json();
    assert.equal(status.bridge, true);
    assert.equal(status.wallets.length, 2);
    assert.equal(status.wallets[0].ready, true);

    const bal = await (await fetch(`${base}/bridge/wallet2/balance`, { method: "POST", headers: H, body: "{}" })).json();
    assert.equal(bal.confirmed_sat, "56745");

    const inv = await (await fetch(`${base}/bridge/wallet1/recv`, { method: "POST", headers: H, body: JSON.stringify({ amt: 7000 }) })).json();
    assert.match(inv.invoice.invoice, /^lntbs1/);

    const badAmt = await fetch(`${base}/bridge/wallet1/recv`, { method: "POST", headers: H, body: JSON.stringify({ amt: -5 }) });
    assert.equal(badAmt.status, 400, "negative amounts rejected");

    const board = await (await fetch(`${base}/bridge/wallet1/recv`, { method: "POST", headers: H, body: JSON.stringify({ onchain: true }) })).json();
    assert.match(board.address, /^tb1/);

    const badSend = await fetch(`${base}/bridge/wallet2/send`, { method: "POST", headers: H, body: JSON.stringify({ invoice: "nope" }) });
    assert.equal(badSend.status, 400, "non-invoice send rejected");

    const sent = await (await fetch(`${base}/bridge/wallet2/send`, { method: "POST", headers: H, body: JSON.stringify({ invoice: inv.invoice.invoice }) })).json();
    assert.equal(sent.status, "COMPLETE");
    assert.equal(sent.amount_sat, -7000);

    const preview = await (await fetch(`${base}/bridge/wallet2/send`, { method: "POST", headers: H, body: JSON.stringify({ invoice: inv.invoice.invoice, preview: true }) })).json();
    assert.equal(preview.dry_run, true, "preview asks the daemon for a dry-run quote");
    assert.equal(preview.preview.expected_total_outflow_sat, "1000", "preview carries the expected total outflow");

    const onchain = await (await fetch(`${base}/bridge/wallet1/send`, { method: "POST", headers: H, body: JSON.stringify({ onchain: true, address: "tb1pfakeboardingaddress000000000000000000", amt: 10000 }) })).json();
    assert.equal(onchain.status, "COMPLETE", "on-chain cooperative exit passes through");
    const badAddr = await fetch(`${base}/bridge/wallet1/send`, { method: "POST", headers: H, body: JSON.stringify({ onchain: true, address: "not-an-address", amt: 10000 }) });
    assert.equal(badAddr.status, 400, "invalid on-chain address rejected");
    const badOnAmt = await fetch(`${base}/bridge/wallet1/send`, { method: "POST", headers: H, body: JSON.stringify({ onchain: true, address: "tb1pfakeboardingaddress000000000000000000", amt: -1 }) });
    assert.equal(badOnAmt.status, 400, "invalid on-chain amount rejected");

    const act = await (await fetch(`${base}/bridge/wallet1/activity`, { method: "POST", headers: H, body: "{}" })).json();
    assert.ok(Array.isArray(act) && act[0].kind === "RECV", "activity passes through entries");
    assert.equal(act[0].fee_sat, "0", "activity entries carry the fee from the wallet");

    const unlocked = await (await fetch(`${base}/bridge/wallet1/unlock`, { method: "POST", headers: H, body: "{}" })).json();
    assert.equal(unlocked.ok, true, "wallet 1 signs in from its server-side password file");
    const noFile = await fetch(`${base}/bridge/wallet2/unlock`, { method: "POST", headers: H, body: "{}" });
    assert.equal(noFile.status, 400, "wallet without a password file cannot sign in");

    const qr = await (await fetch(`${base}/bridge/qr`, { method: "POST", headers: H, body: JSON.stringify({ text: inv.invoice.invoice }) })).json();
    assert.match(qr.svg, /^<svg/, "bridge renders a QR svg for invoices");
    assert.ok(qr.svg.length > 1000, "qr svg carries the full matrix");
    const qrEmpty = await fetch(`${base}/bridge/qr`, { method: "POST", headers: H, body: JSON.stringify({ text: "" }) });
    assert.equal(qrEmpty.status, 400, "empty qr text rejected");
    const qrHuge = await fetch(`${base}/bridge/qr`, { method: "POST", headers: H, body: JSON.stringify({ text: "x".repeat(5000) }) });
    assert.equal(qrHuge.status, 400, "oversize qr text rejected");
    const qrNoToken = await fetch(`${base}/bridge/qr`, { method: "POST", body: JSON.stringify({ text: "lntbs1fake" }) });
    assert.equal(qrNoToken.status, 401, "qr endpoint needs the bridge token");

    const foreign = await fetch(`${base}/bridge/session`, { headers: { Origin: "https://evil.example" } });
    assert.equal(foreign.status, 403, "foreign Origin cannot mint a bridge session");
    const own = await fetch(`${base}/bridge/session`, { headers: { Origin: base } });
    assert.equal(own.status, 200, "the wallet page's own Origin still connects");

    const oversize = await fetch(`${base}/bridge/wallet1/recv`, {
      method: "POST", headers: H,
      body: JSON.stringify({ amt: 7000, memo: "x".repeat(70000) }),
      signal: AbortSignal.timeout(8000),
    });
    assert.equal(oversize.status, 400, "oversize request bodies are rejected, not hung");
  } finally {
    srv.kill("SIGTERM");
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("bridge sign-in picks up a password file created after startup", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ye-bridge-pw-test-"));
  const fake = path.join(dir, "wavecli-fake.mjs");
  fs.writeFileSync(fake, `#!/usr/bin/env node
const a = process.argv.slice(2).join(" ");
if (a.includes("getinfo")) console.log(JSON.stringify({ wallet_state: "WALLET_STATE_READY", network: "signet", block_height: 335711 }));
else console.log("{}");
`);
  fs.chmodSync(fake, 0o755);
  const pwFile = path.join(dir, "late.pass"); // created only after start
  const BP = 18933;
  const srv = spawn("node", ["server.mjs"], {
    cwd: root,
    env: { ...process.env, PORT: String(BP), HOST: "127.0.0.1", YEBENTE_BRIDGE: "1", WAVE_CLI: fake, BRIDGE_W2_PASSWORD_FILE: pwFile },
    stdio: "ignore",
  });
  const base = `http://127.0.0.1:${BP}`;
  try {
    for (let i = 0; i < 50; i++) {
      try { const r = await fetch(`${base}/healthz`); if (r.ok) break; } catch { /* booting */ }
      await new Promise((r) => setTimeout(r, 100));
    }
    const { token } = await (await fetch(`${base}/bridge/session`)).json();
    const H = { "x-ye-bridge-token": token, "Content-Type": "application/json" };
    const early = await fetch(`${base}/bridge/wallet2/unlock`, { method: "POST", headers: H, body: "{}" });
    assert.equal(early.status, 400, "no password file yet: sign-in unavailable");
    fs.writeFileSync(pwFile, "test-dummy-password\n");
    const late = await (await fetch(`${base}/bridge/wallet2/unlock`, { method: "POST", headers: H, body: "{}" })).json();
    assert.equal(late.ok, true, "sign-in works once the password file exists, without a restart");
  } finally {
    srv.kill("SIGTERM");
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("bridge resolves LNURL-pay destinations with guards", async () => {
  // Local LNURL-pay mock over loopback http (the one http case the guard
  // allows). The callback answers a fixed-shape invoice; no wallet moves.
  const MOCK_INVOICE = "lnbc1mockinvoice0000000000000000000000000000000001";
  let mockPort;
  const mock = http.createServer((req, res) => {
    const u = new URL(req.url, "http://127.0.0.1");
    res.setHeader("Content-Type", "application/json");
    if (u.pathname === "/lnurlp/bob") {
      res.end(JSON.stringify({ tag: "payRequest", callback: `http://127.0.0.1:${mockPort}/cb`, minSendable: 1000, maxSendable: 100000000, metadata: "[]" }));
    } else if (u.pathname === "/cb") {
      res.end(JSON.stringify({ pr: MOCK_INVOICE }));
    } else { res.statusCode = 404; res.end("{}"); }
  });
  await new Promise((r) => mock.listen(0, "127.0.0.1", r));
  mockPort = mock.address().port;

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ye-resolve-test-"));
  const fake = path.join(dir, "wavecli-fake.mjs");
  fs.writeFileSync(fake, `#!/usr/bin/env node
console.log("{}");
`);
  fs.chmodSync(fake, 0o755);
  const BP = 18934;
  const srv = spawn("node", ["server.mjs"], { cwd: root, env: { ...process.env, PORT: String(BP), HOST: "127.0.0.1", YEBENTE_BRIDGE: "1", WAVE_CLI: fake }, stdio: "ignore" });
  const base = `http://127.0.0.1:${BP}`;
  try {
    for (let i = 0; i < 50; i++) { try { const r = await fetch(`${base}/healthz`); if (r.ok) break; } catch { /* booting */ } await new Promise((r) => setTimeout(r, 100)); }
    const noToken = await fetch(`${base}/bridge/resolve`, { method: "POST", body: JSON.stringify({ input: `http://127.0.0.1:${mockPort}/lnurlp/bob` }) });
    assert.equal(noToken.status, 401, "resolve needs the bridge token");
    const { token } = await (await fetch(`${base}/bridge/session`)).json();
    const H = { "x-ye-bridge-token": token, "Content-Type": "application/json" };
    const post = (body) => fetch(`${base}/bridge/resolve`, { method: "POST", headers: H, body: JSON.stringify(body) });

    assert.equal((await post({ input: "garbage" })).status, 400, "unrecognised destinations are rejected");
    assert.equal((await post({ input: "http://example.com/lnurlp/bob" })).status, 400, "plain http off loopback is rejected");
    const down = await post({ input: "http://127.0.0.1:1/lnurlp/x", amt: 5 });
    assert.equal(down.status, 502, "unreachable endpoints fail cleanly");
    const downBody = await down.json();
    assert.doesNotMatch(downBody.error, /fetch failed/i, "raw fetch errors never reach the page");

    const meta = await (await post({ input: `http://127.0.0.1:${mockPort}/lnurlp/bob` })).json();
    assert.equal(meta.kind, "metadata");
    assert.equal(meta.minSendable, 1000, "metadata carries the amount bounds");

    const got = await (await post({ input: `http://127.0.0.1:${mockPort}/lnurlp/bob`, amt: 5000 })).json();
    assert.equal(got.invoice, MOCK_INVOICE, "amount resolves to the endpoint invoice");
    assert.equal(got.amountSat, 5000);

    assert.equal((await post({ input: `http://127.0.0.1:${mockPort}/lnurlp/bob`, amt: 0 })).status, 400, "zero amounts are rejected");
    assert.equal((await post({ input: `http://127.0.0.1:${mockPort}/lnurlp/bob`, amt: 200000 })).status, 400, "amounts above the endpoint maximum are rejected");

    const lnurl = bech32EncodeLnurl(`http://127.0.0.1:${mockPort}/lnurlp/bob`);
    const viaLnurl = await (await post({ input: lnurl, amt: 5000 })).json();
    assert.equal(viaLnurl.invoice, MOCK_INVOICE, "lnurl1 form resolves to the same invoice");
  } finally {
    srv.kill("SIGTERM");
    mock.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("bridge serves a third configured wallet and refuses unknown ids", async () => {
  // Same fake-wavecli style as the two-wallet bridge test, plus one extra
  // wallet configured by env. The fake answers a distinct balance when the
  // wallet3 data dir reaches wavecli, so the assertion proves the third
  // wallet's own args were used, not just that some balance came back.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ye-bridge-multi-test-"));
  const fake = path.join(dir, "wavecli-fake.mjs");
  fs.writeFileSync(fake, `#!/usr/bin/env node
const a = process.argv.slice(2).join(" ");
if (a.includes("getinfo")) console.log(JSON.stringify({ wallet_state: "WALLET_STATE_READY", network: "signet", block_height: 335711 }));
else if (a.includes("balance") && a.includes("w3dir")) console.log(JSON.stringify({ confirmed_sat: "30303", pending_in_sat: "0", pending_out_sat: "0" }));
else if (a.includes("balance")) console.log(JSON.stringify({ confirmed_sat: "56745", pending_in_sat: "0", pending_out_sat: "0" }));
else if (a.includes("recv") && a.includes("w3dir")) console.log(JSON.stringify({ invoice: { invoice: "lntbs1w3fakeinvoice000000000000000000000000000000000000", payment_hash: "w3hash" } }));
else if (a.includes("recv")) console.log(JSON.stringify({ invoice: { invoice: "lntbs1fakeinvoice0000000000000000000000000000000000000000", payment_hash: "abc" } }));
else if (a.includes("send") && a.includes("w3dir")) console.log(JSON.stringify({ status: "COMPLETE", amount_sat: -30303, fee_sat: 0, settlement: "IN_ARK" }));
else if (a.includes("send")) console.log(JSON.stringify({ status: "COMPLETE", amount_sat: -1000, fee_sat: 0, settlement: "IN_ARK" }));
else console.log("{}");
`);
  fs.chmodSync(fake, 0o755);
  const pw3File = path.join(dir, "w3.pass");
  fs.writeFileSync(pw3File, "test-dummy-password\n"); // dummy value, proves the file path only

  const BP = 18935;
  const srv = spawn("node", ["server.mjs"], {
    cwd: root,
    env: {
      ...process.env, PORT: String(BP), HOST: "127.0.0.1", YEBENTE_BRIDGE: "1", WAVE_CLI: fake,
      BRIDGE_WALLETS: "wallet3",
      BRIDGE_WALLET3_LABEL: "Savings",
      BRIDGE_W1_LABEL: "Lightning invoice",
      BRIDGE_WALLET3_DATADIR: path.join(dir, "w3dir"),
      BRIDGE_WALLET3_RPC: "127.0.0.1:10069",
      BRIDGE_WALLET3_PASSWORD_FILE: pw3File,
      BRIDGE_W1_DATADIR: "", BRIDGE_W1_RPC: "", BRIDGE_W1_PASSWORD_FILE: "",
      BRIDGE_W2_DATADIR: path.join(dir, "w2dir"), BRIDGE_W2_RPC: "", BRIDGE_W2_PASSWORD_FILE: "",
      BRIDGE_PASSWORD_FILE: "",
    },
    stdio: "ignore",
  });
  const base = `http://127.0.0.1:${BP}`;
  try {
    for (let i = 0; i < 50; i++) {
      try { const r = await fetch(`${base}/healthz`); if (r.ok) break; } catch { /* booting */ }
      await new Promise((r) => setTimeout(r, 100));
    }
    const { token } = await (await fetch(`${base}/bridge/session`)).json();
    assert.ok(token, "session issues the per-start token");
    const H = { "x-ye-bridge-token": token, "Content-Type": "application/json" };

    const status = await (await fetch(`${base}/bridge/status`, { headers: H })).json();
    assert.deepEqual(status.wallets.map((w) => w.id), ["wallet1", "wallet2", "wallet3"], "status lists every configured wallet");
    assert.ok(status.wallets.every((w) => w.ready), "every configured wallet reports ready");
    assert.equal(status.wallets[0].label, "Lightning invoice", "status carries the BRIDGE_W1_LABEL display name");
    assert.equal(status.wallets[1].label, null, "unset labels stay null");
    assert.equal(status.wallets[2].label, "Savings", "extra wallet label comes from BRIDGE_<ID>_LABEL");

    const bal3 = await (await fetch(`${base}/bridge/wallet3/balance`, { method: "POST", headers: H, body: "{}" })).json();
    assert.equal(bal3.confirmed_sat, "30303", "third wallet balance comes through its own data dir");
    const bal1 = await (await fetch(`${base}/bridge/wallet1/balance`, { method: "POST", headers: H, body: "{}" })).json();
    assert.equal(bal1.confirmed_sat, "56745", "default wallets keep working beside the extra one");

    const inv3 = await (await fetch(`${base}/bridge/wallet3/recv`, { method: "POST", headers: H, body: JSON.stringify({ amt: 1000 }) })).json();
    assert.match(inv3.invoice.invoice, /w3fake/, "third wallet mints through its own data dir");
    const payInvoice = "lntbs1fakeinvoice0000000000000000000000000000000000000000";
    const sent3 = await (await fetch(`${base}/bridge/wallet3/send`, { method: "POST", headers: H, body: JSON.stringify({ invoice: payInvoice }) })).json();
    assert.equal(sent3.status, "COMPLETE", "third wallet send completes");
    assert.equal(sent3.amount_sat, -30303, "third wallet send routed through its own data dir");
    const sent1 = await (await fetch(`${base}/bridge/wallet1/send`, { method: "POST", headers: H, body: JSON.stringify({ invoice: payInvoice }) })).json();
    assert.equal(sent1.amount_sat, -1000, "default wallet send keeps its own routing beside the extra one");

    for (const badId of ["wallet9", "constructor", "WALLET3"]) {
      const r = await fetch(`${base}/bridge/${badId}/balance`, { method: "POST", headers: H, body: "{}" });
      assert.equal(r.status, 404, `unknown wallet id ${badId} is refused`);
    }
    const getBal = await fetch(`${base}/bridge/wallet3/balance`, { headers: H });
    assert.equal(getBal.status, 404, "wallet actions stay POST-only for extra wallets too");

    const unlocked3 = await (await fetch(`${base}/bridge/wallet3/unlock`, { method: "POST", headers: H, body: "{}" })).json();
    assert.equal(unlocked3.ok, true, "extra wallet signs in from its BRIDGE_<ID>_PASSWORD_FILE");
    const noFile2 = await fetch(`${base}/bridge/wallet2/unlock`, { method: "POST", headers: H, body: "{}" });
    assert.equal(noFile2.status, 400, "wallet 2 does not borrow the extra wallet password file");
  } finally {
    srv.kill("SIGTERM");
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("bridge defaults stay at two wallets when BRIDGE_WALLETS is unset", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ye-bridge-defaults-test-"));
  const fake = path.join(dir, "wavecli-fake.mjs");
  fs.writeFileSync(fake, `#!/usr/bin/env node
const a = process.argv.slice(2).join(" ");
if (a.includes("getinfo")) console.log(JSON.stringify({ wallet_state: "WALLET_STATE_READY", network: "signet", block_height: 335711 }));
else if (a.includes("balance")) console.log(JSON.stringify({ confirmed_sat: "56745", pending_in_sat: "0", pending_out_sat: "0" }));
else console.log("{}");
`);
  fs.chmodSync(fake, 0o755);
  const BP = 18936;
  const srv = spawn("node", ["server.mjs"], {
    cwd: root,
    env: { ...process.env, PORT: String(BP), HOST: "127.0.0.1", YEBENTE_BRIDGE: "1", WAVE_CLI: fake, BRIDGE_WALLETS: "" },
    stdio: "ignore",
  });
  const base = `http://127.0.0.1:${BP}`;
  try {
    for (let i = 0; i < 50; i++) {
      try { const r = await fetch(`${base}/healthz`); if (r.ok) break; } catch { /* booting */ }
      await new Promise((r) => setTimeout(r, 100));
    }
    const { token } = await (await fetch(`${base}/bridge/session`)).json();
    const H = { "x-ye-bridge-token": token, "Content-Type": "application/json" };
    const status = await (await fetch(`${base}/bridge/status`, { headers: H })).json();
    assert.deepEqual(status.wallets.map((w) => w.id), ["wallet1", "wallet2"], "no new env means exactly the two default wallets");
    const bal3 = await fetch(`${base}/bridge/wallet3/balance`, { method: "POST", headers: H, body: "{}" });
    assert.equal(bal3.status, 404, "an unconfigured third wallet is refused by default");
  } finally {
    srv.kill("SIGTERM");
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("bridge refuses a bad BRIDGE_WALLETS list at startup", async () => {
  const cases = [
    { list: "wallet1", port: 18937, pattern: /Duplicate wallet id "wallet1"/ },
    { list: "wallet3,wallet3", port: 18938, pattern: /Duplicate wallet id "wallet3"/ },
    { list: "Bad Id!", port: 18939, pattern: /Invalid wallet id "Bad Id!"/ },
  ];
  for (const c of cases) {
    const srv = spawn("node", ["server.mjs"], {
      cwd: root,
      env: { ...process.env, PORT: String(c.port), HOST: "127.0.0.1", YEBENTE_BRIDGE: "1", BRIDGE_WALLETS: c.list },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let output = "";
    srv.stdout.on("data", (d) => { output += d; });
    srv.stderr.on("data", (d) => { output += d; });
    const exit = await Promise.race([
      new Promise((resolve) => srv.once("exit", (code) => resolve(code))),
      new Promise((resolve) => setTimeout(() => { srv.kill("SIGKILL"); resolve("timeout"); }, 5000)),
    ]);
    assert.notEqual(exit, "timeout", `server exits instead of serving a bad list: ${c.list}`);
    assert.notEqual(exit, 0, `bad BRIDGE_WALLETS list fails startup: ${c.list}`);
    assert.match(output, c.pattern, `startup error names the problem: ${c.list}`);
  }
});

test("localization: language switcher and EN/SW/AM dictionaries cover the static chrome", async () => {
  const r = await fetch(`http://127.0.0.1:${PORT}/`);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /id="langSwitcher"/, "language switcher ships");
  for (const code of ["en", "sw", "am"]) {
    assert.match(html, new RegExp(`data-lang="${code}"`), `${code} option ships`);
  }
  assert.match(html, /localStorage\.getItem\("yebente-lang"\)/, "saved language is read on load");
  assert.match(html, /localStorage\.setItem\("yebente-lang"/, "language choice persists in yebente-lang");
  assert.match(html, /document\.documentElement\.lang = yeLang/, "page language follows the choice");
  // The inline page script must parse after the i18n wiring.
  const script = html.match(/<script>([\s\S]*)<\/script>/)?.[1] || "";
  assert.ok(script.length > 1000, "inline script ships");
  assert.doesNotThrow(() => new Function(script), "inline script parses");
  // Dictionaries: EN, SW and AM carry the same core key set.
  const block = html.slice(html.indexOf("var STRINGS = {"), html.indexOf("var LANGS"));
  assert.ok(block.length > 1000, "STRINGS dictionary ships");
  const sliceFor = (lang, next) => block.slice(block.indexOf(`    ${lang}: {`), next ? block.indexOf(`    ${next}: {`) : undefined);
  const keysOf = (slice) => [...slice.matchAll(/^\s+(\w+): "/gm)].map((m) => m[1]);
  const valueOf = (slice, key) => slice.match(new RegExp(`${key}: "([^"]*)"`))?.[1] || "";
  const enSlice = sliceFor("en", "sw");
  const swSlice = sliceFor("sw", "am");
  const amSlice = sliceFor("am", null);
  const enKeys = keysOf(enSlice);
  assert.ok(enKeys.length >= 40, `core set is broad (${enKeys.length} keys)`);
  assert.deepEqual(keysOf(swSlice), enKeys, "Swahili covers the full core set");
  assert.deepEqual(keysOf(amSlice), enKeys, "Amharic covers the full core set");
  for (const key of enKeys) {
    assert.ok(valueOf(enSlice, key), `EN ${key} is filled`);
    assert.ok(valueOf(swSlice, key), `SW ${key} is filled`);
    assert.ok(valueOf(amSlice, key), `AM ${key} is filled`);
  }
  // EN defaults stay identical to the pre-localization chrome.
  const enExpect = {
    receive: "Receive", send: "Send", activity: "Activity", questions: "Questions", fees: "Fees",
    connectTitle: "Connect your wallet", connectAgain: "Connect again",
    createInvoice: "Create invoice", onchainAddress: "On-chain address", reviewPayment: "Review payment",
    wallet1: "Wallet 1", wallet2: "Wallet 2",
  };
  for (const [key, text] of Object.entries(enExpect)) assert.equal(valueOf(enSlice, key), text, `EN ${key} is unchanged`);
  assert.match(html, /data-i18n="receive">Receive</, "static EN chrome still ships as the default");
  assert.match(html, /data-i18n="createInvoice">Create invoice</, "create invoice button ships in EN by default");
  // Core labels are actually translated in SW and AM.
  for (const key of ["receive", "send", "activity", "questions", "fees", "connectTitle", "connectAgain", "createInvoice", "onchainAddress", "reviewPayment"]) {
    assert.notEqual(valueOf(swSlice, key), valueOf(enSlice, key), `SW ${key} differs from EN`);
    assert.notEqual(valueOf(amSlice, key), valueOf(enSlice, key), `AM ${key} differs from EN`);
  }
  assert.notEqual(valueOf(amSlice, "wallet1"), valueOf(enSlice, "wallet1"), "AM wallet labels are translated");
  // Brand stays untranslated; amounts carry the Bitcoin symbol only
  // (no unit words in any language, Stanley direction 2026-12-19).
  for (const [name, slice] of [["EN", enSlice], ["SW", swSlice], ["AM", amSlice]]) {
    assert.ok(valueOf(slice, "serviceFeeYe").includes("Ye₿ente"), `${name} keeps the Ye₿ente brand`);
    assert.doesNotMatch(valueOf(slice, "feesNote1"), /sats|BTC/, `${name} fees note carries no unit word`);
  }
  assert.doesNotMatch(block, /[$£€]/, "no fiat symbols in the dictionaries");
  assert.doesNotMatch(block, /—/, "no em-dashes in translated chrome");
  // Every dictionary key reaches the page, via data-i18n or a t() lookup.
  const used = new Set([
    // Text keys ride data-i18n; attribute keys ride data-i18n-placeholder,
    // data-i18n-title, data-i18n-aria, or data-i18n-alt (issue #41 audit).
    ...[...html.matchAll(/data-i18n(?:-\w+)?="(\w+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/\bt\("(\w+)"\)/g)].map((m) => m[1]),
  ]);
  // wallet1/wallet2 labels are built dynamically from configured ids by
  // the multi-wallet switcher, so their dictionary entries stay unused.
  for (const key of enKeys.filter((k) => k !== "wallet1" && k !== "wallet2")) assert.ok(used.has(key), `${key} is applied on the page`);
});

test("Gate #3 exit re-probe is recorded in the register and the paths note matches", () => {
  const registerPath = path.join(root, "docs/transaction-register.md");
  const register = fs.readFileSync(registerPath, "utf8");
  const marker = "Gate #3 exit drill re-probe (2026-12-19";
  const at = register.indexOf(marker);
  assert.ok(at >= 0, "register carries the dated Gate #3 re-probe section");
  const section = register.slice(at);
  // Both live plans verbatim: fee rate, recommended totals, shortfalls.
  assert.match(section, /13 sat\/vB/, "re-probe records the quoted fee rate");
  assert.match(section, /113,448/, "re-probe records the wallet 1 live recommended total");
  assert.match(section, /19,311/, "re-probe records the wallet 1 live shortfall");
  assert.match(section, /72,168/, "re-probe records the wallet 2 live recommended total");
  assert.match(section, /EXIT_INFEASIBILITY_REASON_SWEEP_BELOW_DUST/, "re-probe records the live infeasibility verdict verbatim");
  assert.match(section, /df6621b83b0a1b4a058f9e15cc4873462768ffd4a28be20b903440eb563c2a79:0/, "re-probe names the wallet 1 live VTXO");
  assert.match(section, /86e6c3c391027978f00dd061b457e2390292b9c3beb57054251189e31a175401:0/, "re-probe names the wallet 2 live VTXO");
  // Spent historical plans must not read as a flipped gate.
  assert.match(section, /35,833/, "re-probe records the spent 40,000 sat re-plan quote");
  assert.match(section, /53,206/, "re-probe records the spent 70,000 sat re-plan quote");
  assert.match(section, /Gate #3 stays open/, "re-probe keeps Gate #3 open");
  // The long-pending boarding re-check.
  assert.match(section, /deposit-tb1ptzfh7s4052en72karzxkzh4w8md72f7558wmdaa4y8089yn6l0msnjscgg/, "re-probe names the wallet 2 boarding deposit");
  assert.match(section, /ENTRY_STATUS_PENDING/, "re-probe records the boarding still pending");
  assert.doesNotMatch(section, /—/, "re-probe section carries no em-dashes");
  assert.doesNotMatch(section, /[$£€]/, "re-probe section prices in sats only");
  // The paths note carries the same live figures.
  const paths = fs.readFileSync(path.join(root, "docs/transaction-paths.md"), "utf8");
  assert.match(paths, /113,448/, "paths note carries the wallet 1 re-probe total");
  assert.match(paths, /72,168/, "paths note carries the wallet 2 re-probe total");
  assert.match(paths, /19,311/, "paths note carries the wallet 1 shortfall");
  assert.match(paths, /Gate #3 stays open/, "paths note keeps Gate #3 open");
  assert.doesNotMatch(paths, /—/, "paths note carries no em-dashes");
});

test("issue #7 fee design closeout reconciles every question with a guarded verdict", () => {
  const docPath = path.join(root, "docs/fee-design-closeout.md");
  assert.ok(fs.existsSync(docPath), "fee design closeout ships");
  const doc = fs.readFileSync(docPath, "utf8");
  // Verdict line: keep-open until the pilot gate call, a collected
  // bulk row at the pilot rate, and the stale-line fixes land.
  assert.match(doc, /^Verdict: keep-open for issue #7\.$/m, "closeout verdict line is keep-open");
  assert.match(doc, /Flip to recommend-close when/, "closeout states the flip conditions");
  // The four research routes from issue #7, in order.
  assert.match(doc, /Route 1: Wavelength mechanics/, "closeout covers the Wavelength mechanics route");
  assert.match(doc, /Route 2: earn through an Altradits-operated layer/, "closeout covers the operated layer route");
  assert.match(doc, /Route 3: developer revenue sharing/, "closeout covers the revenue sharing route");
  assert.match(doc, /Route 4: separate-fee design/, "closeout covers the separate-fee route");
  // Decided values, cross-checked against the shipped code below.
  assert.match(doc, /SERVICE_BPS/, "closeout names the pilot rate constant");
  assert.match(doc, /0\.25%/, "closeout records the 0\.25% pilot rate");
  assert.match(doc, /at or under 1%/, "closeout records the 1% cap");
  assert.match(doc, /mining fees sit outside the cap/, "closeout scopes the cap away from mining fees");
  assert.match(doc, /Waive threshold abolished/, "closeout records the abolished waive threshold");
  assert.match(doc, /1 sat minimum/, "closeout records the 1 sat minimum inside the cap");
  assert.match(doc, /DEFAULT_SERVICE_ADDR/, "closeout names the default service address constant");
  assert.match(doc, /SERVICE_COLLECT_AT_DEFAULT/, "closeout names the collect threshold constant");
  assert.match(doc, /1,000 sats\. Default|Default 1,000 sats/, "closeout records the 1,000 sat default threshold");
  assert.match(doc, /yebente-collect-at/, "closeout names the device threshold key");
  assert.match(doc, /yebente-service-addr/, "closeout names the device override key");
  // Exact math and failure wording from the exit criteria.
  assert.match(doc, /serviceSat = min\(max\(1, floor\(amount \* 25 \/ 10000\)\)/, "closeout carries the exact sats formula");
  assert.match(doc, /7,000 sats by invoice, no rail fee: 17 sats/, "closeout carries the 7,000 sat sample");
  assert.match(doc, /50,000 sats, no rail fee: 125 sats/, "closeout carries the 50,000 sat pilot sample");
  assert.match(doc, /49,779 sats/, "closeout carries the on-chain receive sample");
  assert.match(doc, /221 sats/, "closeout carries the boarding fee sample");
  assert.match(doc, /Service fees were not collected yet:/, "closeout carries the exact failure wording");
  assert.match(doc, /Receives earn 0 sats/, "closeout records that receives earn nothing");
  // Honest proof limits and the stale lines a reader must not miss.
  assert.match(doc, /375 sats\. That was 0\.75%/, "closeout marks the 375 sat proof as the old rate");
  assert.match(doc, /1,001 and 1,002 sats were refused/, "closeout records the refused earn-loop collections");
  assert.match(doc, /unconfigured build collects nothing/, "closeout flags the stale review loop step");
  assert.match(doc, /VERSIONS\.md/, "closeout flags the stale v0\.4 rate wording");
  // What Stanley still owns.
  assert.match(doc, /Pilot gate go or no-go\. Stanley owns/, "closeout names the pilot gate decision for Stanley");
  assert.match(doc, /Gate #3/, "closeout ties charging to Gate #3");
  assert.match(doc, /Ye₿ente/, "closeout uses the written brand");
  assert.doesNotMatch(doc, /—/, "closeout carries no em-dashes");
  assert.doesNotMatch(doc, /[$£€]/, "closeout prices in sats only");
  // Code cross-check: the values the closeout states still ship.
  const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
  assert.match(html, /var SERVICE_BPS = 25;/, "page pilot rate is still 0\.25% (25 bps)");
  assert.match(html, /var SERVICE_COLLECT_AT_PRESETS = \[500, 1000, 5000\];/, "page collect presets still ship");
  assert.match(html, /var SERVICE_COLLECT_AT_DEFAULT = 1000;/, "page collect default is still 1,000 sats");
  assert.match(html, /var DEFAULT_SERVICE_ADDR = "bc1q/, "page default service address still ships");
  assert.match(html, /function serviceFeeSat\(amount, railSat\)/, "page cap-aware fee math still ships");
});
