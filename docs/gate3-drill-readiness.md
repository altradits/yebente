# Gate #3 drill readiness (docs only, read-only)

This note says exactly what must be true before the Gate #3
unilateral exit drill may start. Gate #3 is the v0.3 gate: a
unilateral sweep must actually land on chain before any
mainnet pilot. The register verdict stands until that lands:
Gate #3 stays open until a sweep lands on a live VTXO
(docs/transaction-register.md, Gate #3 re-probe section,
merged in PR #58).

This note moves no funds. It ran no dispatch. The probe
behind the fresh numbers below used read-only commands
only: `getinfo`, `balance`, `activity`, `exit plan`,
`exit status`, and `exit summary`. The bare `exit`
dispatch, `send`, and `wallet-sweep` never ran. Plans
only. No sweep ran.

Sources: the register Gate #3 section and its 2026-12-18
drill rows, the Exit drill section of
docs/signet-quickstart.md, the help-verified command
surface below, and a fresh read-only probe on
2026-12-19 at 14:56 local EAT, block height 335,887.
Written brand is Ye₿ente. Machine identifiers stay
lowercase. All amounts are sats.

## Verdict today: not ready. Keep Gate #3 open.

Neither live VTXO may start a drill today. Both live
plans read `can_start: false` with infeasibility reason
`SWEEP_BELOW_DUST` at a quoted fee rate of 13 sat/vB.
Funding alone does not fix this. Wallet 2's live plan
already reads shortfall 0 and still fails. The next
drill needs a live VTXO comfortably above its tree cost
at plan time. This note does not authorize a dispatch.
A dispatch needs its own explicit go-ahead after every
precondition below passes seconds before it runs.

## Verified command surface (wavecli --help, v0.2.1)

Each command below was verified from its help text on
the operator machine before any probe ran. Help text
was read first, per the register method.

| Command | Help-verified meaning |
|---|---|
| `wavecli exit plan --outpoint TXID:VOUT` | Previews backing-wallet funding readiness: required fee inputs, recommended amounts, aggregate shortfall. Repeatable per outpoint. |
| `wavecli exit status --outpoint TXID:VOUT` | Returns job state: phase, recovery-tree progress, CSV countdown, best-case blocks, fee breakdown, sweep txid, errors. Stays queryable after completion. |
| `wavecli exit summary` | Lists in-progress unilateral exits and totals. Completed and failed exits are omitted, so an empty summary alone never proves success. |
| `wavecli exit --outpoint TXID:VOUT` | Queues cooperative leave by default. Unilateral unroll starts only with the exact acknowledgement `--force-unroll-ack I_KNOW_WHAT_I_AM_DOING`. |
| `wavecli balance` | Confirmed, pending in, and pending out sats in one read. |
| `wavecli activity` and `activity inspect` | Merged sends, receives, deposits, and exits. Inspect shows correlated VTXO and ledger detail for one entry. |
| `wavecli getinfo` | Version, network, wallet state, block height, identity pubkey. |
| `wavecli wallet-sweep` | Preview by default. Publishes only with `--broadcast` and `--yes`. Moves a landed sweep onward from the backing wallet. |

Two help facts shape the drill. First, `exit plan`
allocates a funding address only for outpoints with a
shortfall. Fresh probe below shows one quirk against
that sentence, recorded honestly. Do not use the
presence or absence of a funding address as a readiness
signal. Use `can_start`, shortfall, and reason. Second,
`exit --dry-run` validates CLI inputs only. It does not
dispatch and does not test the economics verdict.

Per-wallet invocation form used in the probe (Signet):

```sh
wavecli --network=signet --datadir=~/.yebente-signet/w1 --rpcserver=127.0.0.1:10049 getinfo
wavecli --network=signet --datadir=~/.yebente-signet/w2 --rpcserver=127.0.0.1:10059 getinfo
```

Wallet 1 runs RPC port 10049 in `~/.yebente-signet/w1`.
Wallet 2 runs RPC port 10059 in `~/.yebente-signet/w2`.
A missing `tls.cert` error means the daemon is down or
the datadir does not match the RPC port. Stop there.

## Live numbers: fresh probe vs the #58 re-probe

Register re-probe (#58): 2026-12-19 at 14:00, block
335,882. Fresh probe (this note): 2026-12-19 at 14:56,
block 335,887. Fee rate quoted in every plan on both
days: 13 sat/vB. Balances are identical on both reads.

Balances at fresh readback: wallet 1 confirmed 1,000
sats, pending in 1,375 sats, pending out 0 sats. Wallet
2 confirmed 1,000 sats, pending in 50,000 sats, pending
out 71,886 sats. Each wallet holds one live confirmed
VTXO of 1,000 sats. `exit summary` lists zero
in-progress exits on both wallets. Both wallets report
`WALLET_STATE_READY` and `server_connected: true`.
Server info on both: `boarding_exit_delay` 512,
`vtxo_exit_delay` 144, dust limit 1,000 sats.

| Plan | #58 at 14:00, block 335,882 | Fresh at 14:56, block 335,887 | Change |
|---|---|---|---|
| Wallet 1 live, 1,000 sats, `df6621b8...:0` | recommended per UTXO 56,724, total 113,448, shortfall 19,311, 2 required and 3 usable fee UTXOs, `can_start: false`, `SWEEP_BELOW_DUST` | Identical numbers. Funding address `tb1p24nd...kca4` allocated. | None. |
| Wallet 2 live, 1,000 sats, `86e6c3c3...:0` | recommended 72,168, shortfall 0, 1 required and 3 usable, `can_start: false`, `SWEEP_BELOW_DUST`. No funding address allocated at zero shortfall. | Identical numbers and verdict. A funding address `tb1paq2e...486gl` is now allocated despite shortfall 0. | Address allocation only. Verdict unchanged. Do not treat the address as a readiness signal. |
| Wallet 1 spent 40,000 sat drill VTXO, `aa868555...:0` | recommended 35,833, shortfall 0, `can_start: true`, reason unspecified | Identical. Status `found: false`. | None. Still spent. Never dispatch. |
| Wallet 2 spent 70,000 sat drill VTXO, `04de1e82...:0` | recommended 26,603 per UTXO, 53,206 total, shortfall 0, `can_start: true` | Identical. Status `found: false`. | None. Still not held. Never dispatch. |

Full live outpoints: wallet 1
`df6621b83b0a1b4a058f9e15cc4873462768ffd4a28be20b903440eb563c2a79:0`,
wallet 2
`86e6c3c391027978f00dd061b457e2390292b9c3beb57054251189e31a175401:0`.
Full spent drill outpoints: `aa868555a7ccfc6ad620576fd441296d892a13d1eabdc1a05bb3b6dedf5db63a:0`
and `04de1e823c0f1ba33f85a6f82e4406ea3ac893bb93ffcdebb5e40c3990f25346:0`.
`exit status` on all four outpoints reads `found: false`
on both probes. Every number above comes from the
register or the fresh probe. Nothing is estimated.

The one fresh change is the wallet 2 funding address.
At shortfall 0 the #58 readback recorded no allocated
address. The fresh readback records an allocated
address with the same shortfall, the same recommended
72,168 sats, and the same `SWEEP_BELOW_DUST` verdict.
Recorded as observed. No explanation is invented here.
Either way the verdict is the same: do not start.

## Historical quotes: why funding to zero is not enough

2026-12-18 plan pattern at 13 sat/vB (register):
1,000 sats needs 26,486 shortfall (below dust), another
1,000 needs 35,599 (below dust), 2,000 needs 31,218
(below dust), 20,000 needs 58,752 recommended, 40,000
needs 62,938 recommended. Recommended funding tracks
each VTXO recovery tree, not its amount alone.

Two funded proofs from 2026-12-18. The 40,000 sat plan
reached 63,477 sats confirmed against 62,938
recommended, shortfall 0, and still read
`can_start: false` with reason
`EXIT_INFEASIBILITY_REASON_UNECONOMICAL`. The 70,000
sat plan reached shortfall 0 (3 usable fee UTXOs
against 2 required, recommended 47,553 per UTXO of
95,106 total) and still read `UNECONOMICAL`. The
daemon log said it plainly: exit plan entry infeasible
without a funding shortfall, reason uneconomical. On
both plans the recommended total exceeded the VTXO
amount (62,938 on 40,000 sats, 95,106 on 70,000 sats).
Funding sufficiency is not economics.

Same outpoints on 2026-12-19 quote far lower at the
same 13 sat/vB: 35,833 and 53,206 total recommended,
both `can_start: true`. Neither plan can start a
sweep. The 40,000 sat VTXO was spent on 2026-12-18 by
the 70,000 sat consolidation. Wallet 2 confirmed
balance of 1,000 sats shows the 70,000 sat VTXO is no
longer held. Lesson, twice proven: `can_start: true`
on a spent outpoint must never be dispatched. A
dispatch on a spent outpoint returned an actor id and
no job ever appeared. A plan proves nothing about
liveness. Liveness is proven separately, seconds
before any dispatch.

Margin warning from 2026-12-18: total funding queued
for the 40,000 sat plan was 63,745 sats against 62,938
recommended, an 807 sat margin (about 1 percent). The
register already warns that a fee-rate drift can take
such a margin away. Comfortably above therefore means
the VTXO amount clears the recommended tree cost with
room to survive a re-quote, decided by the fresh plan
verdict, never by shortfall alone and never by a stale
plan from an earlier hour.

## Fee-rate ceiling: the operational rule

There is no fixed sats ceiling to hard-code. Quotes
move even at the same fee rate: the 40,000 sat outpoint
recommended 62,938 sats on 2026-12-18 and 35,833 sats
on 2026-12-19, both at 13 sat/vB. The ceiling is the
plan verdict at plan time:

- The quoted `fee_rate_sat_per_vbyte` is recorded.
- The VTXO amount is comfortably above
  `recommended_total_funding_sat` for that outpoint.
- `can_start` is `true`.
- `infeasibility_reason` is
  `EXIT_INFEASIBILITY_REASON_UNSPECIFIED`.
- `funding_shortfall_sat` is 0 after funding confirms.
- Usable fee UTXOs meet or exceed required fee UTXOs,
  and the UTXOs count only after
  `required_confirmations` (1 in every plan read).

At 13 sat/vB today, no live VTXO meets this rule. The
live 1,000 sat VTXOs need 72,168 and 113,448 sats of
tree funding: 72 times and 113 times the amount held.
If the fee rate falls, re-plan decides. Do not carry a
verdict across fee-rate moves, across hours, or across
a funding top-up. Re-plan, then re-check liveness,
seconds before dispatch.

Open economics question still stands (register): is
`recommended_total_funding_sat` the tree fees alone?
Gate #3 drill evidence answers it only with a landed
sweep and its fee breakdown from `exit status`.

## Preconditions to START the drill (all must pass)

1. Wallet ready. `getinfo` shows `WALLET_STATE_READY`
   and `server_connected: true` on the owning wallet,
   in the correct datadir and RPC port.
2. Candidate VTXO identified from the daemon own
   records. `activity inspect` on the received entry
   shows the materialized output (ours, ledger source
   in the quickstart wording). Note the full outpoint.
3. VTXO live and still held. Fresh `balance` confirmed
   still includes the candidate amount seconds before
   dispatch. No intervening spend, consolidation, or
   exit queued on it. The 2026-12-18 consolidation
   spent a funded drill VTXO before dispatch. That
   failure mode is the reason this check exists.
4. Fresh plan passes in full. `exit plan --outpoint`
   seconds before dispatch reads: `can_start: true`,
   `infeasibility_reason` unspecified, shortfall 0,
   usable fee UTXOs at or above required, confirmations
   met, fee rate recorded, VTXO amount comfortably
   above recommended total.
5. No job already running. `exit status --outpoint`
   reads `found: false` and `exit summary` shows no
   in-progress exit on the candidate. A found job
   means poll it. Never dispatch twice.
6. Fresh activity readback seconds before. `activity`
   shows no new spend or exit on the candidate since
   the plan. Plan, balance, and activity agree at
   dispatch time, not at setup time.
7. Funding inputs confirmed, if funding was needed.
   Fee UTXOs sit at the plan funding address with at
   least `required_confirmations`. Re-plan after they
   confirm is the round that counts.
8. Daemon stays up for the whole drill. Polling needs
   the daemon. A restart does not cancel a started
   job (quickstart), but a down daemon stops evidence.
9. Explicit go-ahead for this dispatch. This note is
   readiness evidence only. It authorizes nothing.

If any precondition fails, the drill does not start.
See abort conditions below.

## Step sequence for the drill day

Run these steps in order. Steps 1 to 3, 5, 6, and 8
are read-backs and records. Dispatch is step 4 and
funds move only there, only under precondition 9.
The onward sweep in step 7 needs its own approval.

1. Plan. `wavecli exit plan --outpoint TXID:VOUT`.
   Record fee rate, recommended per UTXO and total,
   shortfall, required and usable fee UTXO counts,
   confirmations, funding address if allocated, and
   reason. Repeatable for several outpoints. One
   candidate at a time is cleaner evidence.
2. Fund fee UTXOs if needed. If shortfall is above 0,
   send at least the shortfall to the allocated
   funding address (quickstart: a cooperative on-chain
   send from another wallet works). Known Signet
   limits from the register: faucet pays 50,000 sats
   per address per day, so one payout cannot cover a
   large shortfall, and a second payout to the same
   address is refused for 24 hours. On-chain sends
   need live VTXO cover of amount plus 2,000 sats in
   this build, or `--sweep-all` to drain. Wait for
   `required_confirmations`, then re-plan. Repeat
   until shortfall is 0 and the verdict is `can_start:
   true` with reason unspecified. Shortfall 0 with
   `SWEEP_BELOW_DUST` or `UNECONOMICAL` is still a
   stop (see abort conditions).
3. Seconds-before readback. Fresh `getinfo`, fresh
   `balance`, fresh `activity`, fresh `exit plan`,
   and fresh `exit status` on the candidate, in that
   order, immediately before dispatch. All five must
   agree with the preconditions above. Save the plan
   JSON numbers with date, time, and block height.
4. Dispatch (only with explicit go-ahead). The exact
   form is `wavecli exit --outpoint TXID:VOUT
   --force-unroll-ack I_KNOW_WHAT_I_AM_DOING`. There
   is no destination flag for unroll. Combining
   `--onchain-address` with the acknowledgement is
   rejected, because a unilateral exit spends the
   VTXO to the wallet backing address for that plan.
   Funds move onward only after landing (step 7).
   Record the dispatch receipt verbatim.
5. Confirm the job exists. Poll `exit status
   --outpoint TXID:VOUT` right after dispatch. A real
   start shows `found: true`. Record job phase and
   actor details from the receipt. If status stays
   `found: false` across repeated polls, treat it as
   the spent-outpoint signature from 2026-12-18: stop,
   re-check liveness, and do not re-dispatch blindly.
6. Poll to landing. Keep polling `exit status`
   (detailed by default: tree progress, CSV countdown,
   best-case blocks remaining, fee breakdown, sweep
   txid, errors). Cross-check with `exit summary` for
   in-progress totals. Keep the daemon running. The
   CSV period here is 512 blocks (`boarding_exit_delay`
   in `getinfo`), about 3.5 days at roughly 10-minute
   Signet blocks (quickstart). Record each phase
   change with height and time. Polling is read-only.
7. Landing verification on chain. Success needs the
   sweep txid from `exit status`, that transaction
   confirmed on chain, and a balance readback showing
   the landed UTXO at the backing (funding) address.
   Only then preview `wallet-sweep --destination
   ADDR` and, under its own approval, publish with
   `--broadcast --yes`. Preview first. The sweep
   amount is the landed UTXO minus its spend fee.
8. Register entry. Append a dated section to
   docs/transaction-register.md the same day the
   sweep lands: preconditions evidence, plan numbers
   at dispatch, funding rows, dispatch receipt, poll
   trail, sweep txid, landing heights, backing
   readback, and onward sweep if run. Gate #3 closes
   only when this entry shows a landed sweep on a
   live VTXO. Until then it stays open.

## Abort conditions (stop before dispatch)

Stop and do not dispatch if any of these holds at
check time:

- `can_start` is false for any reason, including
  `SWEEP_BELOW_DUST`, `UNECONOMICAL`, or any other
  infeasibility reason. Never force the
  acknowledgement past a verdict to learn empirically
  what the daemon already priced. A forced unroll can
  spend the VTXO and its fee UTXOs for a negative
  sweep.
- Shortfall is above 0, usable fee UTXOs are below
  required, or confirmations are unmet.
- Recommended total meets or exceeds the VTXO amount
  (the 2026-12-18 funded failure shape: 62,938 on
  40,000 sats, 95,106 on 70,000 sats). Comfortably
  above means clear of this line at the fresh plan.
- Candidate VTXO is not live, not held, or spent. A
  `can_start: true` plan on a spent outpoint (the
  35,833 and 53,206 quotes today) is an abort, not a
  go-ahead. Balance or inspect must prove liveness.
- `exit status` already finds a job on the candidate,
  or `exit summary` shows an overlapping in-progress
  exit. Poll the existing job instead.
- Wallet is not READY, server is not connected, or
  the daemon answers from the wrong datadir.
- The fee rate or recommended total moved since the
  plan you checked. Re-plan. Stale plans never start
  a drill, even from the same morning.
- Fresh balance or activity, seconds before dispatch,
  disagrees with the plan (amount changed, new spend,
  new pending exit). Re-run the full precondition set.

Abort after dispatch (stop, preserve evidence, do not
re-dispatch) if any of these holds:

- `exit status` stays `found: false` with empty sweep
  txid across repeated polls after an acknowledged
  dispatch. This is the spent-outpoint signature.
  Re-check liveness and daemon logs before anything
  else. Do not loop the acknowledgement.
- Status shows an error, a failed phase, or a
  `last_error` that does not clear. Keep polling to a
  terminal state and record it. Summary omits failed
  exits, so an empty summary after a failure is
  expected, not success.
- The CSV countdown stalls past its best-case estimate
  with no phase progress and no sweep txid. Record
  heights, keep the daemon up, and escalate to the
  Wavelength team questions already open in the
  register. Do not start a second drill to cover the
  first.

## What success evidence looks like

All of these together, recorded in the register:

- Preconditions evidence seconds before dispatch:
  plan numbers, fee rate, block height, balance and
  activity readbacks, status `found: false` before.
- Dispatch receipt plus first poll with `found: true`.
- Poll trail: phases advance, CSV countdown falls,
  fee breakdown present, best-case estimate recorded.
- `sweep_txid` non-empty in `exit status`, that
  transaction confirmed on chain at a recorded height
  after CSV maturity.
- Backing address balance readback shows the landed
  amount. Final recovered amount equals landed UTXO
  minus the onward sweep fee, if swept.
- Register entry appended with every number above.
  Gate #3 verdict changes to landed, with the sweep
  txid as the closing evidence.

## What failure evidence looks like

Any one of these, recorded honestly. Failure is a
result, not a reason to hide the attempt:

- No job: dispatch receipt exists but `exit status`
  stays `found: false`, summary stays empty, balance
  unchanged. Claim: dispatch went nowhere. First
  suspect is a spent outpoint (2026-12-18 precedent).
- Terminal failure: status shows failed phase or a
  persistent error. Summary omits it. Claim uses the
  status error text, not the empty summary.
- Uneconomical landing: sweep lands but net recovered
  is dust or negative against VTXO plus fee UTXOs
  spent. Record gross, fees, and net in sats.
- No landing: countdown expires, no sweep txid, no
  backing readback after maturity plus grace. Claim:
  gate stays open. Record last heights and phases.
- Shortfall relapse: funding confirmed, then re-plan
  drifts (rate or tree quote) back above 0 shortfall
  or back to a fail verdict. Claim: funding was
  sufficient once, economics at dispatch were not.
  The drill restarts at step 1, not at dispatch.

## Honest limits of this note

- Docs only. No code changed. No funds moved. No
  dispatch ran in the probe behind this note.
- Today's numbers will stale within hours. Fee rate,
  recommended totals, balances, and liveness must all
  be re-read on drill day. The method is durable.
  The numbers are not.
- `recommended_total_funding_sat` semantics are still
  an open question for the Wavelength team (register).
  Treat it as the daemon tree-cost quote to clear,
  not as a proven fee-only figure.
- The wallet 2 funding-address allocation quirk
  (allocated at shortfall 0 in the fresh probe, absent
  in #58) is recorded without explanation. It changes
  no verdict. Flag it again if drill-day plans show
  allocation drifting from the help text.
- Signet evidence only. Mainnet fees, rounds, and
  timing differ. Nothing here pilots mainnet.
