# Browser security review and design for the web wallet

Status: review of the bridge build today, plus the header and script
design that issue #42 must meet before a browser holds keys.
Base reviewed: `origin/main` at commit `eac43a5`. Since then main
gained seed-rule help prose on the page (guarded by
`test/recovery.test.mjs`); it adds no field and changes no finding
below.

## Verdict in one paragraph

Today the browser page holds no keys, no seed, and no password. It
holds one short-lived bridge token in page memory, and that token can
order the local daemon to send coins. The page code is careful with
rendering. The gaps are headers and framing, which are cheap to fix
now, and a design for key holding that does not exist yet. Issue #42
is a no-go until the gates at the end of this note pass. The Signet
spike for #42 may run earlier, under the narrower spike gates below.

## What the browser surface is today

Two modes serve the same `public/index.html` file.

- Hosted static mode (`vercel.json`): the page renders in preview
  mode. There is no bridge and no wallet. Fetching `/bridge/session`
  fails, and the page shows the connect panel.
- Local mode (`npm start`, `server.mjs`): the same page talks to an
  opt-in bridge on `127.0.0.1` (default port 8651). The bridge is off
  unless `YEBENTE_BRIDGE=1`. The server holds no keys and no funds.
  It passes calls to the operator's own `wavecli` binary.

One inline script (lines 436 to 2134 of `public/index.html`) and one
inline style block run the whole page. There are no external scripts.
The only third-party loads are Google Fonts: one stylesheet from
`fonts.googleapis.com` and font files from `fonts.gstatic.com`
(lines 8 to 10). The brand font loads from this repo instead.

## Findings

Severity is judged for today first. The last column states what
changes once a browser holds keys under issue #42.

| ID | Severity today | Finding | Evidence | For #42 |
|---|---|---|---|---|
| F1 | Medium | No content security policy and no cross-origin isolation headers anywhere | `server.mjs:23`, `vercel.json:8` | Blocker. Design below |
| F2 | Medium | No framing protection. Any site can frame the wallet page and clickjack the confirm step | Same two header sets | Fixed in this PR (X-Frame-Options). CSP adds frame-ancestors |
| F3 | Medium | Any caller on this machine can mint a bridge session. A missing Origin header passes, and `GET /bridge/session` needs no credential | `server.mjs:258` to `265` | Trusted-machine model stays. Pin the exact origin (below) |
| F4 | Low | Bridge token never expires until restart and is compared with plain equality | `server.mjs:62`, `265` | Use a timing-safe compare when bridge auth is next touched |
| F5 | Low | Host and Origin gates accept any loopback port. The Host pattern has no IPv6 loopback form | `server.mjs:254`, `261` | Pin scheme, host, and port to the served origin |
| F6 | Low | Google Fonts is a third-party stylesheet with no integrity pin possible | `index.html:8` to `10` | Self-host fonts before keys exist |
| F7 | Low | The confirm step shows amount and fees but never the destination | `index.html:1688` to `1731` | Blocker for #42. Show destination before signing |
| F8 | Low | CSV export quotes commas but does not neutralise spreadsheet formulas in memos | `index.html:1096` | Prefix risky cells on export |
| F9 | Low | A stored `yebente-service-addr` value can redirect bulk service fees | `index.html:1644` | Fixed address or a warned advanced setting only |
| F10 | Info | One markup sink exists: the bridge QR SVG goes in with `innerHTML` | `index.html:1168` | Safe today (see XSS section). Guard stays in tests |
| F11 | Info | GitHub Actions steps pin by mutable tag, not commit SHA | `.github/workflows/test.yml` | Pin by SHA when CI is next touched |
| F12 | Info | The LNURL resolver fetches user-pasted URLs from the bridge, loopback included | `server.mjs:224` to `248` | By design. Caps and guards bound it |

## XSS surface of the inline script

The page renders daemon and bridge data with `textContent` and
`createElement` throughout (55 `textContent` writes). Activity memos,
counterparties, failure reasons, invoice descriptions, saved address
names, and error strings all take that safe path. There is no `eval`,
no `Function` constructor, no `document.write`, and no
`insertAdjacentHTML` anywhere in the file.

