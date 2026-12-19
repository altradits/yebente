// Naming record guard (issue #6): the written brand, the lowercase
// machine forms, the required standalone checks, and the dated live
// handle results stay recorded in docs/naming-record.md.
// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

test("naming record pins the written brand and machine forms", () => {
  const docPath = path.join(root, "docs/naming-record.md");
  assert.ok(fs.existsSync(docPath), "naming record ships");
  const doc = fs.readFileSync(docPath, "utf8").replace(/\s+/g, " ");
  assert.match(doc, /2026-12-19/, "record is dated");
  assert.match(doc, /Ye₿ente/, "written brand is Ye₿ente");
  assert.match(doc, /Bitcoin symbol replaces the B/, "Bitcoin symbol replaces the B");
  assert.match(doc, /Machine forms stay lowercase/, "machine forms stay lowercase");
  assert.match(doc, /altradits\/yebente/, "repo form is recorded");
  assert.match(doc, /yebente\.vercel\.app/, "preview host is recorded");
  assert.match(doc, /altradits\.com\/yebente/, "face path is recorded");
  for (const key of [
    "yebente-address-book",
    "yebente-collect-at",
    "yebente-service-addr",
    "yebente-svc-accrued",
    "yebente-wallet",
    "yebente-unit",
    "yebente-wlabel-",
  ]) assert.match(doc, new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), `storage key recorded: ${key}`);
  for (const name of ["YEBENTE_BRIDGE", "YEBENTE_SIGNET_DIR", "YEBENTE_SPIKE_HEADERS"]) {
    assert.match(doc, new RegExp(name), `setting name recorded: ${name}`);
  }
  assert.match(doc, /~\/\.yebente-signet/, "local data folder is recorded");
  assert.match(doc, /yebente-activity\.csv/, "download file name is recorded");
});

test("naming record states the standalone checks and live results honestly", () => {
  const doc = fs.readFileSync(path.join(root, "docs/naming-record.md"), "utf8").replace(/\s+/g, " ");
  assert.match(doc, /No check, no name/, "no check means no name");
  assert.match(doc, /the \.com \(RDAP plus the live site\)/, "dotcom needs RDAP plus the live site");
  assert.match(doc, /GitHub, X, TikTok, and LinkedIn/, "matching handles are required");
  assert.match(doc, /no docs\/brand\.md and no AGENTS\.md/, "this repo carries no brand or agents file");
  assert.match(doc, /github\.com\/yebente exists as a GitHub user account/, "bare GitHub handle result is recorded");
  assert.match(doc, /RDAP returned HTTP 404/, "dotcom RDAP result is recorded with its date");
  assert.match(doc, /verified-present on 2026-12-19/, "X handle result is recorded as verified present with the date");
  assert.match(doc, /verified-absent-at-check-time on 2026-12-19/, "LinkedIn company result is recorded as verified absent at check time");
  assert.match(doc, /inconclusive-blocked on 2026-12-19/, "blocked handles are marked inconclusive-blocked with the date");
  assert.match(doc, /What stays fixed/, "record closes with what stays fixed");
  assert.doesNotMatch(doc, /\u2014/, "record carries no em-dash");
  assert.doesNotMatch(doc, /[$£€]/, "record carries no fiat symbols");
});
