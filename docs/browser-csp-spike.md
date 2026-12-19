# Browser CSP spike: report-only policy pinning inline blocks

Dated probe for issue #42, following docs/browser-spike.md and the
header design in docs/security-review-browser.md. Question: can a CSP
without `unsafe-inline` cover today's page, where the inline script
and style blocks are pinned by hash instead?

## The switch

`YEBENTE_SPIKE_CSP=1` makes `server.mjs` compute SHA-256 hashes
(base64) of the inline `<script>` and `<style>` blocks in
`public/index.html` at startup. Static document responses (`.html`
files) then carry one extra header:

```text
Content-Security-Policy-Report-Only: default-src 'self'; script-src 'sha256-rLvINb4XVexMUHQ+GtS7pzUFnc8ypZk9xpsEaB6Iqxk='; style-src 'self' 'sha256-tU193sK9lTtiphY3LxtB6/ePi6lrCMn9xGRgjBltcPI='; img-src 'self' data:; font-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; connect-src 'self'
```

Notes on the shape:

- `script-src` lists only the computed hash. The page loads no
  external script, so no `'self'` is needed there.
- `style-src` lists `'self'` plus the computed hash.
- The hashes above are a snapshot from this probe. Startup
  recomputes them from the page on every start, so a page edit
  never leaves a stale hash behind.
- The flag is off by default. The shipped page and headers are
  unchanged while it is off, and nothing is enforced: the header is
  report-only. The hosted transport (`vercel.json`) does not set
  this header; the spike covers the self-hosted server only.

Run it locally with the usual bridge environment plus the flag, then
check:

    curl -sI http://localhost:8767/ | grep -i content-security

## Live proof (2026-12-19, headless Chrome on macOS, via CDP)

Setup: the spike server on its own port (8767) with the usual bridge
environment and `YEBENTE_SPIKE_CSP=1`. The COOP and COEP flag stayed
off, so this run measures CSP alone. The page was loaded in headless
Chrome and every console and security log message was collected. The
spike server stopped after the probe.

Counts:

- CSP violation messages: 2. Both are report-only log lines, so
  nothing was blocked and no request failed.
- `script-src` violations: 0. The inline script hash is accepted by
  the browser, and the page boots (the connect panel renders).
- Inline style block violations: 0. The style block hash is
  accepted by the browser.
- `style-src` violations: 2. First, the Google Fonts stylesheet
  (`fonts.googleapis.com`) is not listed in `style-src`. Second,
  one inline style attribute on the page (`style="margin-top: 0;"`)
  needs either `'unsafe-hashes'` with its hash or removal.
- `default-src`, `img-src`, `font-src`, and `connect-src`
  violations: 0 on page load.
- Body font check: Plus Jakarta Sans reads loaded. JetBrains Mono
  reads false; that family is not exercised by visible text in the
  probe, so that one result is inconclusive, as in
  docs/browser-spike.md.
- `crossOriginIsolated` reads false in this run, because the COOP
  and COEP flag was off by design.

## Path to enforcement

1. Hash maintenance is automatic on the self-hosted transport:
   hashes recompute from `public/index.html` at every startup, and
   the header tests recompute them from the same file and compare.
2. Hosted parity is the open transport work. Static hosting cannot
   compute hashes at startup. Either compute the hashes at
   build time and pin the header values (with tests comparing them
   against the page), or move the inline script and style into
   same-origin files and serve `script-src 'self'` with
   `style-src 'self'`. The security review prefers external files
   as the end state.
3. Fix the two measured `style-src` violations before enforcing:
   list `https://fonts.googleapis.com` in `style-src`, or better,
   self-host the fonts per finding F6 in the security review. Move
   the one style attribute into the style block.
4. Flows this page-load probe did not exercise still need a
   report-only pass: camera scan, QR photo import, paste, copy,
   and CSV export. From a code read, QR photo import uses a blob
   object URL, which the probed `img-src 'self' data:` does not
   list. Expect an `img-src` decision there.
5. Enforcement means serving the same policy as
   `Content-Security-Policy` after a zero-violation soak over the
   full Signet loop, combined with the COOP and COEP headers from
   docs/browser-spike.md.

## Verdict

The report-only gate passes for the hashed blocks on the self-hosted
transport: hash pinning replaces `unsafe-inline` for the inline
script and the inline style block. Enforcement stays blocked on the
two `style-src` items above, hosted parity, and the unexercised
flows. This spike does not approve issue #42. Recommendation: keep
the flag off in production until enforcement is decided here.

## Enforcement preparation (2026-12-19, follow-up probe)

