// Recovery UX guard (issue 5): the backup guide ships with only
// help-verified wavecli commands, and the page states the seed
// rule without ever accepting a seed in the browser.
// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const doc = fs.readFileSync(path.join(root, "docs/recovery.md"), "utf8");
const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");

test("recovery guide covers backup, restore, and loss in plain words", () => {
  assert.match(doc, /Where the seed lives/, "guide says where the seed lives");
  assert.match(doc, /data\/signet\/wallet\.db/, "guide names the encrypted wallet database path");
  assert.match(doc, /~\/\.yebente-signet\/w1/, "guide names the wallet 1 data dir");
  assert.match(doc, /~\/\.yebente-signet\/w2/, "guide names the wallet 2 data dir");
  assert.match(doc, /~\/\.waved/, "guide names the default data dir");
  assert.match(doc, /24 word/, "guide records the words shown once at creation");
  assert.match(doc, /Back up before you fund/, "guide puts backup before funding");
  assert.match(doc, /Restore path A/, "guide gives the data dir restore path");
  assert.match(doc, /Restore path B/, "guide gives the paper words restore path");
  assert.match(doc, /Lost paper words and lost data dir: the wallet is lost/, "guide states the unrecoverable case plainly");
  assert.match(doc, /lost test coins/, "guide states what is lost on test networks today");
  assert.match(doc, /password reset command/, "guide states there is no verified password reset");
  assert.match(doc, /shared device/i, "guide covers the shared device case");
  assert.match(doc, /transaction-paths\.md/, "guide points to the self-help exit map");
  assert.doesNotMatch(doc, /—/, "guide carries no em-dash");
  assert.doesNotMatch(doc, /[$€£]\s?\d|USD|EUR|GBP/, "guide prices in sats only, no fiat");
});

test("recovery guide uses only help-verified wavecli commands", () => {
  // Every flag form below was read from wavecli --help (v0.2.1) on
  // the operator machine: create, unlock, getinfo, balance, exit.
  assert.match(doc, /wavecli create --recover --mnemonic-file/, "restore imports words from a file");
  assert.match(doc, /--wallet-password-file <password file>/, "passwords come from files, never values");
  assert.match(doc, /--seed-passphrase-file/, "optional seed passphrase file is named");
  assert.match(doc, /--recovery-window/, "recovery scan window is named");
  assert.match(doc, /wavecli unlock --wallet-password-file/, "unlock reads the password file");
  assert.match(doc, /wavecli getinfo/, "getinfo verifies the restored wallet");
  assert.match(doc, /wavecli balance/, "balance reads back sats after restore");
  assert.match(doc, /wavecli exit plan/, "exit plan previews the self-help path");
  assert.match(doc, /wavecli exit status/, "exit status follows the unroll");
  assert.match(doc, /wavecli wallet-sweep/, "wallet-sweep moves a landed sweep onward");
  assert.match(doc, /~\/\.yebente-signet\/wallet1\.pass/, "wallet 1 password file path is named");
  assert.match(doc, /~\/\.yebente-signet\/wallet2\.pass/, "wallet 2 password file path is named");
  assert.match(doc, /0600/, "password files are mode 0600");
  assert.match(doc, /0700/, "data folders are mode 0700");
  assert.match(doc, /BRIDGE_W1_PASSWORD_FILE/, "bridge password file setting is named");
  assert.match(doc, /BRIDGE_W2_PASSWORD_FILE/, "bridge password file setting is named");
  assert.doesNotMatch(doc, /--print-mnemonic-json/, "guide never asks for the machine mnemonic form");
});

test("restore trial outcome is recorded with its limits", () => {
  assert.match(doc, /Restore trial: 2026-12-19/, "dated trial section exists");
  assert.match(doc, /Trial outcome: same identity_pubkey recovered from the words alone/, "trial outcome line states the identity match");
  assert.match(doc, /03781fea9cce96b418a43932123c2901fef6f757e860923add5e6d048dd67a440c/, "trial records the matched identity pubkey");
  assert.match(doc, /DEADLINE_EXCEEDED/, "trial records the known create quirk");
  assert.match(doc, /boarding address equality was not proven/, "trial states the unproven boarding comparison");
  assert.match(doc, /Not proven by this trial/, "trial names what remains unproven");
  assert.doesNotMatch(doc, /—/, "trial section carries no em-dash");
});

test("page states the seed rule and never accepts a seed in the browser", () => {
  assert.match(html, /Where is my seed phrase\?/, "questions answer the seed phrase question");
  assert.match(html, /Your seed phrase stays on your own device\./, "page says the seed stays on the device");
  assert.match(html, /This page never asks for it\./, "page says it never asks for the seed");
  assert.match(html, /Never type it here\./, "page warns against typing the seed here");
  assert.match(html, /Back up your wallet before you fund it\./, "page points to backup before funding");
  assert.match(html, /docs\/recovery\.md/, "page links the recovery guide");
  // The entry is prose only: no field may collect a seed, mnemonic,
  // or password in the browser. Server-side password files sign in.
  assert.doesNotMatch(html, /<(input|textarea)[^>]*(mnemonic|seed[-\s]?phrase|seedphrase)/i, "no browser field accepts a seed phrase");
  assert.doesNotMatch(html, /id="[^"]*(mnemonic|seedphrase)[^"]*"/i, "no browser element is wired for a seed");
  const entry = html.slice(html.indexOf("Where is my seed phrase?"), html.indexOf("</details>", html.indexOf("Where is my seed phrase?")));
  assert.ok(entry.length > 0, "seed entry block is present");
  assert.doesNotMatch(entry, /—/, "new page entry carries no em-dash");
});
