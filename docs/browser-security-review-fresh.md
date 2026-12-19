# Fresh-eyes browser security review for Ye₿ente

Date: 2026-12-19.
Scope: assessment only. Docs and tests only. No behaviour change.
Base: `origin/main` at commit `e87806a`.
Part of issue #42 (pilot gates evidence).

This note re-reads the browser surface with fresh eyes. It checks
every finding F1 to F12 from `docs/security-review-browser.md`
against main today. It also records live header probes run for
this note. It adds new findings where the current code shows a
risk the first review did not name in this form.

## Verdict

Verdict: browser pilot NO-GO today.

Reason in one paragraph: the page still serves no enforced CSP
and no cross-origin isolation by default on either transport.
The confirm step still never shows the destination. No browser
key storage exists yet. The spike flags prove both header sets
are reachable. They prove nothing about a shipped key page.
A waved-first pilot on Signet may proceed under the conditions
below. A browser pilot with real funds stays closed until every
blocker at the end of this note is cleared and re-probed.

## Method and live evidence

Read in full for this note: `docs/security-review-browser.md`,
`docs/browser-security-closeout.md`, `docs/browser-spike.md`,
`docs/browser-csp-spike.md`, the header and spike code in
`server.mjs`, `vercel.json`, `test/browser-security.test.mjs`,
and the head and scripts of `public/index.html`. Targeted reads
then covered the bridge gates, the LNURL resolver, the confirm
flow, the CSV export, the QR paths, and the camera and photo
code. Line pointers below name the current file and symbol.

Live probe: the server from this worktree was spawned on its
own port 18770 with the bridge off (`YEBENTE_BRIDGE=0`). Each
run stopped after its checks. A second check confirmed no
listener remained on 18770 after the last run. The sandboxed
first attempt hung on loopback. The recorded run was the
unsandboxed rerun the assignment allows. No bridge on any
running port was touched. No Signet wallet was driven.

