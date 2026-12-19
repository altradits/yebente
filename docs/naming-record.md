# Naming record

Dated record for issue #6. Checked on 2026-12-19.
This note records the name decisions already in use.
It adopts no new name. It approves no rename.
Rules first: no check, no name.

## Written brand form

The written brand is Ye₿ente.
It starts with a capital Y.
The Bitcoin symbol replaces the B.
PR #47 set this form.
The PR #47 body states the written brand in the title, the wordmark, fee labels, docs, and the server log.
README.md uses it in the title Ye₿ente Wavelength.
The live preview page uses it in its title and header.

Two wallets share this written brand.
The first is the custodial starter face under altradits.com/yebente in the Altradits site repo.
The second is this self-custodial Wavelength wallet.
README.md states they are separate wallets.
Custody wording tells them apart.
The brand spelling does not change.

Issue #6 calls YeBente Wavelength a descriptive placeholder only.
That caution still stands for any future standalone launch.
Public wording says this project uses Wavelength.
It must not imply a partnership.
Issue #6 lists that as its check 3.

## Machine identifier forms

Machine forms stay lowercase.
Renaming any form below touches stored choices or local data.
The written brand never enters these forms.

- GitHub repo: altradits/yebente.
- Repo URL: github.com/altradits/yebente.
- Package name: yebente, in package.json.
- Hosted preview host: yebente.vercel.app.
- Face path on the main site: altradits.com/yebente.
- Page storage keys, by name only: yebente-address-book, yebente-collect-at, yebente-hidden, yebente-lang, yebente-service-addr, yebente-started, yebente-svc-accrued, yebente-text, yebente-unit, yebente-wallet, and the yebente-wlabel- prefix for device wallet names.
- Environment settings, names only: YEBENTE_BRIDGE, YEBENTE_SIGNET_DIR, YEBENTE_SPIKE_HEADERS.
- Local data folder: ~/.yebente-signet.
- Activity download file name: yebente-activity.csv.

## Checks required before a standalone name

Only a name meant to stand alone needs the full check.
A standalone name has its own domain and its own accounts.
The main Altradits repo AGENTS.md Names rule states the check.
It requires the .com (RDAP plus the live site).
It requires matching handles on GitHub, X, TikTok, and LinkedIn.
Nostr needs no check. The rule states keys, not names.
No check, no name. Results go in the adopting PR.

The main repo docs/brand.md states the same split.
A face name needs no availability check.
A face lives only as an altradits.com path and in-app wording.
A spin-out needs a checked name and Stanley's word.

Issue #6 states the same checks for this repo.
It adds check 3 on partnership wording, above.
Issue #6 had no comments on 2026-12-19.
No check results were recorded there before this note.

This repo has no docs/brand.md and no AGENTS.md.
That was checked in this repo on 2026-12-19.
The naming rules live in the main repo and in issue #6.

## Current live handles

Checked on 2026-12-19 by GitHub API reads, curl probes through the sandbox and direct, page fetches, the X oembed endpoint, RDAP, and DNS over HTTPS.
Control handles that exist and handles that do not exist were probed on each platform.
An HTTP 200 answer proves a page answered.
It does not prove ownership.

- github.com/altradits/yebente exists. The GitHub API shows a public repo on default branch main. Its homepage field names yebente.vercel.app.
- yebente.vercel.app resolves. It answered HTTP 200 on 2026-12-19. It serves this page in preview mode, with no bridge, no keys, and no funds.
- altradits.com/yebente resolves. It answered HTTP 200 on 2026-12-19. Its title names Ye₿ente as a free Bitcoin wallet.
- github.com/yebente exists as a GitHub user account. The GitHub API returned login yebente on 2026-12-19. Its public fields name Stanley Chege Thuita, company Freelance, and location Mombasa. Its public bio offers free coding help on real-world problems. Its public twitter_username field names stanmobitech. It shows 39 public repos, 4 followers, and 4 following. It was created on 2020-07-22. These are public API fields only. The name field matches the project owner name in the main repo rules. That does not prove who controls the account today.
- yebente.com: RDAP returned HTTP 404 on 2026-12-19. A DNS over HTTPS lookup returned status 3 (NXDOMAIN) for A and NS records on 2026-12-19. A live site probe got no answer (curl status 000). That records no registration found and no DNS records and no live site on that date. It is not a guarantee for later dates.
- X handle yebente: verified-present on 2026-12-19. The direct page returned HTTP 200 with a generic script-only shell and the title X. An existing control handle and a random nonexistent control returned the same shell. The X oembed endpoint discriminated. Yebente and the existing control returned HTTP 200 with a timeline embed naming Posts by yebente. The random nonexistent control returned HTTP 404 with a page stating the account does not exist. No profile name or bio was observable without signing in or running scripts. The owner of the handle is not identified here.
- TikTok handle yebente: inconclusive-blocked on 2026-12-19. The page returned HTTP 200 with a WAF challenge page stating Please wait. An existing control handle and a random nonexistent control returned the identical challenge page, by sandbox curl, by direct curl, and by page fetch. No handle existence is inferred from a blocked page.
- LinkedIn company page yebente: verified-absent-at-check-time on 2026-12-19. Curl returned HTTP 999 for this page and for every control. The page fetch route returned HTTP 404 for this page and for a random nonexistent control. The same route returned HTTP 200 with profile content for an existing company control. So no company page sat at this address at check time.
- LinkedIn personal page yebente: inconclusive-blocked on 2026-12-19. Curl returned HTTP 999 for this page and for every control. The page fetch route returned HTTP 999 for this page and for a random nonexistent control. The same route returned HTTP 200 with profile content for an existing personal control. A 999 answer proves a block. It does not prove absence.

Verdict on 2026-12-19: dated results now cover the .com, GitHub, X, and the LinkedIn company page.
Two checks still block a standalone adoption.
TikTok stayed blocked on every route.
The LinkedIn personal page stayed blocked with HTTP 999.
Both need a signed-in browser check before any standalone name is adopted.
Stanley decides whether issue #6 closes with those two checks still owed.

Links verified in repo files on 2026-12-19:
README.md links yebente.vercel.app.
The page footer links github.com/altradits/yebente and altradits.com.
This note claims no other cross-links.

## What stays fixed

Unless a rename decision is taken, these stay fixed:

- The written brand stays Ye₿ente.
- Machine forms stay lowercase, as listed above.
- The two wallets stay apart by custody wording.
- The descriptive Wavelength wording stays, with no partnership implication.

A standalone adoption still needs the full checks above.
Results go in the adopting PR.
A spin-out also needs Stanley's word.
Until then, no check means no new standalone name.

## Sources checked on 2026-12-19

- README.md, package.json, and vercel.json in this repo.
- public/index.html storage keys and footer links in this repo.
- server.mjs and scripts/local-signet.sh setting names in this repo.
- docs/support-operations.md storage key names in this repo.
- AGENTS.md Names rule and docs/brand.md in the main Altradits repo.
- Issue #6 and the PR #47 body in this repo, read by gh.
- Live answers listed above, by GitHub API, curl, and page fetch.
- Live handle controls on 2026-12-19, with existing and nonexistent handles, by curl, direct curl, page fetch, and the X oembed endpoint.
- RDAP and DNS over HTTPS answers for yebente.com on 2026-12-19.
