# Lightning address receive probe

Issue #44 asks whether Ye₿ente can receive at a Lightning
address or by LNURL, instead of handing out a fresh invoice
each time. Sending to those destinations already shipped in
#49. This note covers the receive side only.

Decision first: do not build a receive endpoint yet. There
is no Lightning address to share today. Share a Lightning
invoice for a Lightning sender, or an on-chain address for
a regular bitcoin wallet. The page Questions section now
says the same in plain words. Nothing below mocks a missing
endpoint, and no fake address is published.

## What receiving on a Lightning address means

A Lightning address looks like `name@domain`. A sender
resolves it in two requests:

1. `GET https://domain/.well-known/lnurlp/name` returns
   JSON metadata: the tag `payRequest`, a callback URL,
   `minSendable` and `maxSendable` in millisatoshis, and
   display metadata.
2. `GET callback?amount=<millisatoshis>` returns a fresh
   BOLT-11 invoice in the `pr` field.

The sender wallet does both steps. The receiver wallet
does not need to be open for the sender to ask. The
endpoint must therefore stay online and mint one new
invoice per request, for the exact amount the sender
chose. Amounts are in satoshis and millisatoshis only.

## What the endpoint requires

A working receive endpoint needs all of this at once:

- A public HTTPS server on the domain in the address,
  reachable from any sender wallet on the internet.
- Invoice minting on demand, close to the wallet keys.
  Each callback request must create a new invoice in the
  receiver wallet and return it within seconds.
- Amount checks against the advertised bounds, in
  millisatoshis, with plain JSON errors outside them.
- Abuse controls. Anyone can ask for invoices, so the
  endpoint needs rate limits and must not let strangers
  exhaust the wallet or the host.
- Privacy care. The host sees payer addresses, payer
  wallets, amounts, and timing for every payment.
- An off switch, so the owner can stop the address
  without taking the whole wallet down.

That is a hosted service, not a page feature. It runs
whether the receiver is paying attention or not.

## What exists today

Sending is done. The local bridge resolves an `lnurl1`
code, an https LNURL URL, or a `name@domain` address to
`https://domain/.well-known/lnurlp/name`, fetches the
metadata, then asks the callback for an invoice
(`server.mjs`, the `/bridge/resolve` route from #49).
The page hints at this while a resolvable destination
is typed into Send.

Receiving today is local only. The bridge asks the local
daemon for a Lightning invoice (`wavecli recv`) or an
on-chain boarding address, and the page shows the result
for the sender to pay. The hosted site serves `public/`
statically (see `vercel.json`). It runs no server code
and mints nothing.

On the daemon probe in issue #44: nothing in this repo
surfaces a Lightning address or LNURL receive mode from
`waved`, `wavecli`, or a REST gateway. The only receive
primitives the bridge uses are local invoice minting and
boarding addresses, both requested on this machine.
A receive endpoint would be new hosted software built
around those primitives. It is not a flag in the daemon.

## Why the localhost bridge cannot serve it

The bridge is deliberately local:

- It binds to `127.0.0.1` by default and is off unless
  `YEBENTE_BRIDGE=1` is set.
- Requests must carry a loopback `Host`, a loopback
  `Origin` when present, and a per-start token.
- The server header comment warns never to deploy it on
  a public host with the bridge on.

A sender wallet is none of those things. It arrives
from the public internet, with a foreign host and
origin, and no token. Serving it would mean removing
the very guards that keep other websites and other
local processes out of the wallet. The bridge also
lives on the receiver machine, so the address dies
when the laptop sleeps, closes, or loses power.
A public address must not depend on that.

Pointing a public domain at the bridge through a
tunnel or reverse proxy does not fix this. It keeps
the keys local, but it publishes a wallet control
surface that was designed to be unreachable. The
guards above would have to be replaced wholesale,
and the always-on, abuse, and privacy duties above
would land on a home machine.

## Options

| Option | Keys stay where | Main cost or risk | Verdict |
|---|---|---|---|
| Hosted endpoint on altradits.com | Must move near a new server | New custody and abuse surface on a static site | Not now |
| User domain points at own machine | On the user machine | Home host serves the internet; guards break | Not now |
| Defer to browser SDK wallet (#42) | In the browser, when open | Browser cannot serve while closed | Defer and revisit |
| Operated endpoint later | Per user, by design | Needs its own review and funding | Future decision |

Hosted endpoint on altradits.com. The domain would
serve `/.well-known/lnurlp/<name>` for pilot users.
Today `vercel.json` serves `public/` statically, so
this needs a new server, new hosting, and a path from
that server to each user wallet. That path is the
whole problem. If the server holds keys or a broad
wallet credential, custody has moved to the host and
the promise on the page breaks. If it holds only a
narrow invoice-minting credential, that credential
does not exist in the bridge today: the bridge token
is all or nothing, covering balance, send, and unlock
pass-through. Building the narrow credential is a
security project of its own.

User domain at the user machine. The user runs the
endpoint on their own always-on machine and points
their domain at it. Keys stay home, which fits the
model. But the endpoint must mint invoices on demand,
so internet strangers can reach code that talks to
the wallet. That code cannot be the current bridge
with a tunnel in front of it. It would need its own
internet-facing surface, TLS, rate limits, updates,
and uptime the user owns. Most pilot users have no
always-on machine. This option helps almost nobody
in the pilot and puts the hardest job on the user.

Defer to the browser SDK wallet (#42). Issue #42
builds a no-install wallet with keys in the browser.
That solves phone access, but not this probe. A
closed browser tab cannot answer
`/.well-known/lnurlp/<name>`. Receive-by-address
still needs an always-on host somewhere, holding
some narrow right to mint invoices into each browser
wallet. Deferring keeps that design question inside
the #42 work instead of forcing it now, on the
bridge build #42 is meant to replace.

Operated endpoint later. A separate operated service,
hosted and reviewed on its own, could mint invoices
for users who opt in. This is the Alby Cloud shape
noted in `docs/revenue.md`: hosting as a later,
separate, paid decision. Nothing is hosted today,
and this probe does not approve it. It stays a
future decision with its own threat model, pricing
in sats, and pilot gate.

## Custody summary

- Invoice minting is not custody by itself, but the
  credential that mints into a wallet must be narrow,
  revocable, and kept off the public page. No such
  credential exists in the bridge today.
- Any option that moves keys, or a broad wallet
  token, to a server breaks the rule that users own
  their keys and no server here holds coins.
- Any option that publishes the bridge breaks the
  localhost-only rule that keeps the wallet safe
  from other sites and processes.
- Every hosted option learns who paid whom, when,
  and how much. That privacy cost is paid even when
  the cryptography is sound.

## Decision and revisit triggers

Decision: defer Lightning address receive. Ship no
endpoint and no fake address. Keep the two receive
paths that work today: a Lightning invoice and an
on-chain address. The Questions entry covers the gap
in plain words.

Revisit this probe when any of these becomes true:

1. Issue #42 lands a browser wallet with a hosted
   or relayed transport, and its design states where
   invoice minting for offline receive would live.
2. `waved` or `wavecli` ships a documented,
   invoice-only serving mode with a narrow
   credential the bridge can hold.
3. Pilot users ask for named receive often enough
   to justify an operated endpoint, with funding
   and review approved on its own.
4. The mainnet pilot gate passes, so any hosted
   receive surface is reviewed at real-money level
   before it opens.

To build it later, the checklist is: scoped
invoice-only credential, per-address off switch on
the device, amount bounds and rate limits, minimal
logging, a tested takedown path, and a fresh review
of `docs/architecture.md` trust claims before any
address is published.
