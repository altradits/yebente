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
| 14:52:05 | 1,000 sats | New W2 → Old W1 | Bridge (send onward) | `ff6cacc5302379f02affc738c3eb7d2091af8b69fe3538c8843d2bff61ec1520` |
| 14:52:51 | 10,000 sats | New W1 → Old W1 boarding address | Bridge on-chain | `285c279ff1640a3653ab5d99284e4af73e78fe21516dbb11851e0ae8ac126edc` |
| 14:54:27 | 2,000 sats | W2 → W1 (operator) | Bridge | `c166de372e67ee9ba7205dc4e08610e9ffbe579648f579b079e309010034ae57` |
| 14:55:07 | 1,000 sats | W1 → W2 (operator) | Bridge | `3ef6cbd71f700c3efae039b63be42db2b67423b5a7ce66d37fb95c43a35f4c9a` |
| 14:57:25 | 30,000 sats | Old W1 → New W1 backing wallet | CLI on-chain (exit funding) | `6a7001aa3a8cc0021d674953bc6c2fcd4655b9a870861251d50505994ebecd20` |
| 15:03:02 | 40,000 sats | W2 → W1 (operator) | CLI (unroll drill VTXO) | `0924861762ef5a1d6602de679f8343a6359964c47eef8eec4a20c4c9775beff3` |
| 15:06:41 | 20,000 sats | Old W2 → W1 (operator) | CLI (unroll drill VTXO 20k) | `c8decbc19175a5a2c95cbee887fef648d1b9703d79bc50fb76679d6aa3063a96` |
| 15:08:03 | 13,745 sats | Old W2 → aa868555 backing address | CLI on-chain sweep-all (exit funding remainder) | `63469b03b5c806beec679ac6249ec292c50f8e1850799757f1898cdccf6408ed` |
| 15:34:20 | 70,000 sats | W1 → W2 (operator) | CLI (unroll drill VTXO 70k) | `7f415d86cc13e31e7b3151481f6fc8c0161a06b62e52e15e048e44fb71bdb2bb` |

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

v0.3 run (same afternoon): send onward COMPLETE both sides, fee
0, in-Ark (invoice created by Old wallet 1 via CLI, paid by
operator Wallet 2 through the bridge). The 14:54:27 and 14:55:07
rows are a both-directions send/receive check between the
operator wallets through the bridge, COMPLETE both sides, fee 0.

Cooperative exit (14:52:51 row): PENDING at register time. The
whole 49,779 sat VTXO queues for cooperative leave
(`pending_out` 49,779), 10,000 sats destined for Old wallet 1's
boarding address
`tb1pgrfcjk6ethnzw6285ydqz0dymk59dfzcyempm3eyaznv235pwwkq7rw534`,
change of 39,779 sats expected back as a new VTXO when the round
seals. Landing is confirmed by balance readback on both wallets
when it happens, not by this row alone.

Unilateral drill: plan run for the 1,000 sat VTXO
`e54e3eb3aa0cacd035806efae2748ee976d8a039427e0c91ae6ab57a0657a6ee:0`
returned `can_start: false`, shortfall 26,486 sats (fee quoted
13 sat/vB), infeasibility `SWEEP_BELOW_DUST` at that size. The
backing wallet funding address allocated is
`tb1p2tcxnwmgdva82q0zu2q08j59mq4tsz8dswqdjrzvsfj3egywzdcqs5jxv9`.
The 14:57:25 row is the funding exit from Old wallet 1 to that
address, PENDING at register time. After it confirms, the drill
picks a larger VTXO (the cooperative change VTXO), re-plans, and
starts the unroll. Gate status: initiated and funded in flight,
claim lands only after the 512-block CSV period. The written
drill is in docs/signet-quickstart.md, Exit drill section.

Drill VTXO (15:03:02 row): COMPLETE both sides, fee 0, in-Ark.
Operator wallet 2 paid wallet 1's invoice by CLI. The first send
attempt was refused with `CONFIRMATION_REQUIRED` (non-interactive
CLI needs `--yes` after the preview); re-run with `--yes`
completed. Wallet 1 materialized a 40,000 sat VTXO,
`aa868555a7ccfc6ad620576fd441296d892a13d1eabdc1a05bb3b6dedf5db63a:0`.
Balances after: wallet 1 confirmed 43,000 sats (plus the still
pending cooperative exit), wallet 2 confirmed 5,779 sats.

Exit plan on that VTXO: `can_start: false`, recommended and
shortfall 62,938 sats at 13 sat/vB, one fee UTXO required,
infeasibility `EXIT_INFEASIBILITY_REASON_UNECONOMICAL` until
funded. The funding address allocated for this outpoint is
`tb1phr3s2c50g0uvzc6gw67s4apgwd3vuany0353z5r6ncq5fy8xthesydzaza`
(allocations are per outpoint; this differs from the 1,000 sat
plan address above). Funded 50,000 sats from the RGBMap signet
faucet (50,000 sats per day per address), txid
`c389c9a1d6b3a70225cb8dc95e282171754ab428342fbd3568dc77f7cf6012c7`.
Re-plan after its 1 confirmation decides the next step: fund
the remaining shortfall, then start the unroll. Both earlier
cooperative exits (14:52:51 and 14:57:25 rows) were still
`request_created` PENDING at this readback.

