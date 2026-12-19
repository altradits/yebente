# Versions and stages

Built in stages, cheapest and safest first. No stage starts until the
stage before it exits. Milestones in this repo mirror these versions,
and every task is an issue carrying its stage label.

## v0.1 Foundation (no cost)

Repo setout: Wavelength symbol, license, contributing rules, this plan.
Custodial wallet code, partner APIs, and node-dependent off-ramps removed
from the earlier standalone extraction.

Exit criteria: `npm test` green, landing serves locally and statically,
issues and milestones laid out for every later stage.

## v0.2 Testnet receive (no cost)

Create a wallet on testnet with a passkey. Receive a Lightning test
payment so it lands as Ark balance through a swap.

Exit criteria: receipt confirmed end to end, keys never leave the
device (verified from network traffic), recovery path tried once,
results recorded whatever they are.

## v0.3 Testnet send and unilateral exit (no cost)

Send a testnet payment onward. Then exit Ark funds to testnet Bitcoin
without operator help.

Exit criteria: exit transaction confirmed, exit drill written down,
failure modes listed. No mainnet work until this passes.

## v0.4 Private mainnet pilot (small real fees)

Circle only: named friends and testers, tiny amounts. Total client
cost capped at 1%, itemized in sats before every send: the rail fee
(0.25% as quoted today) plus the Ye₿ente service fee (0.25% at pilot,
inside the cap; maximum remainder 0.75%),
which is the wallet's revenue. Collection mechanism designed in the
fee issue before this stage opens. Browser security headers for the
web wallet reviewed and tested (cross-origin isolation, content
security policy).

Exit criteria: a set number of successful sends and receives by the
circle, zero custody incidents, support notes from real attempts.

## v0.5 Ethiopia circle ramps

The off-ramp stage, built as Altradits' own layer with the Ethiopian
team: local conversion researched, then piloted inside the circle
only. Wavelength provides no fiat ramp; this stage is the separate
work that makes Bitcoin spendable locally. The wallet code still
talks only to Wavelength. Fiat conversion stays outside this repo,
operated by the team, with no partner integrations embedded.

Exit criteria: one corridor live for the circle, fees in sats shown
before use, manual fallback documented.

## v0.6 USDT (gated)

Only when Wavelength stablecoin support is production-ready. Going to
USDT for the circle is planned here and nowhere earlier. This stage
needs its own policy review first: issuer trust, swap path proof on
testnet, and honest naming. Nothing stablecoin-shaped ships before
that review passes.

Exit criteria: BTC to stablecoin swap proven end to end for the
circle, terms in plain words, kill switch tested.