This section records the preparation slice for issue #42. It fixes
the two measured `style-src` violations, adds hosted parity in
report-only form, and exercises three flows past page load. No
enforced header was switched on anywhere. The policy stays
report-only on both transports, and the enforcement flip stays
Stanley's decision.

Fixes:

1. The one inline style attribute (`style="margin-top: 0;"` on the
   Send panel button row) became a class. The page style block now
   defines `.row-btns.flush` with the same margin, and the element
   carries `row-btns flush`. Layout is unchanged: the two-class
   rule outranks the base one-class rule the same way the inline
   attribute did. The page carries no style attribute now.
2. `style-src` now lists `https://fonts.googleapis.com`, for the
   Google Fonts stylesheet. `script-src` stays hash-only. There is
   no `unsafe-inline` and no `unsafe-eval` in either policy.

Hosted parity:

- `vercel.json` now serves the same report-only policy on the page
  routes (`/` and `/index.html`), with hashes computed from the
  current `public/index.html`. The script hash is unchanged. The
  style hash changed because the style block gained one rule.
- A drift guard test recomputes both hashes from the page and
  asserts the hosted values match exactly, asserts no enforced
  `Content-Security-Policy` header exists in `vercel.json`, and
  asserts neither policy carries `unsafe-inline` or `unsafe-eval`.
  A page edit that changes an inline block without updating the
  pinned header fails the test suite.
- The self-hosted spike still recomputes hashes at startup, so the
  two transports now carry the same policy shape: startup-computed
  on the server, pinned and test-checked on the hosted side.

Current policy, both transports:

```text
Content-Security-Policy-Report-Only: default-src 'self'; script-src 'sha256-rLvINb4XVexMUHQ+GtS7pzUFnc8ypZk9xpsEaB6Iqxk='; style-src 'self' 'sha256-3eFkDn8Xwo2sjQ0ZSkf6lshm+pRJcICXSp7VNPezK74=' https://fonts.googleapis.com; img-src 'self' data:; font-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; connect-src 'self'
```

Flow probe (2026-12-19, headless Chrome via CDP, own spike server
on port 8768 with `YEBENTE_SPIKE_CSP=1` and the usual bridge
environment; the shared bridge on port 8765 answered health checks
before and after and was not touched; the spike server stopped
after the probe):

- Page load: 0 CSP violations. Both earlier `style-src` violations
  are gone. The fonts stylesheet loads under the new `style-src`,
  and no style attribute remains to report.
- QR photo import, primary path: 0 CSP violations. A real QR PNG
  went through the file input, the bitmap decode path read it, and
  the payload landed in the Send box.
- QR photo import, fallback path: 1 `img-src` violation. With the
  bitmap path forced to fail in the harness, the page fallback
  loads the photo through a `blob:` object URL into an image
  element. The current `img-src 'self' data:` does not list
  `blob:`. Report-only logging let the load proceed and the QR
  still decoded. Under an enforced policy this fallback would
  break. This was the expected suspect from the code read, and it
  is now measured.
- Paste flow: 0 CSP violations. The Paste button handler ran and
  showed its refusal message, so the flow code executed. The
  clipboard read itself was refused by the headless browser even
  with a CDP permission grant, so a successful clipboard read was
  not observed in this probe. The handler is DOM-only after the
  read and loads nothing.
- CSV download: 0 CSP violations. The Export CSV button built the
  blob and clicked its download anchor. An anchor download is not
  an image, script, or style load, so the policy does not reach it.

Remaining enforcement blockers:

1. The QR photo fallback needs a decision: list `blob:` in
   `img-src`, or drop the fallback and rely on the bitmap path
   with the existing paste message. Listing `blob:` widens the
   policy for every image on the page, so dropping the fallback
   is the narrower read. Either way, this needs a zero-violation
   re-probe of the fallback before enforcement.
2. The paste flow still needs one successful clipboard read under
   report-only, on a desktop browser with a real focus and grant
   path. The headless refusal above is a probe limit, not a
   policy finding.
3. Camera scan and clipboard copy were not exercised in this
   probe. They load nothing new by code read, but the full Signet
   loop soak still owes one report-only pass over them.
4. Enforcement itself: serve the policy as
   `Content-Security-Policy` on both transports after the items
   above reach zero, combined with the COOP and COEP headers from
   docs/browser-spike.md. That flip is Stanley's decision.

Verdict: keep issue #42 open. The two `style-src` fixes and hosted
report-only parity are done and test-guarded, and page load, QR
photo primary, paste, and CSV measured zero CSP violations. The
QR fallback `img-src` blocker, the unobserved successful paste
read, and the unexercised camera and copy flows keep enforcement
blocked. Recommendation: keep every CSP header report-only until
Stanley decides the fallback question and the flip.