Cooperative round sealed after that readback: both earlier
exits broadcast in one signet transaction,
`a5a14aa4d78ade1ba4afffefe223b7c9929deab47a29e22e82778e2c85d58ddf`.
Output 0 pays 30,000 sats to the 1,000 sat plan backing address
`tb1p2tcxnwmgdva82q0zu2q08j59mq4tsz8dswqdjrzvsfj3egywzdcqs5jxv9`;
output 1 pays 10,000 sats to Old wallet 1's boarding address
`tb1pgrfcjk6ethnzw6285ydqz0dymk59dfzcyempm3eyaznv235pwwkq7rw534`.
Both outputs were unconfirmed at the readback. Landing still
confirms by balance readback: the 30,000 becomes a usable fee
UTXO for the 1,000 sat plan (which stays sweep-below-dust), the
10,000 boards into Old wallet 1, and both senders expect change
VTXOs back (39,779 sats to New W1, 19,745 sats to Old W1) once
their pending exits settle.

20k drill VTXO (15:06:41 row): COMPLETE, fee 0, in-Ark. Old
wallet 2 paid wallet 1's invoice by CLI (`--yes` after preview);
Old W2 confirmed fell 33,745 to 13,745 sats. Wallet 1
materialized `9a583fce2fbc98d4e9424851fcfc4d54f141ebe4ce1a8d5cdeb6c07132549f90:0`
(20,000 sats). Its exit plan: shortfall and recommended 58,752
sats at 13 sat/vB, `UNECONOMICAL` until funded, funding address
`tb1pp50unlnghcyjsp2l3fax3juv6v87zgtp6eljsqghmm58dhjxmcuq9xgz44`.
Not pursued: one faucet payout (50,000) cannot cover it, and
the 40,000 sat VTXO plan carries the smaller excess over its
amount. Plan pattern at 13 sat/vB across wallet 1 VTXOs:
1,000 sats `e54e3eb3...:0` needs 26,486 (below dust), 1,000
`272c6aeb...:0` needs 35,599 (below dust), 2,000 `22a318aa...:0`
needs 31,218 (below dust), 20,000 `9a583fce...:0` needs 58,752,
40,000 `aa868555...:0` needs 62,938. Recommended funding tracks
each VTXO's recovery tree, not its amount alone.

Remainder funding for the 40,000 sat plan (15:08:03 row): on-chain
sends of 13,000 and 12,950 sats were refused at prepare time
because live VTXOs must cover the amount plus 2,000 sats, and
Old W2 held 13,745 live. `--sweep-all` dispatched instead: the
whole 13,745 sat VTXO `58128daa...:0` queues to the funding
address, fee 0, PENDING `request_created`. Total funding once
both UTXOs confirm: 63,745 sats (50,000 faucet + 13,745 sweep)
against 62,938 recommended, an 807 sat margin at 13 sat/vB. A
second faucet payout to the same address was refused (24 hour
per-address limit). If the quoted fee rate drifts the margin
away, the top-up source is Old W1's expected 19,745 change VTXO.
The unroll starts only on a fresh plan reporting `can_start`
true. Correction learned later the same day: the dispatch takes
no destination. The daemon rejects `--onchain-address` combined
with `--force-unroll-ack`, because a unilateral exit spends the
VTXO back to the wallet's own backing address for that plan
(`tb1phr3s...` above); funds move onward afterwards with
`wallet-sweep --destination <addr> --broadcast --yes`.

Landings (later readbacks, same day): cooperative tx
`a5a14aa4...` confirmed at block 335,730. New W1 confirmed
102,535 sats: change landed 39,535 (39,779 minus the 244 sat
exit fee on the entry). Old W1 confirmed 36,502 (change 19,502,
fee about 243), with the 10,000 boarding payment then showing
as `pending_in`. Old W2 sweep exit `63469b03...` COMPLETE,
landing 13,477 sats at `tb1phr3s...` (268 under the queued
13,745). Faucet UTXO `c389c9a1...` (50,000) confirmed in block
335,730. Funding for the `aa868555` plan was therefore
complete: 63,477 confirmed against 62,938 recommended, shortfall
0. The plan still reported `can_start: false`, reason
`UNECONOMICAL`, and the daemon log said it plainly: "Exit plan
entry infeasible without a funding shortfall ...
reason=uneconomical". Funding sufficiency is not economics: at
13 sat/vB the daemon compares the VTXO amount with its
recovery-tree fees, and 40,000 sats did not clear it.

`aa868555...:0` was then spent before any dispatch on it could
start: the 70,000 sat consolidation below used it as an input
(daemon log 15:34:23: VTXO actor terminated, final_state=Spent,
"OOR spend completed"). An acknowledged unroll dispatch sent
afterwards returned `EXIT_MODE_UNILATERAL` with an actor id but
`queued_outpoints: []`, and no job ever appeared (`exit status`
found:false, summary empty, across repeated polls). A dispatch
on a spent outpoint goes nowhere silently. Verify the VTXO is
still live immediately before dispatching. `--dry-run` would
not have caught this: it validates CLI inputs only and does
not dispatch.

