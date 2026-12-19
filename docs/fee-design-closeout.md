# Fee design closeout: issue #7 reconciliation

Date: 2026-12-19. Scope: design only. No fee code changes here.

Issue #7 asked how a client-only wallet collects a service fee.
It listed four routes to research in order. It set exit criteria.
This note maps each question to the shipped decision. Pointers
are the doc or code symbol that decides it today.

Brand note: written brand is Ye₿ente. Machine identifiers stay
lowercase, for example `yebente-service-addr`. Prices are in
sats only in this note.

## Per-question reconciliation

| # | Question from issue #7 | Where it was decided | Current value |
|---|---|---|---|
| 1 | Total client cost caps at 1% per transaction? | `docs/architecture.md` client cost rule and fee map. `docs/revenue.md` pilot rate section. Code: `serviceFeeSat` cap term in `public/index.html`. | Yes. Rail plus service stays at or under 1% of the amount. Itemized in sats before sending. No hidden spread. |
| 2 | What does the 1% cap cover, and what sits outside it? | `docs/architecture.md` fee map (five costs). `docs/transaction-paths.md` map. Code: `renderConfirm` passes the preview fee as rail only on the invoice rail. On-chain it passes 0. | Cap covers rail fee plus service fee on wallet-network sends. Bitcoin mining fees sit outside the cap. Boarding fee is an operator deduction on on-chain receives. It is not service revenue. |
| 3 | Rail fee rate today? | `docs/architecture.md` fee map. `docs/revenue.md` exact math section. Fees panel in `public/index.html`. | Quoted at 0.25%. Observed on Signet previews: 0 sats. Code uses the quoted preview value as `railSat`, not a fixed constant. |
| 4 | Service fee: remainder up to 0.75%, or a set pilot rate? | Superseded. `docs/revenue.md` benchmarked pilot rate paragraph. `docs/revenue-ledger.md` 2026-12-19 benchmark row. Code: `SERVICE_BPS = 25` in `public/index.html`. | Pilot rate is 0.25% (`SERVICE_BPS` 25). It is not the remainder to 1%. With rail at 0.25% quoted, typical total is 0.50%. The 0.75% figure remains only as the old ceiling arithmetic: 1% minus a 0.25% rail fee. |
| 5 | If the rail fee moves, does the service fee adjust? | `docs/revenue.md` exact math and sample table. Code: `serviceFeeSat(amount, railSat)` returns `min(rate term, cap term)`. | Yes, downward to hold the cap. Cap term is `floor(amount / 100) - railSat`, floored at 0. Sample: 50,000 sats by invoice with rail 250 sats accrues 125 sats. The service fee does not rise to fill the cap if the rail fee falls. |
| 6 | Route 1: Wavelength mechanics add a wallet-side service component in the displayed amount? | `docs/revenue.md` competitor study and rejected list. `docs/architecture.md` states Ye₿ente is a pure client and Wavelength is the only external service. | Not adopted. No component inside the swap amount. A second in-Ark fee payment after invoice sends was rejected: it needs a hosted invoice service, and Lightning invoices expire in about an hour. Revisit only if revenue sharing ships. |
| 7 | Route 2: earn through an Altradits-operated layer (v0.5 ramp)? | `docs/revenue.md` rejected list. `VERSIONS.md` v0.5 section. Issue #8 owns the ramp. | Deferred to v0.5. Conversion spread would live in that layer. It is stage-gated. It is not the #7 collection mechanism. |
| 8 | Route 3: developer revenue sharing from Lightning Labs? | `docs/revenue.md` competitor study and rejected list. `README.md` Fees section. `docs/revenue-ledger.md` future lines note. | Unavailable today. Requested, not shipped. The current model does not need it. A future row in the ledger gets its own line if it ships. |
| 9 | Route 4: separate-fee design, weighed for friction on a beginner wallet? | `docs/revenue.md` chosen mechanism section. Code: accrual key `yebente-svc-accrued`, bulk collection in `public/index.html`. | Chosen. Every send accrues its fee on the device first. Collection is one bulk on-chain payment at the threshold. Friction reason: one mining fee per tiny fee would cost more than most small fees. The Signet quote was 313 sats. Sub-dust fees cannot move on-chain at all. |
| 10 | Waive threshold: are small sends free? | Decided after the issue comment. `docs/revenue.md` opening and collection rules. `docs/revenue-ledger.md` 2026-12-19 policy row. Code: 1 sat minimum inside the cap in `serviceFeeSat`. | No waiver. Waive threshold abolished by Stanley policy on 2026-12-19. Every send accrues. Rate term rounds up to a 1 sat minimum before the cap term applies. If the rail fee consumes the whole cap, the cap term floors the result at 0 sats. |
| 11 | Collection threshold: when does accrued money actually collect? | `docs/revenue.md` collection rules. Code: `SERVICE_COLLECT_AT_PRESETS`, `SERVICE_COLLECT_AT_DEFAULT`, `serviceCollectAt`, device key `yebente-collect-at`. | Device choice of 500, 1,000, or 5,000 sats. Default 1,000 sats. Any other stored value falls back to 1,000 sats. This collect-at threshold replaced the old waive-threshold question. |
| 12 | Service address: where does bulk collection go? | `docs/revenue.md` collection rules and resources list. `docs/revenue-ledger.md` policy row. Code: `DEFAULT_SERVICE_ADDR`, `serviceAddress`, device override `yebente-service-addr`. | Mainnet address provided by Stanley on 2026-12-19. It ships as the code default. A device override exists for Signet tests. There is no device off switch. On a testnet wallet the mainnet default cannot collect, so accrual is held and the confirmation says so. |
| 13 | Do receives earn a service fee? | `docs/revenue.md` rejected list (skimming receives). `docs/transaction-paths.md` map: Ye₿ente earns 0 on both receive paths. | No. Receives earn 0 sats. Ye₿ente does not route or intermediate receives. The operator keeps the boarding fee on on-chain receives. See row 15 for receive math. |
| 14 | Exact sats math on sample sends? | `docs/revenue.md` sample sends table. Code: `serviceFeeSat`. | 100 sats, no rail fee: service 1 sat. 7,000 sats by invoice, no rail fee: 17 sats. 1,000 sats on-chain: 2 sats, mining fee outside the cap. 50,000 sats, no rail fee: 125 sats, on either rail. Formula: `serviceSat = min(max(1, floor(amount * 25 / 10000)), max(0, floor(amount / 100) - railSat))`. |
| 15 | Exact sats math on sample receives? | `docs/transaction-paths.md` map and receive sections. Not in the `docs/revenue.md` sends table. | Invoice receive of 50,000 sats: receiver gets 50,000 sats, service fee 0 sats, rail fee 0 sats observed on Signet. On-chain receive of 50,000 sats: wallet holds 49,779 sats as a VTXO. Operator boarding fee 221 sats. Service fee 0 sats. |
| 16 | Failure wording when collection fails after a successful send? | `docs/revenue.md` collection rules. Code: send result handling in `public/index.html`, guarded by test. | Exact wording: "Service fees were not collected yet: \<reason\>". The accrued balance stays on the device and retries on the next send. The main payment is never rolled back. Activity shows what actually happened. |
| 17 | Itemized before sending, with no second charge after the fact? | `docs/architecture.md` client cost rule. Code: `renderConfirm`, confirmation field `cfService`, Fees panel rows in `public/index.html`. | Yes for sends. Confirmation shows amount, network or mining fee, service fee, and bulk collection effect before confirming. Collection mining fee is quoted before confirming when the daemon quotes it. |
| 18 | Does the unilateral self-help exit earn the same way? | `docs/revenue.md` collection rules last bullet. `docs/transaction-paths.md` revenue wiring item. | Design decided, implementation pending. Fee accrues on the recovered amount at initiation and joins the bulk balance. The CLI drill earns 0 because it bypasses the app. The page flow to wire this does not ship yet. Items 1 to 5 in `docs/transaction-paths.md` still need building. |
| 19 | "No code until the pilot stage": was that kept? | Superseded by live proof. `docs/revenue.md` Signet proof note. `docs/revenue-ledger.md` first rows. Issue #7 comment on PR #40. | Code shipped for Signet proof and page accrual. Mainnet charging still waits for the pilot gate in row 20. The original no-code line no longer describes the shipped state. |
| 20 | When does mainnet charging turn on? | `docs/revenue.md` resources list item 3. `docs/transaction-paths.md` Gate #3 paragraphs. `VERSIONS.md` v0.4 section. | Not yet. Gate #3 needs a unilateral sweep landing on a live VTXO. The v0.4 private pilot scope must also pass. No mainnet charging until those land. |
| 21 | Break-even tracking? | `docs/revenue-ledger.md` break-even rule and rows. | Cumulative service revenue must cover cumulative direct costs. Collection mining fees are paid by the sending user, shown before confirming, and recorded next to each collection. They are not Ye₿ente revenue and not Ye₿ente costs. |

