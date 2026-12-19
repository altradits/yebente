# Mainnet readiness: v0.4 pilot gates, evidence, and costs

Dated assessment, 19 December 2026. Question: when is the move from
Signet to a private mainnet pilot (VERSIONS.md v0.4) actually ready,
what does it cost Stanley, and what unblocks it in order?

Verdict: NOT READY today. One gate has no working proof yet (the
unilateral exit landing), and two more proofs are still owed. Nothing
here requires new partner services or custody. Every blocker below is
either a Signet proof Stanley's own wallets can still run, or a
decision only Stanley can make.

## The gates, in order

### Gate 1 (blocking): a unilateral sweep lands (v0.3 exit criteria)

VERSIONS.md gates all mainnet work on this: "exit transaction
confirmed, exit drill written down, failure modes listed. No mainnet
work until this passes." The drill and failure modes are done
(docs/gate3-drill-readiness.md). The landing is not.

Fresh read-only probe, 19 December 2026 (exit plan per live VTXO):

| Wallet | Confirmed | Pending in | Pending out | Live VTXO plan | can_start |
|---|---|---|---|---|---|
| wallet1 | 1,000 sats | 1,375 sats | 0 sats | shortfall 19,311 of 113,448 recommended | false, SWEEP_BELOW_DUST |
| wallet2 | 0 sats | 50,000 sats | 71,886 sats | shortfall 0 of 40,448 recommended (was 72,168 in the morning probe; fee quotes move) | false, SWEEP_BELOW_DUST |

Both live VTXOs hold 1,000 sats. Their tree costs are tens of
thousands of sats, so a unilateral sweep of either returns dust or
less: funding the shortfall does not fix a sweep that is below dust
at any funding level. The funded-to-zero proofs in the readiness doc
show the same wall at 40,000 and 70,000 sats (recommended 62,938 and
95,106 sats at the then-current fee rate).

Unblock sequence, in order:

1. Fund one Signet VTXO comfortably above its tree cost. Working
   pilot size: at least 250,000 sats. That is derived from the
   observed ratios (a 1,000 sat VTXO needed 40,448 to 113,448 sats
   of recommended fee funding and still could not sweep), and it
   must be re-derived from a fresh plan quote at whatever fee rate
   applies on the day. Never copy a sats figure from this doc into
   a live drill without a same-day plan.
2. Wait for the boarding to seal. Sealing is operator-paced and is
   the slowest step: wallet2's 50,000 sat boarding deposit has been
   pending since 18 December without sealing. Budget days, not
   minutes, and check `balance` before assuming a VTXO exists.
3. Run the drill exactly as written in
   docs/gate3-drill-readiness.md: start preconditions, dispatch
   with the exact ack flag, poll status, verify the on-chain
   landing, then register the sweep in
   docs/transaction-register.md. A landing that is not registered
   does not count as proof.

### Gate 2 (blocking): bulk fee collection proven at the pilot rate

The 375 sat collection in docs/revenue-ledger.md proved the
mechanism at the old 0.75% rate to a device test address. At the
current 0.25% pilot rate the live attempts (1,001 and 1,002 sats
accrued) were refused because live VTXOs covered only 1,000 sats.
Until a collected row exists at the pilot rate, mainnet charging
stays off by the fee design's own flip conditions
(docs/fee-design-closeout.md).

Unblock: once Gate 1's large VTXO seals, confirmed balance covers
the default 1,000 sat threshold plus the collection payment's
mining fee (313 sats quoted on Signet on 19 December). Retry the
collection unchanged, then record the collected row. Note the 500
sat preset spends a larger share on mining; the 1,000 sat default
is the safer pilot setting.

### Gate 3 (decision): browser custody scope for the pilot