70k drill VTXO (15:34:20 row): COMPLETE both sides, fee 0,
in-Ark, wallet 1 paid wallet 2 by CLI (`--yes`). Wallet 2
materialized `04de1e823c0f1ba33f85a6f82e4406ea3ac893bb93ffcdebb5e40c3990f25346:0`
(70,000 sats); wallet 2 confirmed 75,779, wallet 1 confirmed
32,535 after the payment. Its exit plan: recommended and
shortfall 95,106 sats at 13 sat/vB, `UNECONOMICAL` unfunded,
funding address
`tb1pkda3v6zxu64g2jwuzegzply5lvarvdtqyy08sa9z2kdj77l5e85sv37zku`.
Funding queued: faucet 50,000 sats, txid
`d03c6f06dabea36ce6705238edef467201f0b7b9629a4a65a7c138fedf64355b`;
Old W1 sweep-all exit `538b5b99...` (46,247 sats queued);
wallet 1 sweep-all exit `769c3723...` (32,535 queued). At the
first poll after the faucet confirmed, the plan counted 47,553
sats usable (the 50,000 UTXO minus its estimated spend fee at
13 sat/vB) with shortfall 47,553. Decisive read landed: at
shortfall 0 (3 usable fee UTXOs against 2 required; recommended
fee-UTXO amount 47,553 of the 95,106 total) the plan still
reported `can_start: false`, `UNECONOMICAL`. Two funded plans
now prove the rule at 13 sat/vB: funding sufficiency does not
make a VTXO economical. Recommended totals (62,938 on 40,000;
95,106 on 70,000) both exceed their VTXO amounts, so the daemon
is comparing amount against recovery-tree fees at the quoted
rate. An acknowledged dispatch on the funded 70,000 sat VTXO
was not attempted: the daemon's verdict is uneconomical, and
forcing it could spend the VTXO and its fee UTXOs for a
negative sweep. If the operator chooses to learn empirically
on Signet test funds, the command on wallet 2 is
`wavecli exit --outpoint 04de1e823c0f1ba33f85a6f82e4406ea3ac893bb93ffcdebb5e40c3990f25346:0 --force-unroll-ack I_KNOW_WHAT_I_AM_DOING`,
then `exit status --outpoint` the same outpoint. Open questions
for the Wavelength team: is `recommended_total_funding_sat`
the tree fees alone, and at what fee rate does a VTXO of this
size turn economical? Gate #3 stays open until a sweep
actually lands.

UI batch checks (2026-12-19, local EAT): the wallet page gained
the send fee preview and confirmation step, the sats/BTC balance
toggle, activity filter chips with CSV export, and the real
Ye₿ente logo in the header. One real payment ran through the new
confirmation flow:

| Time | Amount | Direction | Via | Payment hash |
|---|---|---|---|---|
| 05:41:44 | 1,000 sats | W2 → W1 (operator) | Bridge (preview, then confirm) | `78d06cb539fecde104f4175370944eae0813713552d2742fc514d0d82944cbc4` |

COMPLETE on both sides (RECV 05:41:34, SEND 05:41:44), fee 0 sats,
in-Ark, memo "ui-check". The daemon dry run quoted amount 1,000,
fee 0, total 1,000 before dispatch. Balances after: wallet 1
confirmed 1,000 sats, wallet 2 confirmed 74,779 sats, nothing
pending either way.

Unpaid invoices created during the same checks. No funds moved:

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 05:34:42 | Wallet 2 | dry-run probe | `88816350c0efd3ab9f1805804c019e9b3a1c0223dcfcb77c78ed263e1c6e71ae` |
| 05:39:32 | Wallet 1 | ui-check | `16ca33591c65d146ab4c66d76ccea64f305668d5885dfe375b938b44fd461a84` |
| 05:39:56 | Wallet 1 | ui-check | `e766b3d9de12dbbdda29d2a85823a58b7c408c64b4742c889fbbf8a8855499bc` |
| 05:42:55 | Wallet 1 | confirm-check | `a81e8872c1082bfc49a59c34c9777470fce3fe450217d4d0c13a583589bec374` |
| 05:43:26 | Wallet 1 | confirm-check | `a3381519b5cfe30d693fc53426158e18b49d6cdda5015a5c03a5b1a9e3680d2d` |
| 05:43:52 | Wallet 1 | confirm-check | `af4c81e06020557643147f89ac8897b952796144ba1fe2f78f96bacaa7ea8b5d` |
| 05:44:35 | Wallet 1 | uri-check | `43ffbedeb1e0887ad371eb6ad3cb88a20146edf3b0c48900dce5c20b038dba9e` |

All PENDING, none paid.

Batch 2 checks (2026-12-19, local EAT): Receive gained quick
amount chips and an invoice expiry line decoded from the invoice
words, and Send gained an address book stored on the device only.
No payment ran in this batch. Three unpaid invoices were created:

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 06:13:29 | Wallet 1 | expiry-probe | `e7a7996c03bbb12fa7606b65a22319a3aadff19a4dfbeac28cb6436c20598a26` |
| 06:14:05 | Wallet 2 | (none) | `e90cc03e684746bcc50790de78a416afeb06c5fe5e4c6196a2bf09e70c32407e` |
| 06:15:38 | Wallet 1 | (none) | `485bd047675fe311dc73148b1e435806a828c5fba0cc4af3953a6dd63681294d` |

All PENDING, none paid. Expiry decode evidence: on the first two
invoices the payment-hash field bytes equal the daemon payment
hash, the walk ends exactly where the 104 signature words begin,
the timestamp word equals the entry creation time, and the
lifetime field reads 3600 on both. The page shows timestamp plus
3600. Note the sender-side dry-run quote reports a shorter
expiry (about 300 seconds from the quote): that is quote
validity, not the invoice expiry a payer sees.

Batch 3 checks (2026-12-19, local EAT): Send gained a pasted
invoice readout (amount, memo, expiry decoded in the page),
quick amounts for on-chain sends, a Paste button, and a
remembered wallet choice. No payment ran. Two unpaid invoices
were created for the readout checks:

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 06:18:12 | Wallet 1 | decode-check | `12cd8eb93c73f8f483a2c1d03ed7930ba4947752ebefc4f323e1740ccb0181ec` |
| 06:18:15 | Wallet 2 | paste-check | `8d7b6e7de9e13dc932d1c1810d775c241da67ae94bc0efa4388c7793cdfefa9c` |

