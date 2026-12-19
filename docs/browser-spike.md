# Browser spike: cross-origin isolation reachable

Dated probe for issue #42, following the header test plan in
docs/security-review-browser.md. Question: can this page run cross-origin
isolated (COOP plus COEP) without breaking the bridge wallet, before any
browser-held key work is considered?

## The switch

`YEBENTE_SPIKE_HEADERS=1` adds two headers to every server.mjs response
(static files and JSON alike):

- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Embedder-Policy: require-corp`

The flag is off by default. The shipped page is unchanged while it is off.
The hosted transport (vercel.json) does not set these headers; the spike
covers the self-hosted server transport only.

Run it locally with the usual bridge environment plus the flag, then check:

    curl -sI http://localhost:8766/ | grep -i cross-origin

## Live proof (2026-12-19, headless Chrome on macOS)

- Response headers carry COOP `same-origin` and COEP `require-corp`.
- `window.crossOriginIsolated` reads true on the loaded page.
- `BarcodeDetector` is present as a function under isolation.
- `/bridge/status` answers over the bridge with both wallets ready, and
  the wallet switcher renders both labels.
- The body webfont (Plus Jakarta Sans, loaded from Google Fonts) reports
  loaded under COEP in this browser. A second family check (JetBrains
  Mono) read false; that family is not exercised by visible text in the
  probe, so that one result is inconclusive rather than a block.

## Verdict

The header gate passes on the self-hosted transport: isolation is
reachable and the bridge page keeps working under it. This does not
approve issue #42. Still open before any browser-held key work:

- Hosted transport parity (the same headers served from vercel.json).
- An enforced CSP without `unsafe-inline`. The page still relies on one
  inline script and inline styles, which is the larger known work item
  from the security review.
- A physical-device camera check (the probe above is headless).
- A browser matrix beyond Chromium for isolation behaviour.

Recommendation: keep the flag off in production until the #42 spike
decides enforcement, and treat this note as the recorded header proof.
The CSP report-only step is recorded in docs/browser-csp-spike.md.