## Proof status, stated plainly

The old Signet proof collected 375 sats. That was 0.75% of a
50,000 sat on-chain send. It went to a device-configured test
service address. At the current pilot rate the same send
accrues 125 sats.

The ledger records a later gap. Two earn-loop bulk collections
of 1,001 and 1,002 sats were refused at execution. Live VTXOs
covered only 1,000 sats on both Signet wallets. The accrued
balances stayed on the devices. Zero sats collected in those
attempts. Collection proof at the current rate and threshold
is still pending Signet boarding seals. See the last row of
`docs/revenue-ledger.md`.

## Stale lines this reconciliation found

Two shipped texts lag the decisions in the table. The decisions
are clear from later docs and code. The texts should be fixed
in a follow-up editorial pass.

1. `docs/revenue.md` revenue review loop step 4 says to verify
   that an unconfigured build collects nothing on either rail.
   That was true in the PR #40 comment era. It is not true now.
   The code default always gives accrual a mainnet address.
   On testnet the accrual is held, not dropped. That review
   step needs rewriting to match rows 10 to 12.
2. `VERSIONS.md` v0.4 section still describes the service fee
   as "up to 0.75%". Read alone, that sounds like the old
   remainder model. The shipped pilot rate is 0.25% inside the
   1% cap (`SERVICE_BPS` 25). The v0.4 text should say pilot
   rate first and cap ceiling second, as `README.md` and
   `docs/architecture.md` already do.

