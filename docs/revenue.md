# Revenue design: how Ye₿ente earns

Issue #7 owns this note. Its rule stands: the total client cost
caps at 1% per transaction (Wavelength rail fee plus Ye₿ente
service fee), itemized in sats before sending, no hidden spread.
This note records the competitor study and the chosen
collection mechanism with exact sats math. On 2026-12-19
Stanley set the default service address and the rule that
every transaction must earn, however small. The mechanism
below follows that rule: nothing is waived, every send
accrues its fee, and balances collect in bulk.

## How other wallets earn (studied 2026-12-19)

Every wallet below earns only where it operates something in
the payment path, or from donations. A pure client with no
server has nothing in the path to charge from. Ye₿ente is a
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

## Chosen mechanism: service fee on every send

Pilot rate: 0.25% of the amount, inside the 1% hard cap so
the rail fee plus the service fee stays at or under 1% of the
amount. The rate term rounds up to a 1 sat minimum before the
cap term applies, so even a 100 sat send with no rail fee
accrues 1 sat.

Exact math, in sats:

    serviceSat = min(max(1, floor(amount * 25 / 10000)),
                     max(0, floor(amount / 100) - railSat))

`railSat` is the preview network fee on the invoice rail. On
the on-chain rail it is 0 in the preview: the mining fee there
is not the rail fee, and it stays outside the cap (see the fee
map in docs/architecture.md).

Why 0.25% (benchmarked 2026-12-19): Phoenix sends at 0.4% plus
4 sats, charges 1% plus mining when new liquidity is needed,
and 1,000 sats for the first channel. Breez rails run about
0.1% to 0.25% plus fixed sats per swap. Muun bundles a swap
margin into every Lightning payment, so its fees spike
whenever mining fees spike. Ye₿ente's technology removes the
channel, liquidity, and per-payment mining layers:
wallet-network transfers settle off-chain with no mining fee,
receives need no new liquidity, and no node runs. The pilot
rate is therefore half the old remainder ceiling: with the
rail fee quoted at 0.25% the wallet-network total is 0.5%,
and at the 0 rail fee observed on Signet it is 0.25%. The 1%
hard cap stays as the outer guard if the rail fee moves.
Users are compensated by avoiding the 1,000 sat channel fee,
receive-liquidity fees, and swap mining spikes, not only by
the headline rate.

Sample sends:

| Send | Network fee | Service fee | Collected? |
|---|---|---|---|
| 100 sats, either rail, no rail fee | 0 | 1 | Accrued. The 1 sat minimum inside the cap. |
| 7,000 sats by invoice | 0 | 17 | Accrued to the service balance. |
| 1,000 sats on-chain | mining 313 (outside cap) | 2 | Accrued to the service balance. |
| 50,000 sats on-chain | mining 313 (outside cap) | 125 | Accrued; collected in bulk with all prior accrual at the collect-at threshold (1,000 sats by default). |
| 50,000 sats by invoice | 0 | 125 | Accrued; same bulk collection. |
| 50,000 sats by invoice if the rail fee were 250 (0.5%) | 250 | 125 | Accrued. The pilot rate stands: min(125, 500 - 250). |

Collection rules:

- Every send accrues its service fee to a balance kept on the
  device, shown in Fees as Service balance. Nothing is waived.
  Accrual exists because collecting each fee as its own
  payment would pay a full mining fee per transaction (313
  sats at the Signet quote on 2026-12-19, more than most small
  fees), and sub-dust fees cannot move on-chain at all.
- When the accrued balance reaches the collect-at threshold,
  the next successful send collects the whole balance to the service
  address as one on-chain payment after the main send, on
  either rail. It pays its own mining fee; the confirmation
  names the accumulated total and quotes that mining fee
  before you confirm (when the daemon quotes it), and the
  break-even ledger (docs/revenue-ledger.md) records that cost
  next to every collection so the threshold stays honest.
  The threshold is a device choice in Fees: 500, 1,000, or
  5,000 sats, stored as `yebente-collect-at` on the device.
  The default is 1,000 sats, and any other stored value falls
  back to 1,000 sats. Fees shows the threshold in plain words
  and the accrued progress toward it.
- The service address defaults in code to Stanley's public
  receiving address (provided 2026-12-19). A device override
  (`yebente-service-addr`) exists for Signet tests. There is
  no off switch: accrual always has somewhere to go. On a
  testnet wallet the default mainnet address cannot collect:
  accrual is held and the confirmation says so, instead of
  failing a collection payment on every send.
- Failure wording is exact: if the main send succeeds and the
  bulk collection fails, the result line appends "Service
  fees were not collected yet: <reason>". The balance stays
  accrued and retries on the next send. The main payment is
  never rolled back (Bitcoin payments cannot be), and
  Activity shows whatever actually happened.
- Unilateral exit earns the same way once it has a page flow:
  the service fee accrues on the recovered amount at
  initiation and joins the bulk balance. The CLI exit drill
  earns nothing because it bypasses the app. Path costs and
  the technology still needed are mapped in
  docs/transaction-paths.md.

## Rejected for now

- Skimming receives (the old Phoenix receive fee): Ye₿ente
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

1. Done 2026-12-19: Stanley provided the mainnet service
   receiving address. It ships as the code default. Signet
   proofs override it on the test device only.
2. The bulk-collection threshold is now a device choice
   (500, 1,000, or 5,000 sats in Fees, default 1,000 sats).
   It should stay comfortably above the collection payment's
   mining fee; 313 sats was the Signet quote on 2026-12-19,
   so the 500 sat preset spends a larger share on mining.
3. The pilot gate itself: Gate #3 (a unilateral sweep landing)
   and the v0.4 private pilot scope (issue #7 milestone).
   Until then the accrual mechanism is proven on Signet and
   inert in shipped builds for mainnet charging. Bulk
   collection at the 0.25% pilot rate is not yet collected:
   two earn-loop collections of 1,001 and 1,002 sats were
   refused because live VTXOs covered only 1,000 sats, and
   proof is pending Signet boarding seals (see
   docs/fee-design-closeout.md and docs/revenue-ledger.md).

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
3. Verify small sends: a 100 sat send accrues its 1 sat
   minimum inside the cap, and bulk collection fires only
   once the accrued balance reaches the threshold.
4. Verify the shipped default service address is present, and
   on a testnet wallet that accrual is held, not dropped, with
   the confirmation saying so.
5. When collection runs, verify both entries appear in
   Activity with their real fees, and record them in
   docs/transaction-register.md like any other transaction.
6. Update docs/revenue-ledger.md: service sats collected,
   mining sats the collection payments cost, cumulative
   revenue against direct costs, and whether break-even has
   been reached.
