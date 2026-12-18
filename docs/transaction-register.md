# Transaction register (Signet, two-wallet history)

Every transaction between the wallet pairs, exported from the
daemons' own activity records (`wavecli activity --format json`,
the same records the bridge serves to the page) and matched by
payment hash on both sides. Times are local (EAT, UTC+3) on
2026-12-18. Export run at register creation; new entries append
below with a dated note.

## Wallets

| Wallet | Identity fingerprint | Data dir / RPC |
|---|---|---|
| Old wallet 1 (spike, abandoned) | `0395bb37…a68416e` | `~/.waved`, port 10029 |
| Old wallet 2 (spike, abandoned) | `02a1d9c0…94cf6c` | `/tmp/.waved2`, port 10039 |
| Wallet 1 (operator-owned) | `0280f5ee…6291a8c` | `~/.yebente-signet/w1`, port 10049 |
| Wallet 2 (operator-owned) | `0228450e…b3bba8` | `~/.yebente-signet/w2`, port 10059 |

Full identity pubkeys come from `getinfo` (`identity_pubkey`).
Old spike passwords were generated in an agent session and never
handed over. Those wallets hold signet funds only and are kept
below for history completeness. The bridge serves the
operator-owned pair only.

## Between-wallet transactions

Bridge era starts at the first bridge invoice, 12:41:25 local.
Rows marked CLI predate the bridge and are registered for a
complete history.

| Time | Amount | Direction | Via | Payment hash |
|---|---|---|---|---|
| 12:28:56 | 7,000 sats | Old W2 → Old W1 | CLI (pre-bridge) | `c7e56379e3b18ba4d9ccc6980bce71cdf542fd9f202b4a80d05be7b8276a4c75` |
| 12:41:41 | 1,000 sats | Old W2 → Old W1 | Bridge | `d28291dfeaadfa54070b8edb3712846cad44a795968a574c883f459dc6b91a07` |
| 12:42:10 | 7,000 sats | Old W2 → Old W1 | Bridge | `4cf9b662642f3e9b1d6d5c3f6b4e9e6c3f01e4f54e82198df0308ff4dd065e26` |
| 12:43:24 | 1,000 sats | Old W2 → Old W1 | Bridge | `a68e4cdef2adcfce4b4eb7dd17ac2b2b9f8359ca58beacc1bd81e6892d3413ac` |

Every row is COMPLETE on both sides (SEND in wallet 2, RECV in
wallet 1), fee 0 sats, in-Ark settlement. Bridge-era total:
9,000 sats, wallet 2 to wallet 1. Memos: "yebente signet spike
w2 to w1" (CLI row), then "inside wallet proof" (1,000 row) and
"inside wallet proof fixed" (final 1,000 row). The middle 7,000
row memo is "bridge diag".

Matching method note: the first bridge send (1,000 sats,
12:41:41) initially reported as a failure by the bridge because
the parser mishandled `wavecli` phase lines. Both daemons
recorded it COMPLETE, and the SEND/RECV pair above is the
evidence. The parser bug was fixed the same hour.

## Unmatched entries (registered for completeness)

These sit in Old wallet 1's activity with no counterpart SEND in
Old wallet 2. No funds moved for any of them.

| Time | Amount | Status | Payment hash |
|---|---|---|---|
| 11:08:20 | 5,000 sats | FAILED | `e2654a03e716809a47a7df236af7fc73a87dd0dd6735253ba26741a3117c7e11` |
| 11:08:41 | 7,000 sats | PENDING | `4d76d7f7838aa84f04c09736eb41b3c94ef3e1ffee51a3e5c882c2c127622907` |
| 12:41:25 | 1,000 sats | PENDING | `87fbb4d53ef4ccb3b4f16b67c5c4272eb109cd4b7eef410d3b15bee7b2aa8047` |

