# Contributing to Yebente Wavelength

This wallet will handle real Bitcoin for people who are new to it. It is run the way Bitcoin Core is run: anyone may propose a change, every change is reviewed in the open before it is merged, and only reviewed merges by the maintainer reach a release. Today there is one maintainer (Stanley Thuita, @altradits).

## Running locally

- **Node.js 20 or newer**, then `npm install`. The foundation has no dependencies at all.
- `npm start` serves the landing page on http://localhost:8651.
- `npm test` runs the full suite. Run it before pushing. CI runs the same command.

### Preview your change before merging

Contributors see their own work the same way the maintainer does: locally first, then on the pull request.

1. Start the server on your branch: `npm start`. Use another port with `PORT=8765 npm start` if 8651 is taken.
2. Open http://localhost:8651/ in your browser (or your chosen port). The Wavelength symbol and foundation status should render.
3. Check http://localhost:8651/healthz returns `ok`. If it does not answer, the server did not start; read its terminal output.
4. Run `npm test` and make sure the suite is green.
5. Push your branch and open the PR. Once the repo is connected to Vercel, a preview deployment link appears on the PR automatically. Until then, say in your PR description that you previewed locally, with the port you used.
6. Stop the server with Ctrl+C when done. Nothing to clean up: the foundation server writes no files.

That preview is the same landing, symbol, and headers the tests exercise, so what you saw locally is what reviewers see.

## Before you write code

1. Look for an existing issue. If there is none, open one: describe the problem, not the solution. One issue per change; it closes when the work is finished, not on the first PR. Issues carry a stage label (see VERSIONS.md). Start at the lowest stage that fits your change.
2. For anything that touches keys, custody, fees, or public endpoints, get a Concept ACK on the issue first. Big changes without agreement on the idea waste everyone's time.
3. Security problems never go in issues or PRs. Contact the maintainer privately: see the Altradits site contact page.

## The standing rules

- **Never custody.** No code in this repo may hold user keys or user coins, in a ledger or anywhere else. Keys live on the user's device. If a design needs the server to hold value, it belongs in a different product, not here.
- **Wavelength only.** No partners and no other integrations, in Kenya or anywhere else. No payment partner, exchange, mobile money, card, mail, or data provider code enters this repo. The wallet talks to Wavelength and to Bitcoin. Fiat ramps are team-operated layers outside this codebase, never embedded integrations.
- **No node-dependent money movement.** This wallet does not settle through anyone's Lightning node. Wavelength's operator and swaps are the rail. Code that needs a node macaroon does not belong here.
- **Smallest slice first.** Stages run cheapest and safest first: testnet before mainnet, receive before send, exit proof before pilot. See VERSIONS.md for entry and exit criteria per stage.
- **One topic per PR.** Refactors separate from behaviour changes.
- **Tests:** every bug fix comes with a test that fails without the fix. Every new behaviour has a test. `npm test` before pushing, every time.
- **Dependencies:** as few as possible, exact versions only, pinned by lockfile. A new dependency needs its own justification in the PR.
- **Money in sats only.** Every price, fee, and limit in code, copy, and UI is denominated in sats. No fiat symbols anywhere.
- **Client cost capped at 1%.** The total a client pays per transaction (rail fee plus Yebente service fee) never exceeds 1%, itemized in sats before sending. No hidden spread. See VERSIONS.md v0.4.
- **Honest language.** Public text uses short sentences and no em-dashes. This project uses Wavelength. It is not a Lightning Labs product or partner program, and copy must never imply otherwise.
- **Never commit** secrets, seed phrases, keys, or anything from a real wallet. Testnet material is disposable, but seeds and keys still never enter git.

## The pull request

- Fill in the template: why, what changes, security and custody, how it was tested.
- Answer every review comment, by changing the code or by explaining why not.
- Rebase on main if it falls behind. A PR that changes after review needs the changed parts reviewed again.
- Review terms follow Bitcoin Core: Concept ACK, Approach ACK, utACK and tested ACK name the commit reviewed (first 7+ characters), NACK always with reasons.

## Merging

The maintainer merges when CI is green, the stage's exit criteria are met, and reviews are answered. For key handling, browser security headers, or fee changes, the review gets a fresh-eyes pass: ideally hours after the work was finished, not straight after.

## License

By contributing you agree that your work is released under the MIT license in LICENSE.
