// Ethiopia pilot runbook guard (issue #8): the first private
// session runbook ships dated, Signet only, with its stop lines
// pinned. A popped stop line fails review, not just reading.
// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const docPath = path.join(root, "docs/ethiopia-pilot-runbook.md");

test("pilot runbook ships dated with the full session arc", () => {
  assert.ok(fs.existsSync(docPath), "pilot runbook ships");
  const doc = fs.readFileSync(docPath, "utf8");
  const flat = doc.replace(/\s+/g, " ");
  assert.match(doc, /Dated 19 December 2026/, "runbook is dated");
  assert.match(doc, /## What this session proves/, "runbook states what the session proves");
  for (const step of [
    "Step 0. Prerequisites",
    "Step 1. Start the local stack",
    "Step 2. Create a wallet and back up the 24 words",
    "Step 3. Prove restore from the paper words",
    "Step 4. Fund small amounts on Signet",
    "Step 5. Receive three ways",
    "Step 6. Send and scan the QR code",
    "Step 7. Read the fees in sats",
    "Step 8. Close the session",
  ]) assert.ok(doc.includes(step), `runbook carries: ${step}`);
  assert.match(doc, /Receive by Lightning invoice/, "invoice receive is covered");
  assert.match(doc, /Receive by on-chain address/, "on-chain receive is covered");
  assert.match(doc, /Receive by Lightning address/, "Lightning address receive is covered");
  assert.match(doc, /Choose Scan and point/, "QR scan send is covered");
  assert.match(doc, /## Support route/, "support route is covered");
  assert.match(doc, /## Stop and escalate list/, "stop list is covered");
  assert.match(doc, /## Honest limits and unverified steps/, "honest limits are covered");
  assert.match(flat, /converts no birr\. It uses no mainnet wallet/, "first session is Signet only with no birr leg");
});

test("runbook pins the Gate 3, seed, and loopback stop lines", () => {
  const flat = fs.readFileSync(docPath, "utf8").replace(/\s+/g, " ");
  assert.match(flat, /Stop at Gate #3\. Do not use mainnet in this session/, "Gate #3 mainnet stop is stated");
  assert.match(flat, /Never send the seed phrase or the 24 words/, "never send the seed line is stated");
  assert.match(flat, /The Lightning address is loopback only\. It works on this machine only today\./, "loopback limit is stated");
  assert.match(flat, /Never hold a member wallet/, "no custodial shortcut line is stated");
  assert.match(flat, /Run no birr leg in this session/, "no birr pilot line is stated");
});

test("runbook uses only verified commands and the fee cap in sats", () => {
  const doc = fs.readFileSync(docPath, "utf8");
  const flat = doc.replace(/\s+/g, " ");
  assert.match(doc, /sh scripts\/local-signet\.sh status/, "local stack status command is named");
  assert.match(doc, /sh scripts\/local-signet\.sh stop/, "local stack stop command is named");
  assert.match(doc, /wavecli create --recover --mnemonic-file/, "restore path B command is named");
  assert.match(doc, /--wallet-password-file <password file>/, "passwords come from files, never values");
  assert.match(doc, /wavecli recv --offchain --amt/, "invoice receive command is named");
  assert.match(doc, /wavecli recv --onchain/, "boarding receive command is named");
  assert.match(doc, /YEBENTE_LNURL_USER/, "Lightning address setting is named");
  assert.match(doc, /YEBENTE_BRIDGE=1/, "bridge opt-in is named");
  assert.match(doc, /0600/, "password file modes are named");
  assert.match(flat, /0\.25% pilot rate inside the 1% cap/, "pilot fee inside the cap is stated in sats terms");
  assert.match(flat, /held for mainnet collection/, "Signet held fees are explained");
  assert.ok(doc.includes("https://altradits.com/contact"), "monitored contact route is linked");
  assert.match(flat, /Funded restore is unverified/, "funded restore limit is flagged unverified");
});

test("runbook keeps sats only public text rules", () => {
  const doc = fs.readFileSync(docPath, "utf8");
  assert.doesNotMatch(doc, /\u2014/, "runbook carries no em-dash");
  assert.doesNotMatch(doc, /\u2013/, "runbook carries no en-dash");
  assert.doesNotMatch(doc, /[$€£]\s?\d|USD|EUR|GBP/, "runbook prices in sats only, no fiat figures");
  assert.match(doc, /Ye₿ente/, "written brand Ye₿ente is used");
  assert.doesNotMatch(doc, /YeBente/, "plain YeBente brand spelling stays out");
});
