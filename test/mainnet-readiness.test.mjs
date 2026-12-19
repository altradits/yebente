// Mainnet readiness guard: the dated v0.4 gate assessment ships
// with its NOT READY verdict, probe evidence, and flip conditions
// pinned. A popped verdict line fails review, not just reading.
// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const docPath = path.join(root, "docs/mainnet-readiness.md");

test("mainnet readiness ships dated with the NOT READY verdict", () => {
  assert.ok(fs.existsSync(docPath), "readiness doc ships");
  const doc = fs.readFileSync(docPath, "utf8");
  assert.match(doc, /^# Mainnet readiness/m, "title is present");
  assert.match(doc, /Dated assessment, 19 December 2026/, "assessment is dated");
  assert.match(doc, /Verdict: NOT READY today/, "verdict is pinned");
  assert.match(doc, /Until then: NOT READY/, "flip line is pinned");
});

test("readiness pins the fresh probe evidence and the five gates", () => {
  const doc = fs.readFileSync(docPath, "utf8");
  for (const fact of [
    "SWEEP_BELOW_DUST",
    "shortfall 19,311 of 113,448",
    "50,000 sats",
    "250,000 sats",
    "docs/gate3-drill-readiness.md",
    "docs/revenue-ledger.md",
    "0.25%",
    "1%",
  ]) {
    assert.ok(doc.includes(fact), `probe/gate fact present: ${fact}`);
  }
  assert.match(doc, /Gate 1 \(blocking\)/, "Gate 1 is blocking");
  assert.match(doc, /Gate 2 \(blocking\)/, "Gate 2 is blocking");
  assert.match(doc, /Gate 3 \(decision\)/, "Gate 3 is a decision");
  assert.match(doc, /Flip conditions/, "flip conditions are listed");
});

test("readiness doc carries no em-dash and no fiat symbols", () => {
  const doc = fs.readFileSync(docPath, "utf8");
  assert.doesNotMatch(doc, /\u2014/, "no em-dash");
  assert.doesNotMatch(doc, /[$\u20ac\u00a3\u00a5]/, "no fiat symbols");
  assert.match(doc, /Ye\u20bfente/, "brand written YeBente with Bitcoin symbol B");
});
