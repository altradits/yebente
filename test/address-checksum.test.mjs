// Server-side segwit checksum guard: a bad-checksum on-chain address
// must be rejected by the bridge itself (400), before wavecli prices or
// sends it. A valid address passes this gate and fails downstream here
// only because no daemon runs in the test environment. Run: npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 18947;
let child;
let token;

before(async () => {
  child = spawn("node", ["server.mjs"], {
    cwd: root,
    env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1", YEBENTE_BRIDGE: "1" },
    stdio: "ignore",
  });
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/healthz`);
      if (r.ok) break;
    } catch { /* booting */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  const s = await fetch(`http://127.0.0.1:${PORT}/bridge/session`);
  assert.equal(s.status, 200, "bridge session serves a token");
  token = (await s.json())?.token;
  assert.ok(token, "token present");
});

after(() => { child?.kill("SIGTERM"); });

async function sendOnchain(address) {
  const r = await fetch(`http://127.0.0.1:${PORT}/bridge/wallet1/send`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-ye-bridge-token": token },
    body: JSON.stringify({ onchain: true, address, amt: 1000, preview: true }),
  });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}

test("bad-checksum taproot address is rejected by the server (400)", async () => {
  // Valid signet P2TR with the final character flipped.
  const { status, body } = await sendOnchain("tb1pctpj808wf9at49rpr7lc0c3gge0ep0d5uv3y38waegj4evvm972q7az2mb");
  assert.equal(status, 400);
  assert.match(body.error || "", /bech32 on-chain address/);
});

test("bad-checksum v0 address is rejected by the server (400)", async () => {
  // BIP-173 valid example with the final character flipped.
  const { status } = await sendOnchain("bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t5");
  assert.equal(status, 400);
});

test("bad-checksum bech32m address is rejected by the server (400)", async () => {
  // Generated valid bech32m P2TR (program bytes 0..31) with the final
  // character flipped.
  const { status } = await sendOnchain("bc1pqqqsyqcyq5rqwzqfpg9scrgwpugpzysnzs23v9ccrydpk8qarc0sg5tmnq");
  assert.equal(status, 400);
});

test("valid addresses pass the checksum gate", async () => {
  for (const address of [
    "tb1pctpj808wf9at49rpr7lc0c3gge0ep0d5uv3y38waegj4evvm972q7az2ma",
    "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4",
    "bc1pqqqsyqcyq5rqwzqfpg9scrgwpugpzysnzs23v9ccrydpk8qarc0sg5tmnz",
  ]) {
    const { status, body } = await sendOnchain(address);
    assert.notEqual(status, 400, `${address} must pass checksum validation`);
    assert.doesNotMatch(body.error || "", /bech32 on-chain address/);
  }
});