A third wording tension is worth one clarifying sentence. The
`docs/revenue.md` competitor section says the build is sized
so it can be switched off and replaced later. The collection
rules say there is no off switch. The first means at code
level. The second means no device toggle for the user. Both
can be true. One sentence should say so.

## Genuinely undecided: decisions Stanley still owns

No design question in rows 1 to 18 is open on paperwork alone.
The items below are launch, proof, and timing decisions. They
are why the verdict is not close yet.

1. Pilot gate go or no-go. Stanley owns the call to start
   mainnet charging at v0.4. Inputs: Gate #3 sweep lands on a
   live VTXO, and the v0.4 private pilot scope passes. Until
   he says go, shipped builds stay inert for mainnet charging.
   Decision needed: go, or stay at Signet.
2. Proof at the current rate. One bulk collection at the
   0.25% pilot rate, at or above the 1,000 sat default
   threshold, recorded in `docs/revenue-ledger.md` with its
   collection mining fee. The 375 sat proof used the old rate
   and a test address. The 1,001 and 1,002 sat attempts
   collected zero. Evidence needed: a collected row, not a
   policy choice.
3. Editorial fixes for the stale lines above. The policy
   decisions are already made (no waiver, shipped default
   address, 0.25% pilot rate). Stanley or a reviewer queues
   the text fixes, or accepts this note as the correction
   pointer. Decision needed: fix now, or accept the pointer.
4. Pilot rate review after real data. 0.25% is the pilot
   rate. Whether it stays, or moves toward the 0.75% ceiling,
   is a later call for Stanley with ledger data in hand. The
   revenue review loop in `docs/revenue.md` is the vehicle.
   This does not block the design. It blocks calling the
   rate final.
5. Self-help exit accrual wiring. The design is decided in
   row 18. Building page flow items 1 to 5 in
   `docs/transaction-paths.md` is follow-on work owned with
   issue #3 and Gate #3. It is not a fee design choice.

## Verdict

Verdict: keep-open for issue #7.

Reason: every design question is answered in shipped docs and
code, but the issue sits in the v0.4 pilot milestone and its
tracker comment still lists the pilot gate as open by design.
Gate #3 is open. Bulk collection at the current rate is not
yet proven collected. Two fee texts lag the shipped decisions.

Flip to recommend-close when all three hold: Stanley gives
the pilot gate call in undecided item 1, a collected bulk row
at the pilot rate lands in `docs/revenue-ledger.md`, and the
stale lines in items 1 and 2 above are fixed or formally
accepted as superseded by this note. Closing #7 at that point
would not by itself start mainnet charging. The gate call
does that separately.

If Stanley prefers to close #7 as design-only and re-home
the pilot gate to issue #3 and the v0.4 milestone, that is
his call to record on the issue. This note recommends he
does not need to: keep-open costs nothing while the gate
and the proof are pending.
