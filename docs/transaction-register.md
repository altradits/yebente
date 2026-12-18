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
| 13:07:21 | Wallet 1 (operator) | 50,000 sats | pending seal | PENDING |
| 13:07:17 | Wallet 2 (operator) | 50,000 sats | pending seal | PENDING |

Operator-wallet deposits joined round `01a28898…` at 13:15–13:16,
registration closing 13:20 local. Confirmed landing is expected at
49,745 sats each after the 255 sat fee. Faucet transaction ids:
wallet 1 `0483cc9f27076ac8e7a1a5b1e10d5f8a4879bbdac2808ed925d70f88eb8c6090`,
wallet 2 `7da47524789be51328e9d5ffdb6f8015a42019af575ef3caff09e2283a223d35`.

## Operator pair between-wallet history

None yet. Wallet 1 and Wallet 2 (operator-owned) have no
transactions between them as of this register. Their first
transaction will be appended here with time, amount, fee,
settlement, memo, and payment hash when it happens through the
page or the CLI.