Every `innerHTML` write except one assigns an empty string to clear a
list: activity (line 917), recent destinations (line 1033), the QR box
(1164), the wallet switcher (1278), and the address book (1769). The
one exception assigns the bridge QR SVG at line 1168. That SVG is
safe today for a concrete reason: the server builds it with the
vendored renderer in `lib/qr/renderer/svg-tag.js`, which emits only
fixed tags, fixed colour attributes, and numeric path data. Invoice
text becomes a QR matrix. It is never written into the SVG as text.
The server calls the renderer with a fixed margin only (`server.mjs:289`).
If a future change passes user-controlled colour or width options to
that renderer, this sink becomes an attribute-injection hole. The
guard tests in `test/browser-security.test.mjs` pin the sink list so
that change would fail loudly.

Two smaller notes. First, the CSV export at line 1096 quotes cells
that contain a comma, a quote, or a newline, but a memo starting with
`=`, `+`, `-`, or `@` survives as a live spreadsheet formula. Memos
can come from a sender. Neutralise those cells on export. Second,
the URL handling is sound: scanned and pasted payloads
route through one parser (line 1519) into text fields, amounts from a
`bitcoin:` URI land in the amount box for the user to see, and the
daemon preview stays the authority on fees. Nothing a QR code carries
runs as code.

## Bridge token model

The server mints one token per start: 24 random bytes as hex
(`server.mjs:62`). It lives only in server memory. The page fetches
it from `GET /bridge/session` at boot (line 1258), keeps it in a plain
JavaScript variable (line 725), and sends it as the
`x-ye-bridge-token` header. It is never written to `localStorage`, a
cookie, or any file. A page reload fetches a fresh copy. Rotating the
token means restarting the server. The page retries boot once on a
401 response (lines 2120 to 2123).

Three gates guard the bridge, in order (`server.mjs:254` to `265`).

1. Host gate. The `Host` header must be `localhost` or `127.0.0.1`
   with any port. A public site that rebinds its domain to this
   machine still sends its own domain as Host, so it stops here.
