# Architecture

## What this is

Ye₿ente Wavelength is a separate, self-custodial Bitcoin wallet built on
Wavelength: an Ark-based settlement layer with Lightning interoperability
from Lightning Labs. It exists alongside the custodial Ye₿ente starter
wallet in the Altradits site repo. The two products make different
promises and must never blur: custodial inside Altradits (site repo),
self-custodial here.

## How money moves

- The wallet client holds the user's keys and signs payments. Keys also
  back up through the SDK's passkey and recovery flows.
- Receiving over Lightning runs as an atomic swap: the invoice's payment
  hash locks a virtual HTLC (vHTLC) on Ark, the operator funds the
  matching side while holding the incoming Lightning HTLC, and the
  wallet claims its vHTLC. Balances are VTXOs, not channel balances.
- Sending reverses the flow through a swap into Lightning or onward
  on-chain.
- Leaving Ark is unilateral: VTXOs can be claimed to Bitcoin without
  the operator's cooperation. The exit drill is a stage gate (v0.3),
  not a hope.

## Trust table

| Piece | Trusted for | Never trusted for |
|---|---|---|
| User device | holding keys | — (it is the custody boundary) |
| Wavelength operator | liveness, liquidity, indexing | holding keys or spending funds |
| Lightning network | payment routing | custody of Ark balances |
| Bitcoin base chain | final settlement and exit | — |

The operator sees swap metadata and sets the rail fee (quoted at 0.25%,
paid by the user). It cannot spend user funds. Copy and UI must say
this plainly, in sats, before any send.

Client cost rule: the total a client pays is capped at 1% of the
transaction. The rail fee is one itemized part. The Ye₿ente service
fee runs at a benchmarked pilot rate of 0.25% inside that cap
(maximum remainder 0.75%), and is the wallet's revenue. If
the rail fee changes, the service fee adjusts to hold the total at
or under 1%. No hidden spread. Collection is accrual plus
bulk payment (see docs/revenue.md); the cap and itemization
are foundation rules.

The cap covers the rail fee and the Ye₿ente service fee on
wallet-network payments only. Bitcoin mining fees sit outside
it, because miners are paid by the network, not by Wavelength
or Ye₿ente. Five different costs are easy to confuse:

| Cost | When | How priced | Signet observation |
|---|---|---|---|
| Rail fee | wallet-network send | percent of amount (0.25% quoted) | 0 sats quoted, 2026-12-19 |
| Service fee | every send | 0.25% pilot rate inside the 1% cap, 1 sat minimum, accrued and collected in bulk | see docs/revenue.md and docs/revenue-ledger.md |
| Mining fee | on-chain send (cooperative exit) | fixed per transaction: size times fee rate, quoted in preview | 313 sats at 1,000 and at 50,000 sats |
| Boarding fee | on-chain receive | operator fee at round seal, deducted from the received VTXO | 221 sats on 50,000 (0.44%) |
| Unroll funding | unilateral exit | fee UTXO sized to the whole closure tree at the current fee rate | 62,938 sats required for a 40,000 sat VTXO at 13 sat/vB |

Because the mining fee is fixed, its percentage falls as the
amount rises: 313 sats is 31.3% of 1,000 sats and 0.63% of
50,000 sats. It drops under 1% only above about 31,300 sats
at the quoted rate, and it moves whenever the fee rate moves.
The unilateral exit is the extreme case: the closure tree fee
can exceed a small VTXO entirely, which is why those plans
report UNECONOMICAL until the fee UTXO is funded.

Fee review loop (run with each wallet loop):

1. Quote the same on-chain send at a small and a large amount.
   The mining fee should stay near fixed while its percentage
   falls.
2. Quote one wallet-network send and record the fee as returned.
3. Check every fee surface agrees: Fees panel scope,
   confirmation label (Network fee or Mining fee), confirmation
   warning, activity subline and details, the send result line,
   the boarding note, and the sats/BTC unit on each.
4. Record quotes and any invoices created in
   docs/transaction-register.md. Dry runs only: a fee review
   never moves funds.