docs/architecture.md requires a fresh-eyes review of the browser
security headers before any mainnet pilot, and issue #42's pilot
gate remains no-go: CSP is report-only on both transports, hosted
COOP/COEP parity is open, the QR photo blob: fallback needs an
img-src decision, and camera and paste flows still owe a
desktop-browser soak (docs/browser-security-closeout.md carries
the full remainder list, routed to #42).

Two honest pilot scopes:

- Waved plus localhost bridge only (the proven path): every user
  runs waved on their own machine, the page is a monitor. This
  defers Gate 3 entirely and matches how all Signet proofs ran.
- Browser wallet included: Gate 3 must clear first, including the
  enforcement flip, which is Stanley's decision alone.

Recommendation: pilot waved-first. It is the only scope whose
every flow is already proven end to end.

### Gate 4 (operations): mainnet daemon discipline

Signet habits carry over, with three additions the runbook
(docs/ethiopia-pilot-runbook.md) does not yet cover for mainnet:

- waved needs the explicit mainnet allowance flag to run on
  mainnet at all (its --help shows --allow-mainnet). Anyone
  scripting startup must add it deliberately, never by habit.
- Funding source is real bitcoin Stanley buys and boards from his
  own custody. There is no faucet on mainnet, and no step in this
  repo may automate purchases.
- Backups: the 24 words on paper (paper, not photos), the password
  file, and a datadir copy. The larger pilot VTXOs make a lost
  backup a real loss, where Signet losses were free. Restore path
  B is proven (wallet identity from the words alone); funded and
  second-machine restores are still unproven and should be
  rehearsed on Signet at pilot VTXO sizes before mainnet.

### Gate 5 (people, not code): circle, counsel, language, support

- The pilot circle: named friends and testers, tiny amounts
  (VERSIONS.md v0.4). The Addis Ababa session plan exists
  (docs/ethiopia-pilot-runbook.md); the human session has not run.
- Ethiopian counsel answers (docs/ethiopia-ramp.md) gate the
  Ethiopia conversion leg (v0.5), not a Kenyan waved-first pilot.
  Stanley decides where the first pilot sits; this doc does not
  decide law.
- Language: Swahili and Amharic short chrome is live (182 of 214
  strings). The 32 long strings need native-speaker review before
  public launch. A private circle pilot can run with its own
  members reviewing wording in the session, which is also the
  review the audit asks for.
- Support: the monitored route is wired (Altradits contact page,
  docs/support-operations.md). Monitoring it is an operational
  habit only Stanley can confirm, and fees questions will be the
  first thing the circle asks.

### Not gates for the pilot

- Public Lightning address hosting (#44): loopback receive is
  enough in person; a public HTTPS host is a later decision with
  its own review.
- A standalone domain for the name (#6): the pilot runs at
  altradits.com/yebente and the existing preview host. Handle
  checks for TikTok and LinkedIn personal pages still owe Stanley
  a signed-in browser look, but they block adoption of the bare
  name as a standalone brand, not a circle pilot.
- USDT (#9): gate unmet, stablecoin support still planned and
  regtest-only in the newest prerelease. The pilot is bitcoin.

## What the pilot costs Stanley

All figures in sats. No figure here is a price quote; fee-market
quotes move daily and must be re-read at plan time.

- Infrastructure: 0 sats of running cost. Users run waved on
  their own machines. This repo's page is already hosted. There
  is no Ye₿ente server to pay for, because the wallet holds no
  keys and runs no ledger.
- Pilot float (recoverable, it stays the users' money): at least
  250,000 sats per pilot wallet as the VTXO size that keeps a
  unilateral exit economical at observed fee rates, plus the
  plan-recommended fee UTXOs reserved for exits (40,448 to
  113,448 sats per live VTXO across today's two probes). A
  five-person circle at that sizing is roughly 1,500,000 sats
  of float, held in the members' own wallets.
- The Gate 1 drill on Signet costs faucet money only. The same
  drill rehearsed on mainnet would cost the tree fee at mainnet
  rates, which is why Gate 1 is proven on Signet first.
- Revenue once Gate 2 clears: the 0.25% pilot service fee inside
  the 1% total cap, itemized before every send, collected in
  bulk to the shipped mainnet service address. At the default
  1,000 sat threshold each collection pays one mining fee, so
  net revenue per collection is the accrued fees minus that fee.
  Break-even against the 0 sats infrastructure cost is reached
  with the first net-positive collection; the honest unknown is
  volume, not margin.

## Flip conditions: when this verdict changes

Mainnet pilot is READY when all of these are recorded in the repo:

1. A unilateral sweep landing on a live VTXO, verified on-chain
   and registered (Gate 1), at a VTXO size a pilot would use.
2. A collected bulk-payment row at the 0.25% pilot rate in
   docs/revenue-ledger.md (Gate 2).
3. A recorded pilot scope decision (Gate 3): waved-first, or the
   #42 gates cleared for a browser pilot.
4. Funded-restore rehearsal at pilot VTXO size on Signet, or an
   explicit written acceptance of the unfunded-trial evidence
   (Gate 4).
5. Stanley's funding decision: the pilot float bought and
   boarded, with addresses verified before sealing.

Until then: NOT READY. The fastest unblock is boring: one large
Signet boarding, patience while it seals, then the drill as
written.
