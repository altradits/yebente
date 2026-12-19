# Transaction paths: every way coins move, and what each costs

One user must be able to receive and send on either rail, and
to reverse direction: coins that arrived on-chain must leave
off-chain, and coins that arrived off-chain must leave
on-chain. This note maps every path YeBente can help achieve
today, what each side pays, the technology each path needs,
and where YeBente earns. The rule for all of them: the user
sees the price before money moves, in sats.

## The map

| Path | Sender pays | Receiver gets | YeBente earns |
|---|---|---|---|
| Receive in wallet network (invoice) | Rail fee if the operator charges one (0 sats observed on Signet) | Full amount | 0 |
| Receive on-chain (boarding address) | Network mining fee to miners | Amount minus the operator boarding fee (221 sats on 50,000 observed, 0.44%) | 0 |
| Send in wallet network (pay invoice) | Rail fee plus the service fee accrual | Full invoice amount | 0.25% accrued |
| Send on-chain (cooperative exit to an address) | Mining fee (259 to 313 sats quoted on Signet) plus the service fee accrual | Full amount at the address | 0.25% accrued |
| Self-help exit (unilateral unroll) | A fee UTXO sized to the whole closure tree at the current fee rate (113,448 sats wallet 1, 72,168 sats wallet 2, 2026-12-19) | Recovered amount minus closure fees | Accrues in the app once the flow ships; the CLI drill earns 0 |

Reverse direction needs no new technology. Receiving on-chain
puts a VTXO in the wallet; sending it off-chain is the normal
invoice payment. Receiving off-chain and exiting on-chain is
the normal cooperative send. Each leg is priced on its own
confirmation, so a round trip shows both prices before either
leg runs.

## Path by path

Receive in wallet network. The wallet issues a BOLT-11
invoice and the payer settles it off-chain. No mining fee, no
boarding fee, and no receive fee from YeBente. The Receive
echo now says so on screen. Settlement is the fastest path
and the one the Ethiopia circular-economy use case runs on.
Technology today: `wavecli recv` through the bridge, QR
display and expiry decoding in the page.

Receive on-chain. The wallet issues a boarding address. The
sender pays the Bitcoin mining fee. When the round seals, the
operator deducts its boarding fee and the wallet receives the
remainder as a VTXO: 50,000 sats sent became 49,779 sats held
in both Signet wallets, with the 221 sat fee recorded in the
entry. The page warns about this before the address is shown
and Activity shows the exact fee after. Technology today:
boarding rounds are operator-scheduled, so receipt takes
minutes, not seconds. Nothing YeBente can do shortens that.

Send in wallet network. The user scans, photographs, or
pastes an invoice. A dry-run preview quotes the network fee
(0 sats on every Signet quote so far) and its validity window
(about five minutes, now shown in the confirmation). The
service fee accrues at the 0.25% pilot rate inside the 1%
cap. Technology today: complete, including expiry flags on
stale invoices and recent destinations.

Send on-chain, cooperative. The user enters an address and an
amount. The preview quotes the mining fee as a fixed cost per
transaction (313 sats at both 1,000 and 50,000 sats in early
quotes, 259 sats in later quotes as the fee rate moved), so
the total outflow is amount plus mining fee, shown before
confirming. The service fee accrues on the amount. The
operator broadcasts and the exit settles at the next round.
Technology today: complete. Watch-outs the page already
guards: live coverage must cover amount plus about 2,000
sats, and quotes expire in about five minutes.

Self-help exit (unilateral unroll). This is the insurance
path: the user closes their VTXO tree themselves, with no
operator, by broadcasting the commitment transaction. The
daemon prices it before anything moves. Fields that decide
everything: `recommended_total_funding_sat` (the fee UTXO to
prepare), `funding_shortfall_sat` (what is still missing),
`can_start`, and `infeasibility_reason`. Live readings on
2026-12-19 at 13 sat/vB (Gate #3 re-probe, read-only plans
only, register has the full rows): each Signet wallet holds
one live 1,000 sat VTXO. Wallet 1 plan: recommended 113,448
sats, shortfall 19,311 sats, `SWEEP_BELOW_DUST`. Wallet 2
plan: recommended 72,168 sats, shortfall 0, still
`SWEEP_BELOW_DUST`, both at `can_start: false`. Re-plans of
the spent 40,000 sat and 70,000 sat drill VTXOs quote lower
(35,833 and 53,206 sats) with `can_start: true`, but neither
VTXO is live or held, so no sweep can start from them. The
lesson stands: closure cost is fixed by tree size and fee
rate, not by balance, so small VTXOs can cost more to rescue
than they hold. Gate #3 stays open until a sweep lands on a
live VTXO.

## Technology the self-help path still needs

The daemon side exists today (`wavecli exit plan`, `exit`
with the exact acknowledgement string `I_KNOW_WHAT_I_AM_DOING`,
`exit status`, `exit summary`, and `wallet-sweep`). What is
missing is the product around it:

1. A bridge endpoint for read-only plans: given VTXO
   outpoints, return the plan JSON. No dispatch, no keys move.
2. A page flow: pick a VTXO, show the plan in sats (funding
   needed, shortfall, fee rate, can_start, infeasibility
   reason in plain words), and refuse to start when the plan
   says UNECONOMICAL or SWEEP_BELOW_DUST.
3. Funding guidance: show the funding address and the exact
   shortfall. Reuse the boarding receive flow for funding
   inputs where the daemon allows it.
4. An explicit acknowledgement step, typed by the user, never
   pre-filled, before any dispatch.
5. Status polling (`exit status`) until the sweep lands, with
   the register recording the drill like Gate #3 requires.
6. Revenue wiring at initiation: the service fee accrues on
   the recovered amount into the same bulk balance as every
   other send (docs/revenue.md). The CLI drill today earns
   nothing because it bypasses the app; that is the honest
   gap this flow closes.

Until items 1 to 5 ship, YeBente helps users achieve the four
cooperative paths in the page, and the self-help path only as
a documented CLI drill (docs/signet-quickstart.md, issue #3).