5. Revenue check: quote the service fee at a small and a large
   amount on both rails, verify rail plus service stays at or
   under 1%, verify a 100 sat send accrues its 1 sat minimum,
   and confirm bulk collection fires only at the threshold
   balance. One deliberate
   Signet send may collect the fee to prove the path; record
   it like any other transaction, and update the break-even
   ledger in docs/revenue-ledger.md.

The competitor revenue study, the chosen service-fee
mechanism with exact sats math, and the resources still needed
before charging turns on are designed in docs/revenue.md. In
short: quote rail plus service at or under 1% on every send
(1 sat minimum inside the cap), accrue every fee on the
device, and collect in bulk to the shipped default service
address once the balance reaches the threshold. Every path
and its price are mapped in docs/transaction-paths.md.

## What was removed in the foundation, and why

The earlier standalone extraction carried the custodial site wallet with
it: a server ledger (`lib/ywallet.js`), wallet API endpoints, a 20-sat
unlock checked against the operator's own Lightning node, and partner
integrations for mobile money, card payments, and mail. All of it is
gone. This wallet holds no keys, runs no ledger, settles through no
node, and calls no partner APIs. Off-ramps arrive later as Altradits'
own layers per VERSIONS.md, never as embedded partner calls.

## Browser security (stage-gated)

The web wallet keeps keys in the browser, so its headers are custody
infrastructure: cross-origin isolation as the Wavelength web runtime
requires, a tight content security policy, and pinned dependencies.
That work lands with the testnet stages and gets a fresh-eyes review
before any mainnet pilot. Until then this repo serves a static landing
page only.

## Multi-wallet bridge

The localhost bridge serves two wallets by default: `wallet1`
and `wallet2`. An operator may add more wallets with
`BRIDGE_WALLETS`, a comma-separated list of extra ids.
Each extra wallet takes its own data dir, RPC address and
password file from `BRIDGE_<ID>_DATADIR`, `BRIDGE_<ID>_RPC`
and `BRIDGE_<ID>_PASSWORD_FILE`. A bad list stops the
server at startup. Balances stay isolated per wallet,
because every bridge call runs `wavecli` with that
wallet's own arguments. Display labels come from
`BRIDGE_W1_LABEL`, `BRIDGE_W2_LABEL` and
`BRIDGE_<ID>_LABEL`, and a per-device name on the page
wins over the bridge label. Labels are conveniences on
one device only. They are never names on chain. The page
builds its wallet switcher from the `/bridge/status` list,
so every configured wallet gets a button with no page
change. Setup steps live in
[signet-quickstart.md](signet-quickstart.md).

Live three-wallet proof (2026-12-19, issue #43): a scratch
third signet wallet and a scratch bridge on port 8770
served wallet1, wallet2 and wallet3 together. Status
listed all three as ready, with the labels "Lightning
invoice", "On-chain address" and "Savings". An invoice
minted on wallet 3 was paid from wallet 1 for 1,000 sats
at a fee of 0 sats. Wallet 3 was credited 1,000 sats.
Wallet 1 fell from 2,000 to 1,000 sats. Wallet 2 stayed
at 0 sats. Full amounts and balances are recorded in
[transaction-register.md](transaction-register.md).

Honest limits. The proof used bridge env configuration,
not the one-command start script. The startup script
still starts the two default daemons only. More than
three wallets are covered by the same env mechanism and
by fake-daemon tests, but have no live proof yet. A
browser click-through of the three-way switcher was not
run in this proof. The switcher builds from the status
list, and each wallet's balance and activity were read
through the bridge during the proof.

## Signet spike

The no-cost first run (daemon, create, receive) is written step by step
in [signet-quickstart.md](signet-quickstart.md).

## Hosting

Self-host with `npm start` (serves `public/`), or deploy `public/`
statically (see `vercel.json` for Vercel, previews per branch). No
environment secrets are needed for the foundation. Wallet stages will
document their own configuration in their PRs.
