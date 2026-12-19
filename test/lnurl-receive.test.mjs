// Lightning address receive (issue #44): bridge serves LNURL-pay metadata
// and mints invoices on loopback when YEBENTE_LNURL_USER is set. Fake
// wavecli encodes the --amt it received into the invoice string, so the
// millisatoshis to sats conversion is observable. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const USER = "yeproof";

function fakeWavecli() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ye-lnurl-test-"));
  const fake = path.join(dir, "wavecli-fake.mjs");
  fs.writeFileSync(fake, `#!/usr/bin/env node
const a = process.argv.slice(2);
const s = a.join(" ");
if (s.includes("getinfo")) console.log(JSON.stringify({ wallet_state: "WALLET_STATE_READY", network: "signet", block_height: 335711 }));
else if (s.includes("recv")) { const i = a.indexOf("--amt"); const amt = a[i + 1] || "0"; console.log(JSON.stringify({ invoice: { invoice: "lntbs1fakeinvoice" + amt + "000000000000000000000", payment_hash: "abc" } })); }
else console.log("{}");
`);
  fs.chmodSync(fake, 0o755);
  return { dir, fake };
}

async function boot(port, extraEnv) {
  const { dir, fake } = fakeWavecli();
  const srv = spawn("node", ["server.mjs"], {
    cwd: root,
    env: { ...process.env, PORT: String(port), HOST: "127.0.0.1", WAVE_CLI: fake, YEBENTE_LNURL_USER: "", ...extraEnv },
    stdio: "ignore",
  });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(`${base}/healthz`); if (r.ok) break; } catch { /* booting */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  return { srv, base, dir };
}

test("lnurlp metadata and callback mint through wallet1 with bounds", async () => {
  const { srv, base, dir } = await boot(18961, { YEBENTE_BRIDGE: "1", YEBENTE_LNURL_USER: USER });
  try {
    // Metadata needs no bridge token: sender wallets have none to give.
    const metaRes = await fetch(`${base}/.well-known/lnurlp/${USER}`);
    assert.equal(metaRes.status, 200, "metadata answers without a token");
    const meta = await metaRes.json();
    assert.equal(meta.tag, "payRequest");
    assert.equal(meta.callback, `${base}/.well-known/lnurlp/${USER}/callback`, "callback stays on the same host");
    assert.equal(meta.minSendable, 1000, "minimum is 1 sat in millisatoshis");
    assert.equal(meta.maxSendable, 100000000, "maximum is 100000 sats in millisatoshis");
    const pairs = JSON.parse(meta.metadata);
    assert.deepEqual(pairs[0], ["text/identifier", `${USER}@127.0.0.1:18961`], "metadata carries the identifier");
    assert.match(pairs[1][1], new RegExp(`^Pay ${USER}@127\\.0\\.0\\.1:18961$`), "metadata carries a plain description");

    const wrong = await fetch(`${base}/.well-known/lnurlp/someoneelse`);
    assert.equal(wrong.status, 404, "unknown names get no metadata");
    assert.equal((await wrong.json()).status, "ERROR", "errors use the LNURL error shape");

    const cb = await (await fetch(`${meta.callback}?amount=5000000`)).json();
    assert.match(cb.pr, /^ln[A-Za-z0-9]{20,2000}$/, "callback returns a BOLT-11 invoice");
    assert.ok(cb.pr.includes("5000"), "millisatoshis convert to whole sats for the daemon");
    assert.deepEqual(cb.routes, [], "callback returns empty routes");

    const small = await fetch(`${meta.callback}?amount=500`);
    assert.equal(small.status, 400, "amounts under 1 sat are rejected");
    assert.match((await small.json()).reason, /too small/, "small amounts say so plainly");
    const big = await fetch(`${meta.callback}?amount=100001000`);
    assert.equal(big.status, 400, "amounts over the maximum are rejected");
    const frac = await fetch(`${meta.callback}?amount=1500`);
    assert.equal(frac.status, 400, "sub-sat amounts are rejected");
    assert.match((await frac.json()).reason, /whole number of sats/, "sub-sat rejection explains itself");
    const none = await fetch(`${meta.callback}`);
    assert.equal(none.status, 400, "a missing amount is rejected");
    const words = await fetch(`${meta.callback}?amount=lots`);
    assert.equal(words.status, 400, "a non-numeric amount is rejected");

    const { token } = await (await fetch(`${base}/bridge/session`)).json();
    const status = await (await fetch(`${base}/bridge/status`, { headers: { "x-ye-bridge-token": token } })).json();
    assert.equal(status.lnurlUsername, USER, "status advertises the configured name");

    // Callback hits so far: 1 success + 5 rejections = 6. The mint limit
    // is 10 per minute per source, so the 11th callback must stop.
    let limited = null;
    for (let i = 0; i < 6; i++) {
      const r = await fetch(`${meta.callback}?amount=1000000`);
      if (r.status === 429) { limited = r; break; }
    }
    assert.ok(limited, "invoice minting is rate limited");
    assert.match((await limited.json()).reason, /Too many requests/, "rate limit speaks plainly");
  } finally {
    srv.kill("SIGTERM");
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("no lnurl name and bridge off both leave no address to share", async () => {
  const off = await boot(18962, { YEBENTE_BRIDGE: "1" });
  try {
    const r = await fetch(`${off.base}/.well-known/lnurlp/${USER}`);
    assert.equal(r.status, 404, "no name configured means no metadata");
    const { token } = await (await fetch(`${off.base}/bridge/session`)).json();
    const status = await (await fetch(`${off.base}/bridge/status`, { headers: { "x-ye-bridge-token": token } })).json();
    assert.equal(status.lnurlUsername, null, "status advertises no name when unset");
  } finally {
    off.srv.kill("SIGTERM");
    fs.rmSync(off.dir, { recursive: true, force: true });
  }

  const dark = await boot(18963, { YEBENTE_BRIDGE: "0", YEBENTE_LNURL_USER: USER });
  try {
    const r = await fetch(`${dark.base}/.well-known/lnurlp/${USER}`);
    assert.equal(r.status, 404, "bridge off means no address even when a name is set");
  } finally {
    dark.srv.kill("SIGTERM");
    fs.rmSync(dark.dir, { recursive: true, force: true });
  }
});

test("an invalid lnurl name stops the server at startup", async () => {
  const { fake } = fakeWavecli();
  const child = spawn("node", ["server.mjs"], {
    cwd: root,
    env: { ...process.env, PORT: "18964", HOST: "127.0.0.1", YEBENTE_BRIDGE: "1", WAVE_CLI: fake, YEBENTE_LNURL_USER: "Bad Name!" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let err = "";
  child.stderr.on("data", (d) => { err += d; });
  const code = await new Promise((resolve) => {
    const timer = setTimeout(() => { child.kill("SIGKILL"); resolve("timeout"); }, 8000);
    child.on("exit", (c) => { clearTimeout(timer); resolve(c); });
  });
  assert.notEqual(code, 0, "server refuses to start on a bad name");
  assert.match(err, /Invalid YEBENTE_LNURL_USER/, "startup error names the setting");
  fs.rmSync(path.dirname(fake), { recursive: true, force: true });
});
