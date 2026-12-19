# Revenue design: how YeBente earns

Issue #7 owns this note. Its rule stands: the total client cost
caps at 1% per transaction (Wavelength rail fee plus YeBente
service fee), itemized in sats before sending, no hidden spread.
This note records the competitor study, the chosen collection
mechanism with exact sats math, and the resources still needed
before charging can turn on. Until those resources land, no
build charges anyone: no service address ships in code.

## How other wallets earn (studied 2026-12-19)

Every wallet below earns only where it operates something in
the payment path, or from donations. A pure client with no
server has nothing in the path to charge from. YeBente is a
pure client by design: keys and wallet stay on the user device,
the bridge is localhost only, and Wavelength is the only
external service. That constraint decides what is possible.

- Phoenix (ACINQ) runs the Lightning Service Provider node its
  wallets connect to. Sending costs 0.4% plus 4 sats. Receiving
  is free with liquidity, 1% plus mining fees when new
  liquidity is needed, and the first channel costs 1,000 sats.
  ACINQ earns because its node routes every payment and takes
  its fee before settlement. Sources: [Megalithic wallet
  tests](https://docs.megalithic.me/guides/best-bitcoin-lightning-wallets/),
  [Bitcoin Lando comparison](https://bitcoinlando.com/blog/best-bitcoin-mobile-wallets).
- Muun intermediates every Lightning payment as a submarine
  swap (2-of-2 multisig). It earns a swap margin on top of
  routing and mining fees, and one detailed review notes the
  split is not separately itemized. Sources: [Amboss Muun
  guide](https://amboss.tech/lightning/muun), [Bitcoin DIY
  Muun review](https://www.bitcoin.diy/reviews/muun).
- Breez gives its SDK away free and earns small fees on swap
  payments (Liquid and Boltz rails: about 0.1% plus 53 sats to
  send, 0.25% plus 47 sats to receive). On cross-chain payments
  a partner app can add its own fee of 0.01% to 10%; the
  processing partner keeps 20% and the app keeps 80%. Sources:
  [Spark LSP comparison](https://www.spark.money/tools/lightning-service-provider-comparison),
  [Breez partner fees docs](https://doc.breez.technology/guide/cross_chain_partner_fees.html).
- Zeus is a free open-source remote-control wallet. Its revenue
  sits beside it: Olympus sells liquidity and channel services.
  The wallet itself takes no per-payment fee. Source: [ZEUS
  Olympus and Alby Hub post](https://zeusln.com/blog/olympus-alby-hub-integration/).
- BlueWallet is free and donation-funded, with no paid tiers.
  Source: [BlueWallet company profile](https://akta.pro/company-profiles/0009hx2/bluewallet).
- Alby Hub is free to self-host. Alby Cloud rents a hosted Hub
  for 21,000 sats per month. Alby earns by hosting. Source:
  [ZEUS Olympus and Alby Hub post](https://zeusln.com/blog/olympus-alby-hub-integration/).

The pattern is consistent: routing fees (Phoenix), swap
margins (Muun, Breez), hosted service (Alby), liquidity sales
(Zeus Olympus), partner-fee rails (Breez cross-chain), or
donations (BlueWallet). None of these is available to a wallet
that operates nothing, which is why issue #7 lists the honest
options in order: Wavelength mechanics, an Altradits-operated
layer (v0.5), developer revenue sharing if Lightning Labs ever
ships it (requested, unavailable today), or a separate-fee
design. This build implements the fourth, sized so it can be
switched off and replaced by the second or third later.

## Chosen mechanism: service fee on on-chain sends

Rate: 0.75% of the amount, capped so the rail fee plus the
service fee stays at or under 1% of the amount.

Exact math, in sats:

    serviceSat = min(floor(amount * 75 / 10000),
                     max(0, floor(amount / 100) - railSat))

`railSat` is the preview network fee on the invoice rail. On
the on-chain rail it is 0 in the preview: the mining fee there
is not the rail fee, and it stays outside the cap (see the fee
map in docs/architecture.md).

Sample sends:

| Send | Network fee | Service fee | Collected? |
|---|---|---|---|
| 7,000 sats by invoice | 0 | 52 | Waived (52 sats). Below the 300 sat threshold, on either rail. |
| 1,000 sats on-chain | mining 313 (outside cap) | 7 | Waived. Below the 300 sat threshold. |
| 50,000 sats on-chain | mining 313 (outside cap) | 375 | Yes, when a service address is configured: a second on-chain payment of 375 sats after the main send. |
| 50,000 sats by invoice | 0 | 375 | Yes, same separate on-chain payment after the invoice payment, when configured. |
| 50,000 sats by invoice if the rail fee were 250 (0.5%) | 250 | 250 | The cap binds (min(375, 500 - 250)), then waived as below 300. |

Collection rules:

- Collection is a separate on-chain payment to the service
  address, made only after the main send succeeds, on either
  rail. An invoice amount is exact, so the fee cannot ride
  inside it, and on-chain sends through wavecli carry one
  output per payment, so the fee always travels as its own
  payment. It pays its own mining fee (313 sats at the Signet
  quote on 2026-12-19), which is why service fees under 300
  sats are waived: collecting less than the mining cost
  destroys value for the user. The confirmation says the fee
  is sent separately and pays its own mining fee, and the
  break-even ledger (docs/revenue-ledger.md) records that cost
  next to every collection so the threshold stays honest.
- The service address is a device setting
  (`yebente-service-addr` in local storage). No address ships
  in code. Unset means nothing is collected, and the Fees
  panel and confirmation say so plainly.
- Failure wording is exact: if the main send succeeds and the
  collection fails, the result line appends "Service fee was
  not collected: <reason>". The main payment is never rolled
  back (Bitcoin payments cannot be), and Activity shows
  whatever actually happened.

## Rejected for now

- Skimming receives (the old Phoenix receive fee): YeBente
  does not route or intermediate receives.
- A second in-Ark (Lightning) fee payment after invoice sends:
  it needs a hosted invoice service, and Lightning invoices
  expire in about an hour. The build collects by on-chain
  payment above the threshold instead. Revisit if Wavelength
  ships revenue sharing.
- A hosting subscription (the Alby Cloud model): nothing is
  hosted today. Revisit if the browser SDK ever needs hosted
  liquidity.
- Spread on conversion: that is the v0.5 Altradits-operated
  ramp layer (issue #8), where Phoenix and Muun style margins
  would naturally live. It is stage-gated and not this build.
- A donations button inside the wallet (the BlueWallet
  model): possible later; altradits.com already carries the
  Donate path. Not in this build.

## Resources needed before charging turns on

1. From Stanley: the mainnet service receiving address (his
   own wallet). The Signet proof used wallet 1 onboarding
   addresses, configured on the test device only.
2. From Stanley: approve the 300 sat waive threshold, or set
   another number. It should track the collection payment's
   mining fee; 313 sats was the Signet quote on 2026-12-19.
3. The pilot gate itself: Gate #3 (a unilateral sweep landing)
   and the v0.4 private pilot scope (issue #7 milestone).
   Until then the mechanism is proven on Signet and inert in
   shipped builds.

Signet cost of the live proof: one deliberate 50,000 sat
on-chain send plus its 375 sat service payment, faucet funds
only, recorded in docs/transaction-register.md.

## Revenue review loop

Run with the fee review loop in docs/architecture.md:

1. Quote the service fee at a small and a large amount on both
   rails.
2. Verify rail plus service stays at or under 1% in the
   confirmation math, including the case where the rail fee
   quote moves.
3. Verify the waive threshold: below it the confirmation reads
   "Waived", at or above it the fee collects.
4. Verify an unconfigured build collects nothing on either
   rail.
5. When collection runs, verify both entries appear in
   Activity with their real fees, and record them in
   docs/transaction-register.md like any other transaction.
6. Update docs/revenue-ledger.md: service sats collected,
   mining sats the collection payments cost, cumulative
   revenue against direct costs, and whether break-even has
   been reached.