The first two are the self-pay attempts from the CLI spike (the
self-pay deadlock finding in issue #2). The third is the first
bridge invoice, created by a verification script that stopped
before paying. A later invoice for the same memo was paid
instead (see register table).

## Deposits (boarding, not between wallets)

| Time | Wallet | Amount | Fee | Status |
|---|---|---|---|---|
| 10:56:21 | Old wallet 1 | 50,000 sats | 255 sats | COMPLETE |
| 11:21:11 | Old wallet 2 | 50,000 sats | 255 sats | COMPLETE |
| 13:07:21 | Wallet 1 (operator) | 50,000 sats | 221 sats | COMPLETE |
| 13:07:17 | Wallet 2 (operator) | 50,000 sats | 221 sats | COMPLETE |

Operator-wallet deposits joined round `01a28898…` at 13:15–13:16,
registration closing 13:20 local. Both confirmed at
49,779 sats each after a 221 sat fee (balance readback after the
round sealed). The fee is quoted at seal time and varies by round:
255 sats in the earlier spike runs, 221 sats here. Faucet transaction ids:
wallet 1 `0483cc9f27076ac8e7a1a5b1e10d5f8a4879bbdac2808ed925d70f88eb8c6090`,
wallet 2 `7da47524789be51328e9d5ffdb6f8015a42019af575ef3caff09e2283a223d35`.

## Operator pair between-wallet history

| Time | Amount | Direction | Via | Payment hash |
|---|---|---|---|---|
| 13:33:40 | 1,000 sats | W2 → W1 (operator) | Bridge | `fa047ed68c354882eea2bdeb035af4f78f15bddf88e883ef4eb7f76f8d0bb9f0` |
| 13:41:28 | 1,000 sats | W2 → W1 (operator) | Bridge QR | `189e1a2b94210756d481845e4d54fe9ea26e22be14f8271f39b02cc59f13f975` |

COMPLETE on both sides, fee 0 sats, in-Ark, memo "login logout
bridge proof". This payment doubled as the sign-in cycle proof:
wallet 1's daemon was stopped (wallet LOCKED), then signed in
again through the bridge unlock endpoint using its server-side
password file, and wallet 2's sign-in endpoint returned OK on
its ready wallet. The invoice was created on wallet 1 through
the bridge and paid from wallet 2 through the bridge, taking
the invoice string from the wallet 1 response into the wallet 2
send call. That is the same data path as copy on the Receive
panel and paste on the Send panel. Camera QR display and
scanning arrived with the next transaction below.

One unpaid invoice from the same session is registered for
completeness: created 13:33:30 on wallet 1 during a response
shape check, hash
`443b095da3a8b3480fa1d81f091f85035e1e7f2c5e53a2dad7c7997ea2f779af`,
still PENDING, no funds moved.

Balances after the payment: wallet 1 confirmed 50,779 sats,
wallet 2 confirmed 48,779 sats, nothing pending either way.

Second operator transaction (QR proof): COMPLETE on both sides,
fee 0 sats, in-Ark, memo "qr scan bridge proof". The sign-in
cycle ran again first (wallet 1 daemon stopped to LOCKED, bridge
unlock from its password file back to READY, wallet 2 unlock OK).
Wallet 1 created the invoice through the bridge. The bridge
rendered it as a QR code (POST /bridge/qr). That QR was rendered
to an image and decoded back to the exact invoice string with
jsQR, an independent decoder. The decoded string was submitted
as wallet 2's send through the bridge, which is the same value
BarcodeDetector delivers from a camera scan in the page, and it
completed. Camera capture in a real browser is shipped in the
page (Scan invoice QR button, paste fallback) but was not
exercised with a physical camera in this session.

Bug found during this proof: right after a daemon restart, recv
failed with "indexer client not initialized" and wavecli
returned that error as a JSON object with exit code 0, which the
bridge passed through as apparent success. The bridge now maps
daemon error objects to HTTP 502 with the daemon's message.

Balances after the QR payment: wallet 1 confirmed 51,779 sats,
wallet 2 confirmed 47,779 sats, nothing pending either way.
