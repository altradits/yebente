// Localization audit guards (issue #41): the gap-fill slice keys carry
// English, Swahili, and Amharic, reach the page through data-i18n,
// attribute keys, or t() lookups, and stay inventoried in the audit doc.
// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
const block = html.slice(html.indexOf("var STRINGS = {"), html.indexOf("var LANGS"));
assert.ok(block.length > 1000, "STRINGS dictionary ships");
const sliceFor = (lang, next) => block.slice(block.indexOf(`    ${lang}: {`), next ? block.indexOf(`    ${next}: {`) : undefined);
const keysOf = (slice) => [...slice.matchAll(/^\s+(\w+): "/gm)].map((m) => m[1]);
const valueOf = (slice, key) => slice.match(new RegExp(`${key}: "([^"]*)"`))?.[1] || "";
const enSlice = sliceFor("en", "sw");
const swSlice = sliceFor("sw", "am");
const amSlice = sliceFor("am", null);

// Keys filled by the issue #41 audit slice (docs/localization-audit.md).
const FILLED = ["noWalletConnected", "chooseWallet", "switchUnitsTitle", "hideDigits", "showDigits", "textSizeTitle", "quickAmounts", "recvMemoPlaceholder", "lnurlLabel", "copyAddress", "invoiceQr", "addrNamePlaceholder", "searchPlaceholder", "searchAria", "exportTitle", "filterActivity", "confirmPaymentGroup", "wavelengthSymbol", "qLnurl", "qCamera", "qSeed", "qLnRecv", "bulkCollection", "collectAt", "svcThresholdAria", "walletLocked", "walletUnreachable", "connectFirstTitle", "unlockFirstTitle", "pendingIn", "pendingOut", "today", "yesterday", "tomorrow", "txExit", "txBoarding", "txCompleted", "txPending", "txFailed", "feeLabel", "copied", "copyFailedShort", "rowStatus", "rowNote", "rowReason", "rowAddress", "rowTransaction", "rowConfirmedAt", "rowPhase", "rowTime", "rowEntry", "removeWord", "savedAddressDefault", "busyUnlocking", "busyCreating", "busyLoading", "busyCheckingFee", "busyRefreshing", "busyPaying", "busyExiting", "walletUnlocked", "renameWalletPrompt", "enterAmountSats", "enterAmountBtc", "noInvoiceBack", "noBoardingBack", "copyFailedText", "copyFailedAddr", "recvOutLn", "recvOutOn", "createdInvoiceFor", "noFeeReceive", "pasteOnchainFirst", "pasteInvoiceFirst", "unknownDest", "invalidAddrCheck", "invoiceExpiredErr", "wrongNetwork", "amountExceeds", "balanceUnknown", "invalidSaveAddr", "clipboardEmpty", "clipboardRefused", "lnurlHintPre", "notQuoted", "miningFeeAbove1", "feeAboveCap", "railInWallet", "railOnchain", "railLightning", "scanningHint", "cameraUnsupported", "cameraUnavailable", "qrUnsupported", "qrNotFound", "qrUnreadable", "bridgeUnreachable", "errBalanceCover", "errChecksum", "errUnreadable", "balanceWord", "switchUnitsSentence"];
// Proper rail names stay spelled the same where the language uses the loanword.
const SAME_AS_EN = { railOnchain: ["sw"], railLightning: ["sw", "am"] };

test("localization audit: gap-fill keys are filled in EN, SW, and AM", () => {
  assert.deepEqual(keysOf(swSlice), keysOf(enSlice), "Swahili keeps full dictionary parity");
  assert.deepEqual(keysOf(amSlice), keysOf(enSlice), "Amharic keeps full dictionary parity");
  for (const key of FILLED) {
    assert.ok(valueOf(enSlice, key), `EN ${key} is filled`);
    assert.ok(valueOf(swSlice, key), `SW ${key} is filled`);
    assert.ok(valueOf(amSlice, key), `AM ${key} is filled`);
    if (!SAME_AS_EN[key]?.includes("sw")) assert.notEqual(valueOf(swSlice, key), valueOf(enSlice, key), `SW ${key} is translated`);
    if (!SAME_AS_EN[key]?.includes("am")) assert.notEqual(valueOf(amSlice, key), valueOf(enSlice, key), `AM ${key} is translated`);
  }
  assert.doesNotMatch(block, /—/, "no em-dashes in translated chrome");
  assert.doesNotMatch(block, /[$£€¥]/, "no fiat symbols in the dictionaries");
});

test("localization audit: gap-fill keys reach the page and hardcoded leftovers are gone", () => {
  const used = new Set([
    ...[...html.matchAll(/data-i18n(?:-\w+)?="(\w+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/\bt\("(\w+)"\)/g)].map((m) => m[1]),
  ]);
  for (const key of FILLED) assert.ok(used.has(key), `${key} is applied on the page`);
  assert.match(html, /querySelectorAll\("\[data-i18n-placeholder\]"\)/, "placeholder attributes follow the language");
  assert.match(html, /querySelectorAll\("\[data-i18n-title\]"\)/, "title attributes follow the language");
  assert.match(html, /querySelectorAll\("\[data-i18n-aria\]"\)/, "aria labels follow the language");
  assert.match(html, /querySelectorAll\("\[data-i18n-alt\]"\)/, "alt text follows the language");
  assert.doesNotMatch(html, /busy\(btn, true, "(Creating|Loading|Paying|Exiting|Checking fee|Refreshing|Unlocking)/, "busy labels come from the dictionary");
  assert.doesNotMatch(html, /setScanStatus\("Scanning/, "scan hint comes from the dictionary");
  assert.doesNotMatch(html, /showErr\(sendErr, "Paste a /, "send errors come from the dictionary");
  assert.doesNotMatch(html, /textContent = "Copied"/, "copied feedback comes from the dictionary");
});

test("localization audit: inventory doc records coverage and review gaps", () => {
  const docPath = path.join(root, "docs/localization-audit.md");
  assert.ok(fs.existsSync(docPath), "audit doc ships");
  const doc = fs.readFileSync(docPath, "utf8");
  assert.match(doc, /Localization audit for issue #41/, "audit doc titles the issue");
  assert.match(doc, /181 of 213/, "audit doc states dictionary coverage");
  assert.match(doc, /\(85%\)/, "audit doc states the coverage percent");
  assert.ok((doc.match(/needs-human-review:/g) || []).length >= 30, "audit doc keeps the review gaps");
  for (const key of FILLED) assert.ok(doc.includes(`| ${key} |`), `audit doc inventories ${key}`);
  assert.doesNotMatch(doc, /\u2014/, "audit doc carries no em-dash");
  assert.doesNotMatch(doc, /[$€£¥]/, "audit doc carries no fiat symbols");
});
