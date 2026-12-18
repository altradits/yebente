# Changelog

## Unreleased

### Wallet UI structure (minimal)

- Flat component layout following Phoenix, Muun, and Breez patterns: one centered balance focal point, two primary actions, hairline-separated Receive, Send, Activity, and Fees sections. Nested cards and heavy borders removed.
- Consistent wallet states through one render function (ready, locked, unreachable), 44px touch targets, 16px inputs, visible focus, polite status announcements, and alert errors.
- Activity rebuilt as compact day-grouped wallet rows: human labels (Received, Sent, On-chain exit, Boarding), signed amounts, fee in the subline, and full details on tap (status, fee, note or failure reason, address, transaction, confirmation block, phase, VTXO, time, entry).

### Production hardening (v0.2 wallet proof)

- Hosted preview explains the local bridge and offers reconnect, instead of dead controls.
- Locked or unreachable wallets state themselves plainly on load; pending-out exits show beside the balance.
- Bridge rejects foreign-Origin browser requests, oversize bodies, and stale missing password files.
- Static responses carry nosniff and referrer hardening headers.

### Foundation (v0.1)

- Repo set out as the Wavelength wallet project: symbol, README,
  contributing rules, staged versions, architecture note, MIT license.
- Removed the custodial wallet model from the earlier standalone
  extraction: ledger balances, wallet API, and the 20-sat node unlock.
- Removed every partner integration, the mail relay, and the
  AI-provider shim. Wavelength is the only external service this
  repo talks to. No other integration, in Kenya or anywhere else.
- Removed node-dependent off-ramps and settlement code.
- Landing page and static server only. No wallet features yet.
- Vercel-ready: `vercel.json` serves `public/` statically, previews
  per branch.
- Client cost model fixed: total 1% maximum, rail fee plus YeBente
  service fee, itemized in sats before sending.