2. Origin gate. When a browser sends `Origin`, its hostname must be
   loopback. A website on any public origin cannot mint a session or
   drive the bridge from the visitor's browser. This is tested
   (`evil.example` gets 403, the page's own origin gets 200).
3. Token gate. Every other bridge route needs the token header. The
   custom header also forces a CORS preflight from any cross-origin
   caller, which a hostile site cannot pass.

What remains is the honest trusted-machine statement. Any process on
this machine, and any page served from any loopback port, can fetch
`/bridge/session` and then call send. The token proves "same machine",
not "this page". That is acceptable for a localhost bridge the
operator starts by hand. It is not a model to copy for hosted keys.
For #42 the origin is the hosted wallet origin itself, and keys never
leave the device, so this class of risk changes shape rather than
carrying over. While the bridge exists, tighten gate one and two to
the exact served origin: scheme, host, and the listening port. Add
the `[::1]` form if IPv6 loopback serving is ever enabled. Compare
the token with `crypto.timingSafeEqual` when bridge auth is next
edited. None of that is in this PR: it changes behaviour, so it is
recorded here instead.

## Clipboard and camera

Both are gesture-gated and fail plainly.

- Paste reads the clipboard only inside the Paste button click
  handler (line 1479). A refusal shows "Clipboard read was refused.
  Paste manually instead." Copies use the async clipboard API with a
  textarea fallback, and a failed copy says so (lines 984 to 998,
  1382 to 1393). Nothing reads the clipboard on page load, and nothing
  writes a destination to the clipboard without a click.
- Camera starts only from the Scan button (line 1995). It requests
  the rear camera video track, detects QR codes on device with
  `BarcodeDetector`, and draws frames to a local canvas for the
  fallback pass. Frames never leave the device. `stopScan` stops
  every track (line 1930) and runs on wallet switch, on panel close,
  and after a successful scan. Torch and zoom controls appear only
  when the track reports those capabilities. Unsupported browsers get
  the paste and photo fallbacks.
- QR photo import reads a user-picked file on device
  (`createImageBitmap`, then an `Image` plus canvas fallback, lines
  2076 to 2107). The object URL is revoked after use.

The header added in this PR keeps that shape: `camera=(self)` states
what the page already relies on, and microphone, geolocation, and
payment stay off. A future embedded frame gets no camera by default,
because the policy names self only. The Payment Request API and the
geolocation API are never used by this page.

## Framing and headers today

Both transports serve exactly two security headers: `nosniff` and
`Referrer-Policy: no-referrer` (`server.mjs:23`, `vercel.json:9`).
There is no `X-Frame-Options`, no CSP `frame-ancestors`, no CSP at
all, no `Permissions-Policy`, and no COOP or COEP. The page uses no
iframes, so denying framing changes no behaviour.

This PR adds `X-Frame-Options: DENY` and the `Permissions-Policy`
above to both `server.mjs` and `vercel.json`. That closes the
clickjacking path where a hostile page frames the wallet and hides
the real confirm button under a decoy. The send flow needs several
taps before money moves, which limits the damage today. Once keys
live in the browser, framing plus one tricked tap can be a theft, so
the CSP below keeps `frame-ancestors 'none'` next to the header.

HSTS belongs to the hosted transport only. The localhost server is
plain HTTP on a loopback name, which browsers treat as a secure
context and which must never carry HSTS. The hosted platform already
forces HTTPS. If HSTS is ever set in `vercel.json`, scope it to the
production host and test preview deployments first.

## Supply chain

The stance is strong and worth keeping word for word:

- `package.json` declares zero runtime and zero dev dependencies.
  `package-lock.json` is an empty lock for the root package alone.
  `npm ci` in CI installs nothing. The server imports Node built-ins
  only.
- The one vendored library is the QR encoder under `lib/qr/`
  (MIT, see `lib/qr/LICENSE`). It loads as local CommonJS files. No
  install step can swap it silently. Any future vendored update needs
  a diff review of the changed files, not a version bump.
- CI runs `actions/checkout` and `actions/setup-node` by floating
  tag (finding F11). Pinning by commit SHA is the one upgrade noted.
  Workflow permissions are already `contents: read`.
- The single exception is Google Fonts (finding F6). A stylesheet
  cannot carry an integrity hash, because the CSS varies by browser.
  So one third-party response can restyle the wallet face, and every
  visit tells Google the user's address and browser. Today that costs
  privacy and a little resilience. Under COEP it also decides whether
  isolation works at all. Self-host the two font families as `woff2`
  files from this repo, like the brand font already is, before #42.

Third-party script policy for #42, stated once: the pinned
Wavelength browser SDK is the only script that may load, from this
origin, at one exact version. Nothing else loads. No analytics, no
fonts service, no CDN copy of the SDK. If the SDK ships from a CDN,
pin it by integrity hash and self-host a fallback copy. Verify the
hash in the header tests below.

## Seed and key boundaries today

The boundary holds, and tests should keep it held:

- The page has no password field, no seed input, and no key material.
  The seed phrase appears only in help prose stating the page never
  asks for it. Unlock is a button that asks the server to sign in
  (line 1321).
- The server reads each wallet password from an operator-held file
  named by env settings such as `BRIDGE_W1_PASSWORD_FILE`
  (`server.mjs:102` to `118`). It hands the value to `wavecli` through
  the child process environment for the unlock call only (line 376).
  It never returns the value in a response, and setting names are the
  most this repo ever records.
- Bridge responses carry balances, invoices, addresses, and activity
  entries. No response shape includes a seed, a key, or a password.
- `wavecli` runs through `execFile` with argument arrays
  (`server.mjs:121`), never a shell string. Wallet ids must match the
  configured map. Amounts, invoices, and addresses are validated
  before any call. Request bodies cap at 64 KB, LNURL replies cap at
  64 KB with an 8 second timeout, and every wave call has a timeout.
- What the page does store in `localStorage` is preferences and
  address book entries: language, unit, hidden-balance choice, text
  size, wallet choice, collect threshold, accrued service balance,
  saved names and addresses. None of it is secret. Two entries carry
  integrity weight and are worth naming: the service address override
  (F9) and the accrued balance, which decides when a bulk fee leaves.
  A tampered page could rewrite either. That is one more reason the
  #42 page needs a CSP with no inline escape hatch.

The spending authority today is the bridge token, not a key. Anyone
holding it plus loopback access can send. Guard it the way the page
already does: memory only, never storage, never logs.

## Design for issue #42: headers for a page that holds keys

### Cross-origin isolation

Serve these two headers on the wallet origin, in both transports:

```text
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

With COOP `same-origin`, the page keeps its browsing context group
to itself and `crossOriginIsolated` becomes true when COEP also
holds. That unlocks `SharedArrayBuffer` and precise timers, which a
WASM wallet runtime may need for signing threads. Test what the SDK
actually requires during the spike. Do not ship isolation the runtime
does not need, and do not skip isolation it does need.

What this breaks, checked against today's page:

- Cross-origin subresources without a CORS or CORP grant stop
  loading under `require-corp`. Today's only cases are the Google
  Fonts stylesheet and font files. Font files are fetched in CORS
  mode and carry a wildcard CORS grant, so they pass. The stylesheet
  loads in no-cors mode today, so it would block. Adding
  `crossorigin="anonymous"` to that link would pass it, but the
  standing decision above is to self-host fonts and remove the
  question. Self-hosted fonts, images, and scripts are same-origin
  and unaffected.
- Cross-origin `fetch` from the page needs CORS grants from the SDK
  transport endpoints. Those endpoints must be listed one by one in
  the CSP `connect-src`. Wildcards are not acceptable on a key page.
  If an endpoint cannot grant CORS, the fallback is
  `Cross-Origin-Embedder-Policy: credentialless`, which lets no-cors
  cross-origin loads proceed without credentials. Credentialless is
  a deliberate weakening. Take it only per endpoint need, record why,
  and prefer fixing the endpoint.
- Popup flows that talk back through `window.opener` break under
  COOP. This page opens no popups. Passkey creation and unlock at
  top level are unaffected. If a future flow embeds a passkey prompt
  in a frame, it needs an explicit `publickey-credentials-get`
  permission grant, decided then, never by default.
- Camera, `BarcodeDetector`, QR photo import, and clipboard in a
  user gesture are unaffected. They need a secure context, which
  loopback HTTP and HTTPS both are.
- Browser support varies. Record a matrix in the spike branch:
  Chromium (full), Firefox (full on current releases), Safari
  (partial: COOP and COEP exist, `crossOriginIsolated` and
  `SharedArrayBuffer` lag). A browser without isolation must still
  fail closed for key operations if the SDK needs isolation, with a
  plain message, not a silently weaker wallet.

### Content security policy

Target policy for the key-holding page. Replace the single example
origin with the exact SDK transport origins. Nothing wide opens.

```text
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; worker-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; manifest-src 'self'
```

How to get there without breaking the wallet face:

1. Spike phase. Serve the same policy as
   `Content-Security-Policy-Report-Only`, with `connect-src` naming
   the spike transport origins. Move the inline script and style out
   of the HTML into same-origin files. Hash or pin each file in the
   header tests. Collect violation reports for one full Signet loop:
   create, receive, send by invoice, send on-chain, scan, photo,
   paste, export.
2. Fix every violation by removing the load or listing the exact
   origin. Never answer a violation with `unsafe-inline`,
   `unsafe-eval`, or a wildcard. `blob:` stays only where the page
   proves it needs it (photo object URLs, CSV download). Worker
   sources stay `'self'` unless the SDK spawns a worker from a blob,
   proven in the spike and recorded here.
3. Enforce phase. Serve the policy as `Content-Security-Policy`.
   Keep `X-Frame-Options: DENY` beside it for older browsers. Keep
   `Permissions-Policy` with `camera=(self)` and the rest denied.
4. The QR image in #42 should not enter through `innerHTML`. Render
   it as a blob image or with DOM namespace calls, so the one markup
   sink from F10 closes instead of moving.

Today's inline script forces `unsafe-inline` if a CSP were added
unchanged. That is why this PR adds no CSP: a policy that blesses
inline code on a page that will hold keys teaches the wrong habit
and hides the real work. The header tests below turn enforcement
into a checklist item with evidence.

### Serving both ways

- Self-hosted (`npm start`): `server.mjs` adds the headers to static
  files, `/healthz`, and every JSON response through the one
  `SECURITY_HEADERS` object. Loopback-only binding stays the default.
  The bridge remains opt-in and off by default. Never serve the
  bridge build on a public host.
- Static hosting (`vercel.json`): the same header set applies to
  `/(.*)`. Preview deployments get their own origins, which is fine
  for a static page and must never be pointed at a bridge.
- Parity rule: any header change lands in both files in the same
  commit, and `test/browser-security.test.mjs` fails if the sets
  drift. This PR follows that rule for the two headers it adds.

### Header test plan for the spike

Run these on the spike branch before enforcement, and keep the
automated rows in CI after enforcement:

| Probe | Expected |
|---|---|
| `curl -sI` page, server transport | COOP, COEP, CSP (or report-only in spike), XFO, Permissions-Policy, nosniff, Referrer-Policy all present |
| `curl -sI` page, static transport | Identical security header set |
| Browser console on the wallet origin | `crossOriginIsolated === true` where the SDK needs it |
| Load the page with fonts self-hosted | Zero failed subresource requests, zero CSP violations |
| Frame the page from a test origin | Refused in Chromium, Firefox, and Safari |
| Load a foreign script tag into a test copy | Blocked by policy, violation reported |
| Camera scan, QR photo, paste, copy, CSV export | All work under the enforced policy |
| Signet loop end to end | Create, receive, send, exit quote: no policy blocks a needed load |
| Browser without isolation support | Plain refusal for key actions, no silent downgrade |

## What must change before any browser-held key exists

In order. Each item names the finding it closes.

1. Confirmation shows the destination. Amount, destination address
   or invoice payee detail, and every fee in sats appear before the
   sign action. A scanned `bitcoin:` URI, a `lightning=` leg, and a
   pasted invoice must all show where coins will go (F7). The bridge
   page should get this too, as its own change.
2. Headers land per the design above: COOP and COEP, enforced CSP
   with no `unsafe-inline` in `script-src`, `frame-ancestors 'none'`,
   `Permissions-Policy` with camera self-only (F1, F2).
3. Script diet: the pinned SDK is the only script. Exact version,
   integrity pinned or vendored with a reviewed diff. The inline
   script and style block are gone (F1).
4. Fonts self-hosted. No third-party load remains on the wallet
   origin (F6).
5. Key storage is designed on the record: non-extractable WebCrypto
   keys in IndexedDB or the SDK documented equivalent, wrapped by a
   passkey or device gesture. No seed, password, or private key in
   `localStorage`, the DOM, URLs, or logs. Lock behaviour on tab
   background and close is stated in plain words on the page.
6. CSV export neutralises formula-leading cells (F8). The service
   fee address stops being a silent storage override (F9).
7. Fresh-eyes review of the spike build, per CONTRIBUTING, plus the
   header test plan run in real browsers.

## Go / no-go criteria for issue #42

Spike may start (Signet only, disposable funds, no real user money)
when all of these hold. Any miss is a no-go for the spike too:

- This review is merged and the two header additions are live in
  both transports with CI guards green.
- The SDK version is pinned exactly, with its transport origins
  listed by name for `connect-src` and its isolation needs recorded
  (COOP and COEP required, or the specific feature that needs it).
- The spike serves the target CSP as report-only and states how
  violations will be collected.
- The spike branch plan states that no seed or password ever enters
  page storage, and where keys will live instead.

Pilot with real funds is a no-go until every item below passes.
Any miss is a no-go, full stop:

- Enforced CSP with no `unsafe-inline` and no `unsafe-eval` in
  `script-src`; report-only soak completed with zero open violations.
- COOP `same-origin` and COEP `require-corp` live on the wallet
  origin in both transports, with `crossOriginIsolated` verified in
  every supported browser or a plain refusal where unsupported.
- Exactly one third-party script story: the pinned SDK from this
  origin or by integrity hash. Fonts self-hosted. Zero other loads.
- Confirmation screen shows destination, amount, and every fee in
  sats before signing, tested with a hostile QR payload.
- Key storage per item 5 above, reviewed in the open. The bridge
  token pattern (memory-only, short-lived, server-issued) is the
  floor for any credential the page holds, never the ceiling.
- Header test plan executed in real browsers, results recorded in
  the PR. CI guards the header set in both transports.
- Fresh-eyes security review of the exact build that ships, plus the
  stage gates in VERSIONS.md. Testnet success never auto-opens a
  mainnet pilot.

## What this PR changes, and honest limits

Changed: `X-Frame-Options: DENY` and `Permissions-Policy:
camera=(self), microphone=(), geolocation=(), payment=()` in
`server.mjs` and `vercel.json`, this note, and guard tests. Nothing
pageside moves. No behaviour changes: the page frames nothing, uses
no microphone, geolocation, or payment API, and keeps its camera.

Everything larger stays a recommendation above by design: CSP and
isolation headers need the #42 spike to measure, the destination
display is a UI change, token comparison and origin pinning touch
bridge auth, and font self-hosting ships binary files. This review
is a static read of the named files plus local server probes through
the test suite. No live Signet wallet was driven, no bridge on any
running port was touched, and no browser camera was exercised.

