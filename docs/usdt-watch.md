# USDT watch

Dated probe for issue #9. Checked on 2026-12-19.
Issue #9 is a watch issue. It is blocked on Wavelength
stablecoin support reaching production. This note records
what shipped, what is still planned, and what is unverified.
It approves no stablecoin work.

Decision first: keep the Ethiopia ramp (#8) BTC only.
Nothing stablecoin-shaped ships in Ye₿ente today.
Revisit only when every trigger at the end is met.

## Sources checked on 2026-12-19

- Wavelength releases at
  `github.com/lightninglabs/wavelength/releases`.
- The `lightninglabs/wavelength` repo on its main branch.
- The Wavelength docs site at
  `wavelength.lightning.engineering`.
- The local daemon binaries on this machine, by help
  and `getinfo` reads only.

Versions and dates below are quoted exactly as the
sources state them. Anything not verified is marked
unverified.

## Latest releases

The latest stable release is v0.2.1. It was published
on 2026-10-31T13:22:10Z. It is not a prerelease.

The newest release overall is v0.3.0-rc1. It was
published on 2026-12-17T20:11:36Z. It is a prerelease.
Its headline change is Ark-backed Lightning channels.
Stablecoin support is not its headline.

The local binaries on this machine are v0.2.1. That
matches the latest stable release. They are not the
v0.3.0-rc1 prerelease.

## Taproot Assets in v0.3.0-rc1

The v0.3.0-rc1 notes carry an addendum headed
"Taproot Assets". It says, in short:

- Lightning Labs plans to add Taproot Assets to
  Wavelength in the next release.
- The release candidate lays groundwork. It names
  direct boarding from external wallets, proof
  verification, and out-of-round transfers.
- The integration is still being merged.
- Asset support in the release candidate is disabled
  by default.
- Asset support in the release candidate is limited
  to regtest.

So Taproot Assets are planned, not shipped for real
use. Groundwork exists. Production support does not.

One cited pull request, #1677, merged on
2026-12-15T14:34:33Z. Its title is "tapassets+waved:
direct 1-tx V2 boarding, external V2 claims, remove
plain L1 asset wallet". A merged groundwork pull
request is not a production release.

## Taproot Assets on the main branch

The main branch head when checked was pushed on
2026-12-19T05:39:18Z. Its code matches the release
notes. The facts below come from that branch.

Assets are off by default. The setting is
`assets.enabled=false` in `sample-waved.conf`.

Assets run on regtest only. `sample-waved.conf` says
"Assets run on regtest only." The daemon CLI guide
says the same. A config test rejects assets on signet
with the error "available on regtest only".

The daemon holds and verifies assets itself when the
setting is on. It does so on its wallet keys, chain
backend, and database. A proof courier must also be
set, or the daemon creates no asset address.

Asset boarding today is a dev surface. CLI guide
commands sit under `dev daemon`, such as
`new-asset-boarding-address`. They require assets
enabled and a proof courier.

No source checked names a USDT asset for Wavelength,
a trusted group key for USDT, or a live operator that
runs asset rounds for the circle. That is unverified.

## The local v0.2.1 binaries

`wavecli --help` and `waved --help` name no Taproot
Assets, stablecoin, or USDT setting or command.

`wavecli schema --all` names no Taproot Assets,
stablecoin, USDT, or tapd method. Two near misses
are not stablecoin support. One is an `asset-ref`
filter described as "filter by canonical asset
reference". The other uses the word stable for a
caller intent key. Neither moves a stablecoin.

A signet `getinfo` read returned version 0.2.1 and
sats VTXO fields only. It named no asset balance,
asset group, or courier. No secret was read or
printed for this probe.

## Docs site

The docs site homepage and the balances and VTXOs
page were fetched on 2026-12-19. Neither page mentions
Taproot Assets, stablecoin, or USDT. The full docs
site was not exhaustively searched. That wider claim
is unverified.

## Fees and the VTXO model

Documented, from the Wavelength CLI guide:

- Boarding an asset deposit joins a round. The round
  creates an asset VTXO. It also applies the operator
  asset carrier floor. Excess satoshis above the
  carrier floor, the minimum BTC VTXO floor, and the
  round fee become a BTC VTXO.
- Claiming a deposit back to an external Taproot
  Assets address waits for the boarding exit delay.
  The daemon pays the miner fee by CPFP from its
  Bitcoin wallet.

So an asset VTXO still rides on a sats carrier. Fees
can land in sats. Exact asset round fees in sats are
unverified. No fee schedule for a USDT path is
published in the sources checked.

Unverified: any BTC to USDT swap inside Wavelength.
Boarding brings an external asset in. Claiming sends
it back out. Neither is a BTC to stablecoin swap.
No swap path, quote, or rate was found in the sources
checked.

## What would trigger revisiting #8

Issue #8 assumes BTC only today. Revisit that
assumption only when all of these are true:

1. A stable, non-prerelease Wavelength release ships
   Taproot Assets, and its notes say so.
2. Assets run beyond regtest. Signet or testnet proof
   comes first. Mainnet comes only after that.
3. A named stablecoin asset is published for that
   network, with its group key and issuer named in
   plain words. USDT included or excluded by name.
4. An Ark operator serving the circle advertises
   asset rounds. Client support alone is not enough.
5. A proof courier is reachable and named, so asset
   addresses can be created and proofs delivered.
6. Fees are quoted in sats before use. The carrier
   floor, round fee, and exit cost are all shown.
7. The BTC to stablecoin path, or the board and claim
   path if no swap exists, is proven end to end on
   signet or testnet for the circle.
8. The issue #9 policy review passes. It covers issuer
   trust, naming in plain words, and sats-first copy.
9. Exit and failure drills pass at the same bar as
   the Bitcoin exit. The kill switch is tested.

Until then: no USDT balance, no USDT send, and no
USDT receive in Ye₿ente. The Ethiopia ramp stays a
BTC to local conversion question, with no partner
integrations in this repo.

## Honest limits

- Release notes and code were read on 2026-12-19.
  Later commits may change the picture. Re-probe
  before acting.
- Secondary news claims about stablecoin timing were
  seen and not relied on. Only primary sources above
  support the version and date claims.
- Operator support for asset rounds is unverified.
- Asset fees in sats for a real USDT path are
  unverified.
- No wallet was unlocked, funded, or sent anything
  for this probe. Reads only.
