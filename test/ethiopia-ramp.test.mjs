// Ethiopia ramp research guard (issue #8): the research note ships,
// states the no pilot decision, and keeps public text rules.
// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const docPath = path.join(root, "docs/ethiopia-ramp.md");

test("ethiopia ramp research note ships with decision and options", () => {
  assert.ok(fs.existsSync(docPath), "ethiopia ramp note ships");
  const doc = fs.readFileSync(docPath, "utf8");
  assert.match(doc, /Decision first: do not pilot/, "note records the no pilot decision");
  assert.match(doc, /not legal advice/, "note states it is not legal advice");
  assert.match(doc, /Wavelength is the only Bitcoin rail/, "note states the Wavelength only rule");
  assert.match(doc, /Users own their keys/, "note states users own their keys");
  assert.match(doc, /## Options matrix/, "note carries an options matrix");
  for (const opt of ["A. Earn and spend in sats", "B. Sponsor abroad", "C. Sell sats abroad", "D. Team desk", "E. Member offshore", "F. Licensed remittance"]) {
    assert.match(doc, new RegExp(opt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), `matrix covers: ${opt}`);
  }
  assert.match(doc, /## Excluded routes/, "note lists excluded routes");
  assert.match(doc, /## Staged recommendation/, "note carries a staged recommendation");
  assert.match(doc, /Stage 0\./, "stage 0 is stated");
  assert.match(doc, /Stage 3\./, "stage 3 is stated");
  assert.match(doc, /## Manual fallback/, "note documents the manual fallback");
  assert.match(doc, /## Open questions for Stanley/, "note carries open questions for Stanley");
  assert.match(doc, /## Sources/, "note carries dated sources");
});

test("ethiopia ramp note cites the 2026 NBE posture honestly", () => {
  const doc = fs.readFileSync(docPath, "utf8").replace(/\s+/g, " ");
  assert.match(doc, /27 February 2026/, "February 2026 birr peer notice is cited");
  assert.match(doc, /23 July 2026/, "July 2026 virtual asset notice is dated");
  assert.match(doc, /July 2026 primary text was not located/i, "missing primary text is stated as a limit");
  assert.match(doc, /15 May 2026/, "May 2026 exchange closures are dated");
  assert.match(doc, /Birr leg costs are unknown/, "birr leg costs are marked unknown, not invented");
});

test("ethiopia ramp note keeps sats only public text rules", () => {
  const doc = fs.readFileSync(docPath, "utf8");
  assert.doesNotMatch(doc, /\u2014/, "note carries no em-dash");
  assert.doesNotMatch(doc, /\u2013/, "note carries no en-dash");
  assert.doesNotMatch(doc, /[$€£]/, "note carries no fiat currency symbols");
  assert.match(doc, /Ye₿ente/, "written brand Ye₿ente is used");
  assert.doesNotMatch(doc, /YeBente/, "plain YeBente brand spelling stays out");
});
