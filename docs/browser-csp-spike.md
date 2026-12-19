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
