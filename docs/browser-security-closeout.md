# Browser security closeout: issue #4 reconciliation

Date: 2026-12-19. Scope: assessment only. No server or page
behaviour changes here.

Issue #4 asked for a design, not wallet code. It listed four design
questions and one output. The output was a short design note in
`docs/` plus the header test plan for the spike. This note maps
every question in #4 and every go or no-go criterion in
`docs/security-review-browser.md` to what main carries today, at
base `adbd105`. Pointers name the file, symbol, or PR that decides
each row today.

Brand note: written brand is Ye₿ente. Machine identifiers stay
lowercase, for example `yebente-service-addr`. Prices are in sats
only in this note.

## Verdict

Verdict: ready to close #4 as a design issue.

Reasons:

1. Every design question in #4 is answered on the record in
   `docs/security-review-browser.md`. The note stays merged on main.
2. The header test plan in that review was carried out past design
   scope. PR #62 proved cross-origin isolation reachable on the
   self-hosted transport. PRs #66 and #68 served a report-only CSP
   with hash-pinned inline blocks on both transports.
3. Everything still open is enforcement or implementation. The
   review already routes that work to issue #42. It states that
   #42 is a no-go until its gates pass. Closing #4 approves nothing
   for #42.
4. Bridge hardening items were deferred on the record by the review
   itself. They stay future bridge slices. They are not design gaps
   in #4.

Flip to keep-open if: Stanley wants hosted COOP and COEP parity, or
the cross-browser isolation matrix, recorded under #4 instead of
under #42. Until then those proofs belong to the #42 spike and soak.
The pilot gate in #42 stays closed either way.

## Per-acceptance-point table

Status words mean: Delivered means main carries it now.
Partially delivered means the design or spike proof exists and live
enforcement or proof breadth is still open. Still open means main
does not carry it yet. Each open row names its owning issue.

### Issue #4 design questions

| # | Requirement from #4 | Status | Delivered where, or remainder owner |
|---|---|---|---|
| A1 | COOP and COEP headers for the wallet origin | Delivered | Design in the review cross-origin isolation section. Code: `SPIKE_HEADERS` in `server.mjs`. Proof: `docs/browser-spike.md`, PR #62. Headers are `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`. |
| A2 | What COOP and COEP break | Partially delivered | Break list in the review: font loads, cross-origin fetch grants, popup opener flows, camera unaffected. Measured in headless Chromium under PR #62. Remainder: Firefox and Safari matrix, physical-device camera. Owner: #42 soak. |
| A3 | A tight CSP for a page that holds keys | Delivered as design | Target policy and four-step path in the review CSP section. Interim step live: `SPIKE_CSP` in `server.mjs` and the pinned report-only policy in `vercel.json`, PRs #66 and #68. Enforced form is still open. Owner: #42 enforcement flip. |
| A4 | Third-party script policy: pinned SDK only, nothing else loads | Partially delivered | Policy stated in the review supply chain section: the pinned Wavelength browser SDK is the only script, from this origin, at one exact version. No SDK ships yet, so no version exists to pin. Owner: #42. |
| A5 | Design serves self-hosted and static hosting | Partially delivered | Parity rule in the review serving section. Live parity today: framing and permission headers on both transports, report-only CSP on both transports. Hosted COOP and COEP parity is still missing by design of the spike. Owner: #42. |
| A6 | Output: design note in `docs/` | Delivered | `docs/security-review-browser.md` on main. |
| A7 | Output: header test plan for the spike | Delivered | Test plan table in the review. Rows were executed in PR #62 and PRs #66 and #68. CI guards live in `test/browser-security.test.mjs`. |

### Findings F1 to F12 from the review, checked on main today

| ID | Finding | Status today | Where, or remainder owner |
|---|---|---|---|
| F1 | No CSP and no isolation headers | Partially delivered | Report-only CSP on both transports, spike isolation on the self-hosted transport. Enforced CSP still open. Owner: #42. |
| F2 | No framing protection | Partially delivered | `X-Frame-Options: DENY` live in `server.mjs` and `vercel.json`. `frame-ancestors 'none'` stands in the target design only. It enters with enforcement. Owner: #42. |
| F3 | Any local caller can mint a bridge session | Still open by design | Trusted-machine model stays. Exact served-origin pin is recorded in the review for the next bridge auth touch. Owner: future bridge slice. |
| F4 | Bridge token compared with plain equality | Still open | Plain comparison in `server.mjs` bridge auth today. Switch to a timing-safe compare when bridge auth is next touched. Owner: future bridge slice. |
| F5 | Host and Origin gates accept any loopback port | Still open | Loopback host check in `server.mjs` bridge auth today. Pin scheme, host, and port then. Owner: future bridge slice. |
| F6 | Google Fonts third-party stylesheet | Still open | Font links in `public/index.html` and font hosts in both policies today. Self-host fonts before keys exist. Owner: #42. |
| F7 | Confirm step never shows the destination | Still open | Confirm box in `public/index.html` shows amount and fees only today. Owner: #42 pilot gate for the browser wallet, plus its own bridge page change. |
| F8 | CSV export keeps formula-leading memos live | Still open | Cell quoting in `public/index.html` export today adds no formula prefix. Owner: future export slice. |
| F9 | Stored service address can redirect bulk fees | Still open | `yebente-service-addr` read in `public/index.html` today. Owner: future bridge slice. |
| F10 | One `innerHTML` sink takes the bridge QR SVG | Delivered as guard | Sink list pinned in `test/browser-security.test.mjs`. The #42 page must render its QR without that sink. Owner for that build: #42. |
| F11 | CI steps pinned by mutable tag | Delivered | `actions/checkout` and `actions/setup-node` now pin by commit SHA in `.github/workflows/test.yml`. This closed after the review base. |
| F12 | LNURL resolver fetches pasted URLs | Delivered as designed | Resolver stays bounded by the URL guard and caps in `server.mjs`. No action owed. |

