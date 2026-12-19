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

## Refresh on 2026-12-19

This refresh rechecked the same sources later on
2026-12-19. The earlier probe above still holds. No
release line below was proved wrong by this refresh.

What changed since the earlier probe today: no new
release shipped. Groundwork commits landed on the
main branch. The policy gate is still unmet.

### Fresh checks on 2026-12-19

- Releases at
  `https://github.com/lightninglabs/wavelength/releases`:
  the latest stable release is still v0.2.1, published
  on 2026-10-31T13:22:10Z. The newest release is still
  v0.3.0-rc1, published on 2026-12-17T20:11:36Z. It is
  a prerelease. Its Taproot Assets addendum is
  unchanged: planned for the next release, disabled
  by default, limited to regtest.
- Repo record for `lightninglabs/wavelength`: pushed
  at 2026-12-19T05:39:18Z. The main head is commit
  `dddddc3c4af469d2b3cd13c1cdfcca79339e37f3` dated
  2026-12-18T14:52:00Z. Recent asset groundwork
  includes pull request #1708, merged on
  2026-12-18T14:30:34Z. Its title is "db+oor: persist
  outgoing OOR asset transfer containers". A merged
  groundwork change on main is not a stable release.
- Code and commit search on the Wavelength repo,
  checked on 2026-12-19: zero hits for "stablecoin"
  and zero hits for "USDT". Search results alone do
  not prove absence. They agree with the release
  notes: no named USDT asset was found.
- Main branch config at
  `https://raw.githubusercontent.com/lightninglabs/wavelength/main/sample-waved.conf`:
  the setting is still `assets.enabled=false`. The
  file still says "Assets run on regtest only." No
  trusted group key for USDT is listed there.
- Docs site homepage at
  `https://wavelength.lightning.engineering/`:
  HTTP 200 on 2026-12-19. The only "asset" words on
  the page are the "Hosting runtime assets" nav
  label. No Taproot Assets, stablecoin, or USDT
  mention was found there.
- Balances page at
  `https://wavelength.lightning.engineering/concepts/balances-and-vtxos/`:
  HTTP 200 on 2026-12-19. Zero hits for Taproot,
  stablecoin, or USDT.
- Networks page at
  `https://wavelength.lightning.engineering/concepts/networks-and-config/`:
  HTTP 200 on 2026-12-19. Zero hits for Taproot,
  stablecoin, or USDT.
- `https://wavelength.lightning.engineering/sitemap.xml`:
  HTTP 404 on 2026-12-19. The full docs site was not
  exhaustively searched. That wider claim stays
  unverified. A missing sitemap is inconclusive, not
  evidence of absence.

### Trigger check on 2026-12-19

Each trigger is judged against the list above.

1. Stable release ships Taproot Assets: unmet.
   The latest stable release is v0.2.1. It ships no
   Taproot Assets. The rc1 prerelease does not count.
2. Assets run beyond regtest: unmet. The config
   still limits assets to regtest. No signet or
   testnet proof was found.
3. Named stablecoin asset with group key and issuer:
   unmet. No USDT asset, group key, or issuer was
   found in the sources checked.
4. Operator advertises asset rounds: unverifiable.
   No source checked names a live operator for
   asset rounds. Client groundwork is not enough.
5. Reachable named proof courier: unmet. The config
   names a setting. No live courier address for the
   circle was found.
6. Fees quoted in sats before use: unmet. No USDT
   fee schedule was found. Carrier and round fees
   for a real path stay unverified.
7. BTC to stablecoin path proven on signet or
   testnet: unmet. Boarding and claiming groundwork
   exists on main. No swap proof was found.
8. Policy review passes: unmet. This watch is the
   review record. Issuer trust, plain naming, and
   sats-first copy cannot pass with no named asset.
9. Exit and failure drills pass: unmet. No asset
   exit drill at the Bitcoin bar was found. The
   kill switch for assets stays untested here.

### Gate verdict on 2026-12-19

Gate verdict on 2026-12-19: unmet. Keep this watch
open. Keep the Ethiopia ramp (#8) BTC only. No USDT
balance, send, or receive ships in Ye₿ente. The
no-stablecoin-until-gate policy is unchanged.
