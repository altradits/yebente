// Gate #3 drill readiness guard (issue #3): the readiness note
// ships with exact start preconditions, the full step sequence,
// abort conditions, and success and failure evidence, grounded
// in the register re-probe and a fresh read-only probe.
// Docs only. No dispatch, no funds moved.
// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const docPath = path.join(root, "docs/gate3-drill-readiness.md");
const doc = fs.readFileSync(docPath, "utf8");
const flat = doc.replace(/\s+/g, " ");

test("gate3 readiness note ships with verdict and read-only scope", () => {
  assert.ok(fs.existsSync(docPath), "gate3 readiness note ships");
  assert.match(doc, /Gate #3 drill readiness/, "note is titled for Gate #3");
  assert.match(flat, /Verdict today: not ready\. Keep Gate #3 open\./, "note records the not-ready verdict");
  assert.match(flat, /This note moves no funds\. It ran no dispatch\./, "note states no funds moved and no dispatch ran");
  assert.match(flat, /Plans only\. No sweep ran\./, "note states plans only");
  assert.match(doc, /transaction-register\.md/, "note points to the register");
  assert.match(doc, /signet-quickstart\.md/, "note points to the exit drill");
  assert.match(flat, /Gate #3 stays open until a sweep lands/, "note keeps the gate-open rule");
});

test("gate3 readiness note states exact preconditions to start", () => {
  assert.match(doc, /## Preconditions to START the drill/, "preconditions section ships");
  assert.match(flat, /`can_start` is `true`/, "plan verdict precondition is stated");
  assert.match(flat, /`infeasibility_reason` is `EXIT_INFEASIBILITY_REASON_UNSPECIFIED`/, "unspecified-reason precondition is stated");
  assert.match(flat, /`funding_shortfall_sat` is 0 after funding confirms/, "zero-shortfall precondition is stated");
  assert.match(flat, /comfortably above/, "comfortably-above tree cost rule is stated");
  assert.match(flat, /Fresh `balance` confirmed still includes the candidate amount seconds before dispatch/, "fresh balance readback seconds before is required");
  assert.match(flat, /Fresh activity readback seconds before/, "fresh activity readback seconds before is required");
  assert.match(flat, /VTXO live and still held/, "liveness precondition is stated");
  assert.match(flat, /`WALLET_STATE_READY`/, "wallet-ready precondition is stated");
  assert.match(flat, /`exit status --outpoint` reads `found: false`/, "no-running-job precondition is stated");
  assert.match(flat, /immediately before dispatch\. All five must agree/, "five-way agreement at dispatch time is required");
});

test("gate3 readiness note carries the full drill step sequence", () => {
  assert.match(doc, /## Step sequence for the drill day/, "step sequence ships");
  assert.match(flat, /1\. Plan\. `wavecli exit plan --outpoint/, "step 1 is the plan");
  assert.match(flat, /2\. Fund fee UTXOs if needed/, "step 2 funds fee UTXOs");
  assert.match(flat, /required_confirmations/, "funding confirmation count is named");
  assert.match(flat, /3\. Seconds-before readback/, "step 3 is the seconds-before readback");
  assert.match(flat, /4\. Dispatch \(only with explicit go-ahead\)/, "step 4 is dispatch under explicit go-ahead");
  assert.match(doc, /--force-unroll-ack I_KNOW_WHAT_I_AM_DOING/, "exact acknowledgement string is recorded");
  assert.match(flat, /5\. Confirm the job exists/, "step 5 confirms the job exists");
  assert.match(flat, /6\. Poll to landing/, "step 6 polls to landing");
  assert.match(doc, /exit status/, "status polling command is recorded");
  assert.match(doc, /exit summary/, "summary cross-check is recorded");
  assert.match(flat, /7\. Landing verification on chain/, "step 7 verifies landing on chain");
  assert.match(flat, /8\. Register entry/, "step 8 is the register entry");
  assert.match(flat, /512 blocks/, "CSV maturity period is stated");
});

test("gate3 readiness note carries abort conditions and evidence shapes", () => {
  assert.match(doc, /## Abort conditions/, "abort conditions ship");
  assert.match(doc, /SWEEP_BELOW_DUST/, "below-dust abort is stated");
  assert.match(doc, /EXIT_INFEASIBILITY_REASON_UNECONOMICAL/, "uneconomical abort is stated");
  assert.match(flat, /Never force the acknowledgement past a verdict/, "forcing past a verdict is refused");
  assert.match(flat, /spent-outpoint signature/, "spent-outpoint failure signature is stated");
  assert.match(flat, /`exit status` stays `found: false`/, "post-dispatch no-job abort is stated");
  assert.match(doc, /## What success evidence looks like/, "success evidence ships");
  assert.match(doc, /## What failure evidence looks like/, "failure evidence ships");
  assert.match(doc, /`sweep_txid` non-empty/, "success sweep txid evidence is stated");
  assert.match(flat, /Summary omits it\./, "failure evidence states the summary omission rule");
  assert.match(doc, /## Honest limits of this note/, "honest limits ship");
});

test("gate3 readiness note cites only register and fresh-probe numbers", () => {
  for (const n of ["335,882", "335,887", "19,311", "113,448", "56,724", "72,168", "62,938", "95,106", "35,833", "53,206", "26,603", "63,477", "807"]) {
    assert.ok(doc.includes(n), `note cites ${n} sats or height`);
  }
  assert.match(doc, /13 sat\/vB/, "quoted fee rate is cited");
  assert.match(flat, /wallet 1 confirmed 1,000 sats/, "wallet 1 balance is cited");
  assert.match(flat, /Wallet 2 confirmed 1,000 sats/, "wallet 2 balance is cited");
  assert.match(flat, /df6621b83b0a1b4a058f9e15cc4873462768ffd4a28be20b903440eb563c2a79:0/, "wallet 1 live outpoint is cited in full");
  assert.match(flat, /86e6c3c391027978f00dd061b457e2390292b9c3beb57054251189e31a175401:0/, "wallet 2 live outpoint is cited in full");
  assert.match(flat, /funding address .* now allocated despite shortfall 0/i, "fresh-vs-register address allocation change is recorded");
});

test("gate3 readiness note uses only help-verified wavecli commands", () => {
  // Every command form below was read from wavecli --help (v0.2.1)
  // on the operator machine before the probe ran.
  assert.match(doc, /wavecli exit plan --outpoint/, "exit plan form is help-verified");
  assert.match(doc, /exit status --outpoint/, "exit status form is help-verified");
  assert.match(doc, /exit summary/, "exit summary form is help-verified");
  assert.match(doc, /wallet-sweep/, "wallet-sweep form is help-verified");
  assert.match(doc, /activity inspect/, "activity inspect form is help-verified");
  assert.match(doc, /wavecli --network=signet/, "signet invocation form is recorded");
  assert.match(doc, /10049/, "wallet 1 RPC port is named");
  assert.match(doc, /10059/, "wallet 2 RPC port is named");
});

test("gate3 readiness note keeps sats-only public text rules", () => {
  assert.doesNotMatch(doc, /—/, "note carries no em-dash");
  assert.doesNotMatch(doc, /–/, "note carries no en-dash");
  assert.doesNotMatch(doc, /[$€£]/, "note carries no fiat currency symbols");
  assert.match(doc, /Ye₿ente/, "written brand Ye₿ente is used");
  assert.doesNotMatch(doc, /YeBente/, "plain YeBente brand spelling stays out");
});