### Spike start gates for #42 from the review

| # | Gate | Status today | Where, or remainder owner |
|---|---|---|---|
| S1 | Review merged, two header additions live in both transports, CI guards green | Delivered | `X-Frame-Options: DENY` and `Permissions-Policy` in `server.mjs` and `vercel.json`. Guards in `test/browser-security.test.mjs`. |
| S2 | SDK version pinned exactly, transport origins listed, isolation needs recorded | Still open | Isolation reachability is proven in `docs/browser-spike.md`. No SDK version or transport origin list exists yet. Owner: #42. |
| S3 | Spike serves target CSP as report-only, violations collected | Partially delivered | Report-only policy serves on both transports under `YEBENTE_SPIKE_CSP` in `server.mjs` and in `vercel.json`. It is the measured interim variant, not the exact target form. Violations were collected per flow in the PR #68 probe. Owner for the full soak: #42. |
| S4 | Spike plan states storage ban and key home | Partially delivered | Storage ban carries from the review key storage item. Key home options are stated there. The choice itself is not made. Owner: #42. |

### Pilot no-go criteria for #42 from the review

Any miss is a no-go for a pilot with real funds. All seven rows
stay open or partial today. That is the intended state. None of
them blocks closing #4 as a design issue.

| # | Pilot criterion | Status today | Remainder owner |
|---|---|---|---|
| P1 | Enforced CSP, no inline escape hatch, zero-violation soak | Still open | Tests assert no enforced CSP header exists on either transport today. Owner: #42 enforcement flip. |
| P2 | COOP and COEP live in both transports, isolation verified or refused plainly | Partially delivered | Self-hosted spike only, Chromium probe only. Hosted parity and the browser matrix and physical camera check stay open. Owner: #42. |
| P3 | One pinned SDK script story, fonts self-hosted, zero other loads | Still open | Owner: #42. Font remainder is finding F6. |
| P4 | Confirmation shows destination, amount, every fee in sats | Still open | Owner: #42 for the browser wallet. The bridge page needs the same row. See finding F7. |
| P5 | Key storage design reviewed on the record | Still open | Owner: #42. |
| P6 | Header test plan run in real browsers, CI guards both transports | Partially delivered | CI guards delivered. Real-browser rows run in Chromium so far. Owner: #42 soak. |
| P7 | Fresh-eyes review of the shipped build, stage gates pass | Still open | Owner: #42. |

The review what-must-change list maps onto rows above. Item 1 is
F7 and P4. Item 2 is F1, F2, and P1. Item 3 is A4 and P3. Item 4 is
F6 and P3. Item 5 is S4 and P5. Item 6 is F8 and F9. Item 7 is P6
and P7. No item was dropped in this mapping.

## Remainder list, routed

### To issue #42

1. Enforcement flip: serve the policy as `Content-Security-Policy`
   on both transports. The flip includes `frame-ancestors 'none'`
   and the other target directives from the review.
2. Hosted COOP and COEP parity in `vercel.json`, plus the decision
   to turn isolation on in production.
3. QR photo `img-src` `blob:` decision: list `blob:` or drop the
   fallback path. Then re-probe the fallback at zero violations.
4. Soak ends not yet measured: one successful paste read, camera
   scan flow, clipboard copy flow, and the full Signet loop under
   report-only, all at zero violations.
5. Browser matrix beyond Chromium and the physical-device camera
   check.
6. SDK pin: exact version, integrity or vendored diff, transport
   origins for `connect-src`, and its isolation needs on record.
7. Fonts self-hosted. No third-party load remains.
8. Inline blocks moved to same-origin files, per the review end
   state, or a recorded decision to keep hash pinning instead.
9. Destination shown before signing on the #42 confirm screen.
10. Key storage choice made and reviewed on the record.
11. QR rendered without the `innerHTML` sink on the #42 page.
12. Fresh-eyes review of the exact build that ships.

### Elsewhere, as future bridge slices

No issue number exists for these yet. File one when each slice is
picked up. Do not fold them into #42.

1. F7 on the bridge page: show the destination in the confirm box.
2. F8: neutralise formula-leading cells in CSV export.
3. F9: fixed service address, or a warned advanced setting only.
4. F4 and F5 with F3: timing-safe token compare and exact origin
   pinning, when bridge auth is next touched.

## Honest limits

This slice is a static read of the named docs, `server.mjs`,
`vercel.json`, `public/index.html`, and the test guards on main at
`adbd105`, plus the issue and PR records for #4, #42, #62, #66, and
#68. No browser was driven here. No spike server was started. No
bridge on any running port was touched. Live counts quoted above
come from the dated probes in `docs/browser-spike.md` and
`docs/browser-csp-spike.md`.

One pre-existing suite failure sits outside this slice. The hosted
report-only CSP hashes in `vercel.json` drifted after later page
edits. A repin fix runs separately. This slice touches neither
`public/index.html` nor `vercel.json`, so it neither causes nor
repairs that drift.