Default run (both spike flags off), routes `/`, `/index.html`,
the asset `/favicon.png`, and `/healthz` all returned 200 with:

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: no-referrer`
- `X-Frame-Options: DENY`
- `Permissions-Policy: camera=(self), microphone=(), geolocation=(), payment=()`

Default run: COOP absent, COEP absent, CSP absent, and
report-only CSP absent on every probed route.

Spike CSP run (`YEBENTE_SPIKE_CSP=1`): `/` and `/index.html`
carried `Content-Security-Policy-Report-Only` and no enforced
`Content-Security-Policy`. The asset and `/healthz` carried no
CSP header. The served script and style hashes match the
current page hashes recomputed from `public/index.html`:
script `sha256-PH2axlTeCKk7byZCvNZ1gQodiBR6yPp3CeOTyxi2ZaM=`,
style `sha256-3eFkDn8Xwo2sjQ0ZSkf6lshm+pRJcICXSp7VNPezK74=`.
Neither `script-src` nor `style-src` carries `unsafe-inline`
or `unsafe-eval`. The same hashes and policy string are pinned
in `vercel.json` for `/` and `/index.html`. An independent
recompute from the page file matched both pinned values.

Spike headers run (`YEBENTE_SPIKE_HEADERS=1`): every probed
route carried `Cross-Origin-Opener-Policy: same-origin` and
`Cross-Origin-Embedder-Policy: require-corp`. A combined run
with both flags showed both header sets together. The hosted
transport sets neither COOP nor COEP today. That parity gap is
unchanged from the closeout note.

Dated browser evidence is not re-run here. It stands as
recorded: `docs/browser-spike.md` reports
`crossOriginIsolated` true in headless Chromium under the
isolation flag. `docs/browser-csp-spike.md` reports zero
violations on page load, QR photo primary path, paste handler,
and CSV download, and one `img-src` violation on the QR photo
fallback. This note relies on those dated probes for browser
behaviour and says so wherever it cites them.

## Per-finding verdicts F1 to F12

- F1 verdict: Partially delivered. Report-only CSP and spike
  isolation exist. Enforced CSP and default isolation do not.
  Evidence: the live probes above. `SECURITY_HEADERS` and
  `SPIKE_HEADERS` in `server.mjs:23` and `server.mjs:28` carry
  no CSP and no COOP or COEP by default. `SPIKE_CSP` at
  `server.mjs:51` is report-only and document-only. `vercel.json`
  pins the same report-only policy on `/` and `/index.html`
  only. The spike policy also lacks the target directives
  `frame-ancestors`, `base-uri`, `form-action`, and
  `object-src`. Still a browser pilot blocker.
- F2 verdict: Delivered as a header, partial as a policy.
  `X-Frame-Options: DENY` is live on both transports, proven
  in the default probe and present in `vercel.json` on
  `/(.*)`. `frame-ancestors 'none'` exists only in the design
  in `docs/security-review-browser.md`. It enters with the
  enforcement flip under #42. Framing today is refused by the
  legacy header alone.
- F3 verdict: Still open by design. Any local caller can mint
  a bridge session. `GET /bridge/session` at `server.mjs:393`
  needs no credential. The Host gate at `server.mjs:383`
  accepts loopback on any port. The Origin gate at
  `server.mjs:388` passes when Origin is absent and accepts
  any loopback hostname on any port. The token therefore
  proves same machine, not this page. The trusted-machine
  model stays honest for a hand-started localhost bridge.
  It must not be copied to a page that holds keys.
- F4 verdict: Still open. The token is compared with plain
  equality at `server.mjs:394`. No timing-safe compare exists
  in the file. The token is 24 random bytes as hex at
  `server.mjs:102`. It is minted once per process and never
  expires until restart. Rotation means restart.
- F5 verdict: Still open. Host and Origin gates accept any
  loopback port, as under F3. The Host pattern has no `[::1]`
  form. The LNURL guard at `server.mjs:286` does accept
  `::1`, so the two loopback definitions differ. Pin scheme,
  host, and port to the served origin when bridge auth is
  next touched.
- F6 verdict: Still open. Google Fonts loads from
  `fonts.googleapis.com` with font files from
  `fonts.gstatic.com` at `public/index.html:8` to
  `public/index.html:10`. Both CSP spike policies list those
  hosts. The brand font is self-hosted at
  `public/index.html:12`. Self-host the two text families
  before keys exist. Until then every visit tells a third
  party the reader address and browser, and one response can
  restyle the wallet face.
- F7 verdict: Still open. Blocker for any pilot.
  The confirm box at `public/index.html:340` has four rows:
  Amount, Network fee, Ye₿ente service fee, and Total.
  `renderConfirm` at `public/index.html:2063` fills those rows
  plus rail, invoice description, warning, service fee state,
  and quote expiry. It never shows the destination. See the
  confirm-before-signing section below.
- F8 verdict: Still open. The CSV escaper at
  `public/index.html:1430` quotes only cells with a comma, a
  quote, or a newline. It adds no formula prefix. See the
  CSV section below.
- F9 verdict: Still open. A stored service address override
  still wins over the default. See the service address
  section below.
- F10 verdict: Delivered as a guard. Still open as a design
  for #42. Six `innerHTML` writes exist. Five assign an empty
  string to clear a list. One assigns the bridge QR SVG at
  `public/index.html:1503`. `test/browser-security.test.mjs`
  pins that exact sink list. See the innerHTML section below.
- F11 verdict: Delivered. `actions/checkout` and
  `actions/setup-node` now pin by commit SHA in
  `.github/workflows/test.yml:16` and
  `.github/workflows/test.yml:17`. Workflow permissions are
  `contents: read`. Zero runtime dependencies remain the
  stance in `package.json`. The QR library under `lib/qr/`
  stays vendored with no install step.
- F12 verdict: Delivered as designed. The LNURL resolver in
  `server.mjs:281` allows https to any host and http to
  loopback only, and rejects URL credentials.
  `fetchJsonCapped` rechecks the final URL, caps replies at
  64 KB, and times out after 8 seconds. The resolve route
  validates `payRequest`, guards the callback, bounds the
  amount by the endpoint minimum and maximum, and checks the
  invoice shape. Residual note: the guard runs before the
  fetch, so a hostname that resolves differently at fetch
  time (DNS rebinding) is not addressed. The input is pasted
  by the holder of the bridge token on a trusted machine, so
  this stays an info residual for the bridge model. It would
  need a fresh look before any public resolver exists.

## New findings and sharpened surfaces

### Bridge token handling: the token is the spending authority

New emphasis, same code as F3 to F5. The page fetches the
token from `/bridge/session` into a plain variable at
`public/index.html:1593` and sends it as the
`x-ye-bridge-token` header at `public/index.html:1182`. It is
never written to web storage, a cookie, or a file. Fresh
grep found no `sessionStorage`, cookie, or IndexedDB use in
the page. A reload fetches a fresh copy. Boot retries once
on a 401 response. That handling is good.

The sharp edge is what the token unlocks. Every bridge route
beyond the session mint needs only that header. The send
routes at `server.mjs:483` pass `--force` to `wavecli`.
No server-side confirmation, destination check beyond shape,
or per-send gesture stands between a token holder and a
send. The page confirm step is a user interface step only.
Any process on the machine, and any page served from any
loopback port, can mint a session and then drive sends
without the wallet page at all. Wallet ids, invoice shape,
address shape, and amount bounds still apply. The stated
trusted-machine model covers this today. A browser that
holds keys must not inherit it. Signing there needs an
origin-bound ceremony with the destination shown, not a
bearer token fetched without a credential.

One adjacent surface is new since the first review base.
Lightning address receive at `server.mjs:341` sits outside
the token gate by design, so sender wallets need no token.
It still needs the loopback Host gate, the `127.0.0.1` bind,
and per-address rate limits (60 per minute for metadata, 10
per minute for callbacks). Amounts stay between 1 and
100,000 sats in whole sats, and invoices mint into wallet1
only. Any local caller can mint invoices when
`YEBENTE_LNURL_USER` is set. That is spam and privacy noise,
not spend authority. The code comment at `server.mjs:315`
already says a public address needs a fresh review. Keep
that line true. Do not expose these routes off loopback
without one.

### Service-address override surface

F9 stands, with two fresh edges. `serviceAddress` at
`public/index.html:2017` returns the stored
`yebente-service-addr` override when present, else the
default at `public/index.html:2016`. No control on the page
sets that key. Only same-origin script, browser tooling, or
a human following outside instructions can set it today.
The accrued service balance has the same shape:
`serviceAccrued` and `setServiceAccrued` at
`public/index.html:2022` read and write
`yebente-svc-accrued` in the same storage. A tampered page
could raise the accrued figure and aim the bulk collection
at an attacker address in one storage pair. The bulk send
amount is capped by the accrued figure, so the loss is
bounded by accrued fees. It is not bounded by the confirm
screen, because that screen never shows the service
destination (see F7 below).

Second edge: `networkMatches` at `public/index.html:2055`
returns true when the address network is unknown or the
wallet network is unset. Unknown fails open for bulk
eligibility. The server then rejects a malformed address by
shape at `server.mjs:487`. A well-formed attacker address
on the wallet network passes. Fix for any pilot: one fixed
service address in code, or a warned advanced setting only,
plus the destination shown in the confirm step, plus accrued
state the page cannot quietly rewrite.

### CSV export

F8 stands. The export at `public/index.html:1430` builds
rows of date, kind, status, amount in sats, fee in sats,
note, and reference. The note and reference can carry sender
text. Quoting handles commas, quotes, and newlines. A cell
that starts with `=`, `+`, `-`, or `@` still reaches the
spreadsheet as a live formula after CSV parsing. Quoting
does not stop that. Prefix risky cells on export, including
cells that start with a tab or carriage return before a
risky character. Risk today is low: the holder exports the
holder own activity. Risk grows if pilot users share these
files. Fix before a browser pilot, and before any wider
waved pilot that encourages sharing.

### innerHTML sinks

F10 stands as a guard, with a fresh count. Six writes:
empty-string clears at `public/index.html:1251`,
`public/index.html:1367`, `public/index.html:1499`,
`public/index.html:1613`, and `public/index.html:2146`,
plus the QR SVG at `public/index.html:1503`. No `eval`, no
`Function` constructor, no `document.write`, and no
`insertAdjacentHTML` exist in the file. Rendering elsewhere
uses `textContent` and `createElement`.

The QR sink is safe today for a concrete reason. The server
route at `server.mjs:412` trims the text, caps it at 1,600
characters, and calls the vendored renderer with a fixed
margin only. The renderer at `lib/qr/renderer/svg-tag.js`
emits fixed tags, fixed default colours parsed through
`lib/qr/renderer/utils.js`, and numeric path data. Invoice
text becomes a QR matrix. It never enters the SVG as text.

Fragility stays: the renderer inserts a width option raw
when one is passed. The server passes none today. If a
future change forwards request-controlled colour or width
options, this sink becomes attribute injection. The guard
test pins the sink list so that change fails loudly. For
#42, render the QR as a blob image or with DOM namespace
calls and close the sink instead of moving it.

### QR, photo, and blob paths

Camera scan starts only from the Scan button. It calls
`getUserMedia` at `public/index.html:2379`, detects on
device with `BarcodeDetector`, and draws frames to a local
canvas for the fallback pass. `stopScan` at
`public/index.html:2300` stops every track and cancels the
frame callback. Frames never leave the device. Torch and
zoom controls appear only when the track reports them. The
`Permissions-Policy` keeps camera at self only.

QR photo import reads a user-picked file on device. The
primary path decodes with `createImageBitmap` at
`public/index.html:2462`. The fallback loads a `blob:` object
URL into an image at `public/index.html:2466`, draws it to
canvas, and revokes the URL at `public/index.html:2473`.
Two fresh notes. First, the revoke sits after a successful
load. A failed image load rejects to the outer catch and
skips that revoke, leaking one object URL until the page
closes. Low impact, user-picked file, worth a finally-style
revoke when touched. Second, the file input at
`public/index.html:300` accepts `image/*` with no size cap
in page code. A huge picked image is decoded by the holder
own browser. That is self-inflicted cost, not a remote
attack. The measured CSP issue stands from
`docs/browser-csp-spike.md`: the fallback `blob:` image
needs an `img-src` decision before enforcement. The CSV
download blob at `public/index.html:1448` is an anchor
download, not an image load, and measured zero violations.

Scanned, pasted, and typed payloads route through one
parser, `parsePayload` at `public/index.html:1894`. Nothing
a QR code carries runs as code. A `bitcoin:` amount lands in
the amount box for the holder to see. The daemon preview
stays the authority on fees. That shape is sound.

### Confirm before signing

F7 is the largest pilot gap on the bridge page today, and
the pattern #42 must not copy. The Review payment step
captures the destination into `pendingSend`. Editing the
destination or amount inputs hides the confirm again. That
integrity step is good and should be kept in any rewrite.

What the holder sees at the decision moment is amount, fee,
service fee, and total, plus rail label, any invoice
description, any daemon warning, service fee state, and
quote expiry. The destination address does not appear. The
invoice payee detail does not appear. The bulk service fee
destination does not appear, even though the confirm click
then sends the accrued amount to the stored service address
at `public/index.html:2267`. The invoice readout above the
confirm box shows amount, a short description, and expiry.
It is not part of the confirm step and does not name where
coins go.

A hostile QR can therefore swap the destination while the
amount and fees still look expected. The holder must spot
the swap in the input field, not at the signing decision.
For the bridge page this needs its own fix: show the full
destination, the amount, and every fee in sats before the
confirm action. For #42 the same row is a hard gate, tested
with a hostile QR payload. The bulk service send needs the
same treatment: show its destination and amount in the
confirm step whenever it will follow the main send.

## Pilot scope recommendation

Waved-first may proceed only on Signet under the conditions
below. Browser-held keys stay no-go until the blockers below
clear. That order matches the evidence. The waved path is a
local daemon behind a loopback bridge on an operator
machine. Its stated risk model is trusted-machine. The
browser path would put spending keys in a web page. No
header flag changes that difference.

Waved-first conditions, all already the standing model:

- Signet only, disposable funds, loopback bind, bridge off
  by default and started by hand by the operator.
- No public host ever serves the bridge build.
- The honest trusted-machine statement stays on the record:
  the bridge token proves same machine, not this page.
- Before real funds, land the bridge page destination row
  (F7), the CSV prefix fix (F8), and the fixed service
  address (F9) as their own slices. Do not fold them into
  #42. The closeout note routes them the same way.
- Before real funds, also land the bridge auth tightening
  recorded for the next auth touch: timing-safe token
  compare (F4), exact served-origin pin (F3 and F5), and an
  added `[::1]` form only if IPv6 serving is enabled.

Browser conditions are the blocker list below. Meeting the
waved conditions does not meet them. Signet success in the
waved or spike path never auto-opens a browser pilot.

## Browser-pilot blockers

Explicit blockers. Any one open keeps the browser pilot
no-go. Each blocker names the evidence that closes it.

1. Enforced CSP on both transports. Serve the policy as
   `Content-Security-Policy`, not report-only. `script-src`
   carries no `unsafe-inline` and no `unsafe-eval`. Include
   `frame-ancestors 'none'`, `base-uri 'none'`,
   `form-action 'none'`, and `object-src 'none'`. Close with
   a zero-violation soak over create, receive, send by
   invoice, send on-chain, scan, photo both paths, paste,
   copy, and export. Evidence: header probes plus the
   recorded soak counts.
2. Default isolation on both transports. COOP `same-origin`
   and COEP `require-corp` ship by default, not behind a
   spike flag. Hosted parity lands in `vercel.json`. Verify
   `crossOriginIsolated` in every supported browser, or
   refuse key actions plainly where isolation is absent.
   No silent downgrade. Evidence: the browser matrix from
   the header test plan, run in real browsers.
3. The `img-src blob:` decision. List `blob:` narrowly with
   a recorded reason, or drop the QR photo fallback and rely
   on the bitmap path. Re-probe the chosen path at zero
   violations. Evidence: a dated probe like the one in
   `docs/browser-csp-spike.md`.
4. Confirmation shows the destination before signing. Full
   address or invoice payee detail, amount, and every fee in
   sats, for the main send and for any bulk service send.
   Tested with a hostile QR payload that swaps the
   destination. Evidence: a named test or recorded probe on
   the exact build that ships.
5. Key storage shipped and reviewed on the record.
   Non-extractable keys or the documented SDK equivalent,
   wrapped by passkey or device gesture. No seed, password,
   or private key in `localStorage`, the DOM, URLs, or logs.
   Lock behaviour on background and close stated in plain
   words on the page. Evidence: the design plus the shipped
   code path read by a reviewer.
6. One script story. The pinned SDK is the only script,
   from this origin at one exact version, or by integrity
   hash with a vendored fallback. Fonts self-hosted. Zero
   other third-party loads. Evidence: header tests plus a
   load list from a clean page load.
7. Bridge auth not copied. If a bridge remains beside the
   key page, it gets the timing-safe compare, a short-lived
   or rotating token, and exact origin pinning (F3, F4, F5).
   If it does not remain, the removal is the evidence.
8. Storage tamper surfaces closed. CSV formula cells
   neutralised (F8). Service address fixed in code or
   warned as an advanced setting, and accrued fee state no
   longer quietly rewritable by page storage (F9).
9. QR sink closed on the #42 page. Render by blob image or
   DOM namespace calls. No `innerHTML` QR path carried over
   (F10).
10. Fresh-eyes review of the exact build that ships, plus
    the header test plan run in real browsers. Evidence:
    that review note, dated, against the shipped commit.

## Honest limits

This slice is a static read of the named files on main at
`e87806a`, plus the live header probes on port 18770 recorded
above. Browser behaviour counts (isolation true, CSP
violation counts per flow, camera and font behaviour) come
from the dated probes in `docs/browser-spike.md` and
`docs/browser-csp-spike.md`. No fresh browser was driven
here. No camera was exercised. No bridge on any running
port was touched; the probe ran with the bridge off. No
Signet wallet was driven and no funds moved. This note
changes no behaviour. It approves nothing for #42 beyond
the waved-first Signet conditions above.

Changed in this slice: this note and its guard test only.



