// Spike close-out guard (issue #2): the assessment ships, gives a
// verdict per original objective, and recommends keep open until
// the traffic check and the restore trial are recorded.
// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const docPath = path.join(root, "docs/spike-closeout.md");

test("spike close-out assessment ships with a verdict per objective", () => {
  assert.ok(fs.existsSync(docPath), "docs/spike-closeout.md ships");
  const raw = fs.readFileSync(docPath, "utf8");
  const doc = raw.replace(/\s+/g, " ");
  assert.match(doc, /Spike close-out assessment for issue #2/, "note names issue #2");
  assert.match(doc, /Passkey wallet through the web SDK \| Superseded, unmet as written/, "objective 1 verdict is superseded and unmet as written");
  assert.match(doc, /Lightning receipt into Ark \| Met/, "objective 2 verdict is met");
  assert.match(doc, /Keys off device, verified from traffic \| Unmet/, "objective 3 verdict is unmet");
  assert.match(doc, /Recovery path tried once \| Unmet/, "objective 4 verdict is unmet");
  assert.match(doc, /Results recorded, failures included \| Met/, "objective 5 verdict is met");
  assert.match(doc, /Testnet only, no real funds \| Met/, "guardrail verdict is met");
  assert.match(doc, /docs\/transaction-register\.md/, "receipt verdict points at the register");
  assert.match(doc, /7,000 sats/, "receipt verdict cites the spike amount in sats");
  assert.match(doc, /49,745 to 56,745 confirmed sats/, "receipt verdict cites the balance move");
  assert.match(doc, /87777db/, "creation verdict cites the quickstart commit");
  assert.match(doc, /#42/, "passkey remainder points at the browser SDK issue");
  assert.match(doc, /#5/, "recovery remainder points at the recovery issue");
  assert.doesNotMatch(raw, /—/, "assessment carries no em-dash");
  assert.doesNotMatch(raw, /[$€£]\s?\d|USD|EUR|GBP/, "assessment prices in sats only, no fiat");
});

test("spike close-out assessment stays honest about the unmet objectives", () => {
  const doc = fs.readFileSync(docPath, "utf8").replace(/\s+/g, " ");
  assert.match(doc, /No traffic record exists in this repo/, "traffic gap is stated plainly");
  assert.match(doc, /It has not been tried/, "recovery gap is stated plainly");
  assert.match(doc, /Do not count unlock proofs as a recovery trial/, "unlock is not counted as recovery");
  assert.match(doc, /not an external Lightning sender/, "receipt limit is stated plainly");
});

test("spike close-out assessment recommends keep open with a narrow remainder", () => {
  const doc = fs.readFileSync(docPath, "utf8").replace(/\s+/g, " ");
  assert.match(doc, /Recommendation: keep #2 open/, "recommendation heading says keep open");
  assert.match(doc, /keep issue #2 open\. Do not close it on the receipt proof alone/, "recommendation body says keep open");
  assert.match(doc, /One traffic observation during a receive/, "remainder lists the traffic proof");
  assert.match(doc, /One restore trial run to the end/, "remainder lists the restore trial");
  assert.match(doc, /VERSIONS\.md/, "recommendation ties back to the v0.2 exit criteria");
});