All PENDING, none paid. The readout matched an independent
decode of the same invoice strings (amount 7,000 and 5,000 sats,
memos, expiry 07:18).

Batch 4 checks (2026-12-19, local EAT): activity details gained
copy buttons for the full address, transaction, VTXO, and entry
references, and Receive gained an amount echo. No payment ran.
One unpaid invoice was created for the echo check:

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 06:20:27 | Wallet 1 | echo-check | `a1147c568e5520263f56831bd42ceab3b71966eea969bd5edfe23ae823675347` |

PENDING, none paid. Copy buttons returned the full daemon
values for the entry and transaction references.

Restoration checks (2026-12-19, local EAT): at Stanley's request
the pre-font feature branch (PR #32: logo, sats/BTC tap toggle,
send preview and confirmation, activity chips with export, URI
normalization and balance guard) was merged into the batch 4
branch and re-verified live. Tap toggle read 1,000 sats and
0.00001 BTC on wallet 1, 74,779 sats and 0.00074779 BTC on
wallet 2. One unpaid invoice was created for the preview check:

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 06:22:14 | Wallet 1 | restore-check | `3fb04b608ad44f623bb0593489e619bd463c9e3ddbd1921995edeffc47507340` |

PENDING, quoted only, none paid.

Consolidation checks (2026-12-19, local EAT): the font branch
(#33), batch 2 (#34), and batch 3 (#35) were merged into this
branch in turn and re-verified live on the combined page. Font
loaded from the server (200), unit choice survived reload in
both units, readout matched an independent decode, preview
confirmation still quoted, Max filled the confirmed balance,
address book saved, wallet choice survived reload. Two unpaid
invoices were created:

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 06:29:43 | Wallet 1 | consol-check | `28d343bf7e10459f193b22346566e696fd817e4db59bb87f8dd5e116e3ae5f37` |
| 06:29:49 | Wallet 1 | consol-decode | `92a164de84fc66cb45247e0438564a81eb804c72d68d76891558b4a77e5f7e7e` |

All PENDING, none paid.

Batch 6 checks (2026-12-19, local EAT): activity gained text
search over memo, amount, status, and references, Receive
expiry gained a live countdown, and keyboard focus gained a
visible outline. One unpaid invoice was created:

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 06:33:10 | Wallet 1 | countdown-check | `041c235fce9c0a38b7d0d97b8cfd15c3e146e702a6804c243fd15e48b48bf37a` |

PENDING, none paid. Search narrowed 20 rows to the single
memo match and to amount matches, with its own empty state.
Countdown read Expires 19 Dec, 07:33, in 1 h on creation.

Loop 2 checks (2026-12-19, local EAT): Send gained recent
destinations derived from activity history, the pasted-invoice
readout flags expired invoices, and the hidden-balance choice
is remembered. One unpaid invoice was created:

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 08:29:05 | Wallet 1 | loop2-check | `bda6bd35c95d46b2230cd2c3dfeb5442241bf102c713b7fcba52c42a9105b352` |

PENDING, none paid. Recent chips showed the three most recent
distinct on-chain destinations from wallet 1 history. The
expired flag was verified under a shifted page clock (the
readout read expired at +2 h and Expires 19 Dec, 09:29 live).

Loop 3 checks (2026-12-19, local EAT): the sats/BTC unit
choice now applies to every amount on screen. Activity rows
and their fee sublines, the Receive amount echo, the
pasted-invoice readout, and the send confirmation all follow
the tapped unit, and toggling while the confirmation is open
re-renders it live. An expired Receive invoice now dims its
QR code so it cannot be scanned by mistake. The confirmation
also flags a quoted fee above the 1% cap: an on-chain preview
of 1,000 sats from wallet 2 quoted a 313 sat fee, and the
panel read "Fee above the 1% cap shown in Fees." Two unpaid
invoices were created:

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 09:29:07 | Wallet 1 | loop3-check | `3aac0de18f77ef84eaf6a8adc902ac1719d56d6043e48be04c77a34678a190a9` |
| 09:29:09 | Wallet 1 | loop3-decode | `bf6164ff5f16d15f55935209fbfbec9b5c1e866d4fff4b350d3b546a915fedba` |

PENDING, none paid. The on-chain preview was a dry run only.
No funds moved.

Fee review checks (2026-12-19, local EAT): every fee the wallet
can charge was quoted live, dry runs only. Wallet-network sends
quoted 0 sats (7,000 sat invoice preview, rail IN_ARK).
On-chain sends quoted a fixed 313 sat mining fee at both 1,000
sats (31.3%) and 50,000 sats (0.63%), total outflow amount plus
313. Deposits record the boarding operator fee in fee_sat:
221 sats on 50,000 (0.44%) on both wallets. Three unpaid
invoices were created for the checks:

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 09:43:43 | Wallet 1 | fee-audit-check | `60fb3b46fae1e508dae420523caa3b924e45f8665c2c532dd39ac244943e3a82` |
| 09:44:53 | Wallet 1 | fee-loop-check | `5f05333570529b9d251c852ccfcacfcbdffc87425c622d6b4e252346da045890` |
| 09:45:12 | Wallet 1 | fee-loop-readout | `a82fa65cc17ea5adbbefff853878ce117cfcfd807de5400d7c756c7436d3b541` |

PENDING, none paid. Balances unmoved (wallet 2 confirmed
74,779 sats before and after). The page now scopes the 1% cap
to rail plus service, labels the confirmation fee Network fee
or Mining fee, and warns that mining fees are not capped.
Boarding receives show an operator fee note, and the last
hard-coded sats fee strings (activity details, send result)
follow the chosen unit. The fee map and the standing fee
review checklist are in docs/architecture.md.

Revenue loop checks (2026-12-19, local EAT): the service fee
mechanism from docs/revenue.md was proven live. Previews with
no service address configured collected nothing on either
rail. With a device-configured service address (a wallet 1
Signet test boarding address, set only on the test device),
a 1,000 sat preview read "Waived (7 sats)" and a 50,000 sat
preview read 375 sats on both rails. One deliberate on-chain
send then collected for real: 50,000 sats from wallet 2 to a
wallet 1 boarding address at 10:18:48 (exit entry
`66ea4379b9f86fa05f7691feb2d581266ed03b3843f30c46a22151e3e7861dd8`,
PENDING at readback), followed one second later by the 375
sat service fee to the service address (exit entry
`147517ab42a03735c363f6af2919069f02092f27576a744dd68ad0b5c5635821`,
PENDING). Both previews quoted a 313 sat mining fee; entry
fee_sat reads 0 while PENDING and fills at completion.
Wallet 2 readback: confirmed 1,000 sats, pending_out 73,779
sats (the two exits' selected VTXOs plus change reserved
until the round seals; about 22,778 sats of change is
expected back, for about 23,778 confirmed). Two unpaid
invoices were created for previews:

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 10:16:30 | Wallet 1 | revenue-readout | `26dbd7928300abbb3f0003e8ca3c217170bf35782310a9169bfa51598e2074a6` |
| 10:18:31 | Wallet 1 | revenue-invoice-preview | `3e062f8a3c748c48b74425c90e85445b92585034c3264b23b6c2df0b7f05f31b` |

Activity now pages past 20 rows with a Show more button
(verified live: 38 rows, reaching the 2026-12-18 deposit with
its 221 sat boarding fee). Revenue and break-even tracking
starts in docs/revenue-ledger.md.

Inclusion loop checks (2026-12-19, local EAT): amount inputs
now follow the sats/BTC unit (a BTC entry of 0.00007 created
a 7,000 sat invoice), a screenshot of that invoice decoded
through the new QR photo import into Send with the correct
readout, the first-run Start here card shows once and stays
dismissed, the text size toggle (100, 115, 130 percent)
persists across reload, reduced motion is respected, and a
Questions section answers cost, keys, shilling conversion,
testnet status, and help on the page. One unpaid invoice was
created:

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 10:24:54 | Wallet 1 | inclusion-qr-check | `1b469fe511990c8a1742a92ffc4b2a3640324d593af47e154410b8ba3251a8a4` |

PENDING, none paid. Post-earning features opened as issues:
#41 localization, #42 browser SDK wallet, #43 multi-wallet
bridge, #44 Lightning address and LNURL probe, #45
accumulated service-fee collection, #46 support operations.

Earn loop checks (2026-12-19, local EAT): every send accrues its
service fee on the device (a 100 sat send accrued the 1 sat
minimum; the balance reached 1,001 sats after the 1,000 sat send
below, then 1,002). Bulk collection at 1,000 sats accrued was
quoted live (1,002 sats with about 514 sats mining in the retry
preview) but refused twice at execution: live VTXOs cover 1,000
of 3,001 sat, then of 3,002 sat. The accrued balance was kept
both times. A 45 minute poll found spendable cover stuck at
1,000 sats on both wallets and wallet 2's 50,000 sat boarding
(deposit-tb1ptzfh7s4052en72karzxkzh4w8md72f7558wmdaa4y8089yn6l0msnjscgg)
still PENDING, so the collection proof waits on the Signet
operator sealing boardings. A wallet 1 retry poll found the
same 1,000 sat cover, timed out, and sent nothing. Quote
display and the honest failure path are proven; no collection
has succeeded yet.

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 10:55:18 | Wallet 1 | earn-invoice-preview | `ad1d2a7d61663272123283462e87681034accceef6934b3afd86811554ec3dc0` |
| 10:57:08 | Wallet 2 | earn-main-send exit, 1,000 sat, fee 259, COMPLETE | `d88d24488b0032ceacf976644999871fbd08a9f4f2034f295c59a63aac53a52f` |
| 11:46:44 | Wallet 2 | earn-retry-main-send exit, 100 sat, PENDING | `69007feccd9edb051fb9dc7997a4bc81a6847dd81b601b3cb1cdd3adba4166c4` |

LNURL send check (2026-12-19, local EAT): a bech32 LNURL served by a
local mock endpoint backed by a real wallet 1 invoice was pasted
into Send on wallet 2. The bridge resolved it to the invoice, the
page decoded amount, memo and expiry, and the confirmation preview
quoted 1,000 sats total with a 2 sat service fee. Preview only;
nothing was paid and the invoice expired unpaid.

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 13:23:42 | Wallet 1 | lnurl-proof (resolved via LNURL, unpaid) | `24556ce91b5c25cdcf67dae9403292fb5736ea29f207bb5e09c7caa11b3995e6` |

Failure loop checks (2026-12-19, local EAT): the page was driven
through payment, receive and QR failures. Garbage destinations,
wrong-network invoices, expired invoices, amounts over the
confirmed balance, bad-checksum invoices and addresses, unreachable
LNURL endpoints, zero and fractional receive amounts, and a
simulated missing camera detector all stop with plain wording and
no confirmation shown. QR photo imports of unified and on-chain
bitcoin URIs route correctly (address, amount and mode filled).
Three real invoices were minted for the live cases and none paid:

| Time | Wallet | Memo | Payment hash |
|---|---|---|---|
| 13:36:38 | Wallet 1 | fail-matrix (over-balance case, unpaid) | `9b56d224cb9ff675953b247dd52fe1f4f366a76f1e208f45728fdb41d40811ea` |
| 13:38:03 | Wallet 1 | fail-matrix-2 (checksum case source, unpaid) | `89df00aa0269e7898a874484da603350f3bfb0723b339f13215a518b8a491234` |
| 13:38:52 | Wallet 1 | fail-matrix-2 rerun (unpaid) | `0fc86187e1f7aa6f64f391809ce7f30827ec8d48d6a07206f623340df1b4b7e2` |

Gate #3 exit drill re-probe (2026-12-19, local EAT): read-only
plans only. No funds moved and no dispatch ran. The commands
used sit in the `exit plan`, `exit status` and `exit summary`
family, plus `balance`, `getinfo` and `activity`. Each help
text was read first: plan previews funding readiness, status
returns job state, summary lists in-progress exits. The bare
`exit` command, `send` and `wallet-sweep` never ran. Readback
at 14:00 local, block height 335,882. Fee rate quoted in
every plan: 13 sat/vB, unchanged since 2026-12-18.

Balances at readback: wallet 1 confirmed 1,000 sats,
`pending_in_sat` 1,375, `pending_out_sat` 0. Wallet 2
confirmed 1,000 sats, `pending_in_sat` 50,000,
`pending_out_sat` 71,886. Each wallet holds one live
confirmed VTXO of 1,000 sats. Wallet 1's is the materialized
output of the ui-check receive,
`df6621b83b0a1b4a058f9e15cc4873462768ffd4a28be20b903440eb563c2a79:0`.
Wallet 2's is `86e6c3c391027978f00dd061b457e2390292b9c3beb57054251189e31a175401:0`,
listed as a materialized output on the 70,000 sat receive.
`exit summary` lists zero in-progress exits on both wallets.

Live plan, wallet 1 (`df6621b8...:0`): `can_start: false`,
`infeasibility_reason:
EXIT_INFEASIBILITY_REASON_SWEEP_BELOW_DUST`,
`recommended_utxo_amount_sat` 56,724,
`recommended_total_funding_sat` 113,448,
`funding_shortfall_sat` 19,311, 2 fee UTXOs required, 3
usable, `required_confirmations` 1, funding address
`tb1p24ndcqy0xtnms5xrg3ujx0s6k23qnu4v8qmc23ntvj2dsrxwu3jq44kca4`.
`exit status` on this outpoint: `found: false`.

Live plan, wallet 2 (`86e6c3c3...:0`): `can_start: false`,
`infeasibility_reason:
EXIT_INFEASIBILITY_REASON_SWEEP_BELOW_DUST`,
`recommended_utxo_amount_sat` 72,168,
`recommended_total_funding_sat` 72,168,
`funding_shortfall_sat` 0, 1 fee UTXO required, 3 usable,
`required_confirmations` 1. No funding address was allocated
at zero shortfall. `exit status` on this outpoint:
`found: false`.

Historical re-plans (read-only, for the economics check
only). Wallet 1's spent 40,000 sat drill VTXO
`aa868555a7ccfc6ad620576fd441296d892a13d1eabdc1a05bb3b6dedf5db63a:0`
now plans at recommended 35,833 sats, shortfall 0,
`can_start: true`, reason
`EXIT_INFEASIBILITY_REASON_UNSPECIFIED`. On 2026-12-18 the
same outpoint recommended 62,938 sats and read
`UNECONOMICAL` at shortfall 0. Wallet 2's 70,000 sat drill
VTXO `04de1e823c0f1ba33f85a6f82e4406ea3ac893bb93ffcdebb5e40c3990f25346:0`
now plans at recommended 26,603 sats per fee UTXO, 53,206
sats total, shortfall 0, `can_start: true`. On 2026-12-18
it recommended 95,106 sats and read `UNECONOMICAL` at
shortfall 0. The daemon quotes smaller trees at the same
13 sat/vB. Neither plan can start a sweep: the 40,000 sat
VTXO was spent on 2026-12-18 (daemon log: actor terminated,
final_state Spent, used by the 70,000 sat consolidation),
and wallet 2's confirmed balance of 1,000 sats shows the
70,000 sat VTXO is no longer held as a confirmed VTXO.
`exit status` on both outpoints: `found: false`. A plan on
a spent outpoint must never be dispatched: the 2026-12-18
dispatch test returned an actor id and no job ever appeared.

Boarding re-check: wallet 2's long-pending 50,000 sat
boarding (`deposit-tb1ptzfh7s4052en72karzxkzh4w8md72f7558wmdaa4y8089yn6l0msnjscgg`,
funding txid
`b5a25d6698bc71fe5e6a42b0ef2b26a3cdf4cd4c932e930904d2e3989c40037a`,
confirmed at height 335,854) still reads
`ENTRY_STATUS_PENDING`, phase `boarding`, fee 0. It has
not sealed: 28 blocks after its funding confirmation the
balance still counts it as `pending_in_sat` 50,000. Wallet
1's two smaller boarding deposits (1,000 sats at height
335,861 and 375 sats at height 335,854, the lands of wallet
2's completed exits) also still read `boarding`.

Verdict: feasibility has not flipped for any live VTXO.
Exact shortfalls today: wallet 1 live VTXO shortfall
19,311 sats against 113,448 recommended, and wallet 2 live
VTXO shortfall 0 against 72,168 recommended, both still
`SWEEP_BELOW_DUST` at `can_start: false`. Funding wallet 2
fully did not help on 2026-12-18 and does not help now: the
1,000 sat sweep sits below the tree fees at 13 sat/vB. The
next drill step needs a live VTXO comfortably above its
tree fees at plan time. Verify the VTXO is still live
immediately before any dispatch. Gate #3 stays open until
a sweep lands.

Lightning address receive proof (2026-12-19, local EAT):
the bridge served `yeproof@127.0.0.1:8769` from a scratch
bridge on port 8769 (`YEBENTE_LNURL_USER=yeproof`). The
metadata and callback were fetched with no bridge token,
as a sender wallet would. Wallet 2 then paid the callback
invoice through the bridge send path.

| Time | Amount | Direction | Via | Payment hash |
|---|---|---|---|---|
| 15:18:58 | 1,000 sats | W2 → W1 (operator) | Bridge LNURL receive | `629e3a7c2ad339010cf7211c031a36c34ace7e0745bb0332a9355b15f82b2700` |

COMPLETE on both sides, fee 0 sats, in-Ark, memo "Lightning
address yeproof@127.0.0.1:8769" on the RECV and SEND records.
Balances confirmed before and after: wallet 1 from 1,000 to
2,000 sats, wallet 2 from 1,000 to 0 sats. The scratch
bridge was stopped after the proof. The live bridge on
port 8765 was not used for this proof.

Three-wallet bridge proof (2026-12-19, issue #43):
a scratch third signet wallet ran on RPC port 10069
(gateway 10071) beside the shared daemons on 10049 and
10059. A scratch bridge on port 8770 served all three
wallets. The shared bridge on port 8765 was not used.
`/bridge/status` listed wallet1, wallet2 and wallet3,
all `WALLET_STATE_READY` at height 335893. Labels were
"Lightning invoice", "On-chain address" and "Savings".
Confirmed balances before: wallet 1 held 2,000 sats,
wallet 2 held 0 sats, wallet 3 held 0 sats.

| Amount | Direction | Via | Payment hash |
|---|---|---|---|
| 1,000 sats | W1 → W3 | Bridge recv on W3, send from W1 | `93fac9fb...9784` |

The invoice was minted on wallet 3 with `recv --offchain`
(memo "three-wallet proof", invoice `lntbs10u1p4jvlnqpp5...spuy68qt`)
and paid from wallet 1 through the bridge send path.
The send completed in Ark with a fee of 0 sats.
Wallet 3 activity shows the matching receive as COMPLETE.
Balances after: wallet 1 held 1,000 sats, wallet 2 held
0 sats, wallet 3 held 1,000 sats. Wallet 2 did not move.
The scratch bridge and the third daemon were stopped
after the proof.

Faucet claims and consolidation to a fresh wallet (2026-12-19):
Stanley directed a clean start: consolidate both existing
wallets through wallet2 into one new wallet, delete the old
wallets only after every amount has moved, and do not spend
from the new wallet until the full target amount is received.
A fresh third wallet was created (datadir
`~/.yebente-signet/w3`, daemon RPC 10069, password file beside
the other wallet password files, 24 words saved to a protected
file by path only). Word capture needed `--timeout 0` with
`--print-mnemonic-json`: the default 30 second client deadline
fires before the create response returns, and the mnemonic
arrives as a 24 item JSON list. Three earlier attempts were
discarded empty before any funding touched them.

RGBMap faucet claims (50,000 sats per address per day):

| Wallet | Boarding address (short) | Faucet txid (short) | Sats |
|---|---|---|---|
| wallet1 | `tb1pwmhz...mj8jv0` | `e73d0673...3690a` | 50,000 |
| wallet2 | `tb1pq4nt...q7n4zk` | `6b1a5287...4fb3` | 50,000 |
| wallet3 | `tb1pctpj...7az2ma` | `06f5a077...16bd` | 50,000 |

Challenge faucet claim by Stanley in his browser:
10000 sats to wallet3 from bitcoinsignetfaucet.com
(Turnstile captcha; txid to verify on chain). The Cinexa
captcha faucet pays 50,000 sats per claim and also needs a
browser claim per address.

Consolidation of existing confirmed funds, in two legs
through wallet2, in Ark at 0 sats fee both times:

| Amount | Direction | Via | Result |
|---|---|---|---|
| 1,000 sats | W1 → W2 | invoice minted on W2, paid from W1 | COMPLETE, fee 0 |
| 1,000 sats | W2 → W3 | invoice minted on W3, paid from W2 | COMPLETE, fee 0 |

UTXO pool sweeps (wallet-sweep, 13 sat/vB quoted):

| Wallet | Inputs | Fee | Net | Destination | Txids (short) |
|---|---|---|---|---|---|
| wallet1 | 93,477 sats (3 UTXOs) | 2,938 sats | 90,539 sats | wallet2 boarding address | `80a3a492...9b2f0d70` |
| wallet2 | 126,053 sats (3 UTXOs) | 2,938 sats | 123,115 sats | wallet3 boarding address | `03b90c77...a86` |

Balances after the transfers: wallet1 confirmed 0,
pending in 51,375 sats (old deposits 1,000 and 375 plus the
50,000 faucet drip, all unsealed). Wallet2 confirmed 0,
pending in 100,000 sats (old 50,000 deposit plus today's
50,000 drip; the wallet1 sweep lands as a further boarding
deposit once it confirms), pending out 71,886 sats (the
pending exits). Wallet3 confirmed 1,000 sats, pending in
50,000 sats (today's drip; the wallet2 sweep and Stanley's
10,000 sat claim land as boarding deposits once confirmed).

Deletion gate: the old wallets are not deleted yet. Each
still holds unsealed boarding deposits that would be lost
with the datadir (wallet1 words were never exported, so the
datadir is the only copy). Deletion follows once every
pending deposit has sealed, forwarded wallet1 to wallet2 to
wallet3, and balances verify at zero. Wallet3 funds stay
untouched until the full target amount is received. Repeat
faucet claims to all three boarding addresses daily until
the target is met, then forward and delete in that order.

Later on 2026-12-19 both sweep transactions confirmed.
Wallet1's pending deposits then sealed (50,000 drip plus the
older 1,000 and 375 deposits, 51,375 in, confirmed 50,787
after boarding fees). Wallet2's deposits sealed as well.
Forwarding continued in the same order, in Ark at 0 sats fee
on both legs:

| Amount | Direction | Result |
|---|---|---|
| 50,787 sats | W1 → W2 | COMPLETE, fee 0 |
| 100,591 sats | W2 → W3 | COMPLETE, fee 0 |

Wallet2's confirmed 100,591 was its newly sealed deposits
plus the 50,787 received from wallet1. Wallet3 activity
shows the matching receives COMPLETE. Wallet3 balances then
read confirmed 151,395 sats (the 1,000 and 100,591 receives
plus its own sealed 50,000 drip at 49,804 net) and pending
in 143,115 sats (wallet2 sweep net 123,115, Stanley's
10,000 browser claim, and a further 10,000 deposit observed
beyond the reported claim, consistent with a second claim
from the same faucet). Wallet3 total held or incoming:
294,510 sats, untouched.

Wallet1 verified at confirmed 0 and pending in 0 after the
forwards, with its UTXO pool already swept to wallet2.
Its daemon was stopped and the datadir and password file
were deleted on 2026-12-19, per Stanley's sequence. Wallet1
history remains recorded in this register and the earlier
entries; its words were never exported, which is why
deletion waited for the zero verification.

Wallet2 is not deleted yet. After forwarding it holds
confirmed 0, pending in 170,539 sats (wallet1's swept pool
netting 90,539 as a boarding deposit into wallet2, plus
further unsealed deposits) and pending out 71,886 sats from
the old pending exits. When those seal, wallet2 forwards
the sealed amount to wallet3, verifies at zero, and is
then deleted the same way. Daily faucet claims continue
to wallet2 and wallet3 boarding addresses until both old
wallets are gone and wallet3 holds the full target.

Other faucet sources checked 2026-12-19 (all signet, all free):

| Source | Pays | Access | State today |
|---|---|---|---|
| RGBMap `faucet.rgbmap.org` | 50,000 per address per day | API, no captcha | Claimed to all three wallets |
| Cinexa `cinexa.net/signet-faucet` | 50,000 per claim, 1 per address per day | Browser captcha | Open: Stanley browser claim to wallet3 boarding address still available today |
| Bitcoin Signet Faucet `bitcoinsignetfaucet.com` | up to 10,000 per claim, several per day | Browser Turnstile | Stanley claimed to wallet3 (20,000 observed in deposits); further claims open today |
| Lightning Signet Faucet | 1,000 per claim by invoice | Proof of work API, no captcha | Backend down (`dispatcher_unavailable` on `/api/status`); retry in later rounds |
| signetfaucet.com / alt mirror | 1,000 to 10,000 per request (guide figure) | Web form | Origin down today (HTTP 522); retry in later rounds |
| mempool.space signet faucet page | not stated on the static page | Browser app | No public API route; browser-only candidate |

Wallet3 received from every working source today: the
RGBMap drip (sealed at 49,804 net inside its confirmed
balance), the wallet2 sweep (123,115 pending), and the
browser faucet claims (20,000 pending). Its pending_in
of 143,115 sats is exactly the sweep plus the 20,000 of
browser claims, so nothing claimed to wallet3 is missing
from its balance. Remaining today: the Cinexa 50,000
browser claim to the wallet3 address and further
10,000 sat browser claims, both Stanley's browser actions.
RGBMap repeats tomorrow per address.

Seals and the wallet2 forward (2026-12-19 evening): both
sweep transactions confirmed on Signet. Wallet3's pending
deposits then sealed in full: confirmed 293,922 sats,
pending 0 (294,510 held or incoming less 588 sats of
boarding fees). Wallet2's deposits partially sealed:
confirmed 119,755 sats with one 50,000 sat deposit still
pending. The confirmed amount was forwarded wallet2 to
wallet3 in Ark at 0 sats fee, COMPLETE. Wallet3 then read
confirmed 413,677 sats, pending 0, untouched: above the
300,000 sat target before the bridge wallet forwards land.

A Bitcoin Core signet wallet (`cinexa-bridge`, dedicated
datadir, SegWit addresses) was created as a bridge because
the Cinexa faucet validator rejects taproot boarding
addresses while accepting SegWit. RGBMap paid 50,000 sats
to each of two bridge addresses (the fifth network payout
of the day, reaching its per-network daily limit of five),
and Stanley claimed Cinexa 50,000 sats to each bridge
address in his browser. Those four UTXOs forward to
wallet3's boarding address once the Core node finishes
syncing and each UTXO holds a confirmation.

Wallet2 deletion gate updated: confirmed 0 after the
forward, pending in 50,000 sats (one unsealed deposit),
pending out 71,886 sats (the old pending exits). Forward
the sealed remainder, wait for the exits to settle, verify
all three balances at zero, then delete wallet2 the same
way wallet1 was deleted.
