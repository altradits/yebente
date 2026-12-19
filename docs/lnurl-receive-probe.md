# Lightning address receive

Issue #44 asked whether Ye₿ente can receive at a Lightning
address or by LNURL, instead of handing out a fresh invoice
each time. Sending to those destinations shipped in #49.
This note covers the receive side.

## Daemon probe result

`waved` and `wavecli` expose no Lightning address or LNURL
receive mode. The receive primitive is local invoice
minting: `wavecli recv --offchain --amt <sats> --memo <text>`
opens an out-swap and returns a BOLT-11 invoice signed with
a daemon-managed key (checked with `wavecli recv --help`
on the v0.2.1 binary). The LNURL layer is therefore bridge
HTTP endpoints built around that primitive, not a daemon
flag.

## What shipped

Lightning address receive is implemented on the loopback bridge
in `server.mjs`, behind the same opt-in as the rest of the
bridge:

- `YEBENTE_BRIDGE=1` must be set, as for every bridge route.
  With the bridge off, both endpoints answer 404.
- `YEBENTE_LNURL_USER` names the one address served, for
  example `YEBENTE_LNURL_USER=stan`. It is off by default:
  unset means no address exists, `GET /bridge/status`
  reports `lnurlUsername: null`, and the Receive panel
  shows no address. The name must be lowercase letters,
  digits, `.`, `_` or `-`, 1 to 64 characters. A bad value
  stops the server at startup.
- `GET /.well-known/lnurlp/<name>` returns LNURL-pay
  metadata: tag `payRequest`, a callback URL on the same
  host, `minSendable` 1000 and `maxSendable` 100000000
  (millisatoshis, so 1 sat to 100,000 sats), `commentAllowed`
  0, and metadata with the identifier and a plain
  description. No secrets are in the response.
- `GET /.well-known/lnurlp/<name>/callback?amount=<msats>`
  returns `{pr, routes: []}` with a fresh invoice minted
  through `wavecli recv` for wallet1, the first wallet,
  whatever the page has selected. Amounts must be whole
  sats inside the advertised bounds. Errors use the LNURL
  shape `{status: "ERROR", reason: "..."}` with short
  plain reasons.
- `GET /bridge/status` gains `lnurlUsername` when enabled.
  The Receive panel then shows the copyable address
  `name@host` and says payments land in the first wallet.
- Sender wallets carry no bridge token, so these two
  routes sit outside the token gate by design. They still
  require a loopback `Host`, inherit the `127.0.0.1` bind,
  and are rate limited per source address (60 metadata and
  10 invoice requests per minute). Anyone who can reach
  the endpoint can mint an invoice into wallet1, up to
  the bounds above. That is the LNURL-pay model, and on
  loopback the reach is this machine only.

## Honest limits

A public Lightning address needs a public HTTPS host that
stays online. This slice does not provide one:

- The bridge binds to `127.0.0.1` and rejects non-loopback
  `Host` headers on these routes too. Localhost proves
  the protocol flow only: metadata, callback, invoice,
  payment, balance.
- Serving the public internet would mean replacing the
  loopback and token guards wholesale, adding TLS, and
  taking on rate-limit, abuse, privacy, and uptime duties
  for a host that learns payer, amount, and timing for
  every payment. Pointing a tunnel or reverse proxy at
  this bridge does not make it public-ready.
- Invoice minting needs wallet1 unlocked on this machine.
  A locked wallet answers a plain error and mints nothing.
- The hosted site serves `public/` statically and mints
  nothing. The address exists only while this bridge runs.

## Live proof (Signet)

Live proof on Signet, 2026-12-19 local time, on a scratch
bridge at port 8769 with `YEBENTE_LNURL_USER=yeproof`. The
live bridge on port 8765 was not touched, and the scratch
server was stopped after the proof.

- `GET /.well-known/lnurlp/yeproof` with no token returned
  `payRequest` metadata: callback on the same host,
  `minSendable` 1000, `maxSendable` 100000000, identifier
  `yeproof@127.0.0.1:8769`, plain description.
- `GET callback?amount=1000000` returned a fresh BOLT-11
  invoice with empty routes, minted into wallet1.
- Wallet 2 paid that invoice through the bridge send path.
  Result: COMPLETE, 1,000 sats, fee 0, in-Ark.
- Balances confirmed: wallet 1 went from 1,000 to 2,000
  sats. Wallet 2 went from 1,000 to 0 sats.
- Both activity records read COMPLETE with memo
  "Lightning address yeproof@127.0.0.1:8769". The payment
  hash is in `docs/transaction-register.md`.

## Revisit triggers for public hosting

1. Issue #42 lands a browser wallet with a hosted or
   relayed transport, and its design states where invoice
   minting for offline receive would live.
2. `waved` or `wavecli` ships a documented,
   invoice-only serving mode with a narrow credential
   the bridge can hold.
3. Pilot users ask for named receive often enough to
   justify an operated endpoint, with funding and review
   approved on its own.
4. The mainnet pilot gate passes, so any hosted receive
   surface is reviewed at real-money level before it opens.

To host it publicly later, the checklist is: scoped
invoice-only credential, per-address off switch on the
device, amount bounds and rate limits, minimal logging,
a tested takedown path, and a fresh review of
`docs/architecture.md` trust claims before any public
address is published.
