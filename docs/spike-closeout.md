# Spike close-out assessment for issue #2

Date: 2026-12-19. Scope: docs only, plus one test guard.
No wallet code changed. No new daemon run was made for this
note. Amounts are signet sats.

Issue #2 is the foundation spike. Its title is "Spike: testnet wallet
creation and Lightning receipt into Ark". This note reads the issue
body and its comments against the repo, then gives one verdict per
original objective. A verdict of met needs a pointer to evidence in
the repo or in the issue comments. Anything without that pointer is
called unmet here, even when later work covers part of it.

Sources read for this note:

- Issue #2 body and all eight comments, 2026-12-18.
- `VERSIONS.md`, stage v0.2 exit criteria.
- `docs/signet-quickstart.md`, including the build process section.
- `docs/transaction-register.md`, read in full.
- `docs/recovery.md` and `test/recovery.test.mjs`.
- Git log on `origin/main`, from the foundation commits to the
  browser spike merge in PR #62.

## Original objectives

The issue body lists five steps, on testnet only:

1. Create a wallet with a passkey using the Wavelength web SDK.
2. Receive a Lightning test payment so it lands as Ark balance
   through a swap.
3. Verify from network traffic that keys never leave the device.
4. Try the recovery path once.
5. Record results in the PR whatever they are, including failures.

The body also sets the guardrails: no mainnet, no real funds, no
partner integrations, and Wavelength as the only external service.
`VERSIONS.md` stage v0.2 repeats the same exit criteria in short
form: receipt confirmed end to end, keys never leave the device
verified from network traffic, recovery path tried once, and
results recorded whatever they are.

## Verdicts

| # | Objective | Verdict |
|---|---|---|
| 1 | Passkey wallet through the web SDK | Superseded, unmet as written |
| 2 | Lightning receipt into Ark | Met |
| 3 | Keys off device, verified from traffic | Unmet |
| 4 | Recovery path tried once | Unmet |
| 5 | Results recorded, failures included | Met |
| G | Testnet only, no real funds | Met |

### 1. Passkey wallet through the web SDK: superseded, unmet as written

Wallet creation was proven, but not in the form this objective
names. The spike created wallets with `wavecli create` against a
local `waved` daemon, wallet type `lwwallet`, on signet. Sign-in
used a disposable signet password held in an env file or a
server-side password file. See the build process in
`docs/signet-quickstart.md` and commit `87777db` (PR #13).

No passkey creation is recorded anywhere in the spike evidence.
`docs/recovery.md` states the reason plainly: the verified
`wavecli` help for version 0.2.1 lists no passkey command, so the
guide offers no passkey flow. The browser SDK path is now its own
open issue, #42, "Browser SDK wallet: serve users who cannot run
waved". Its done test is a fresh browser with no local daemon
creating a wallet and receiving signet funds. That test has not
been met yet. Issue #5 also remains open for the beginner passkey
and backup story.

So the creation half is met in a substituted form. The passkey
and web SDK half is unmet as written and superseded by #42 and
#5. Closing #2 would not prove objective 1.

### 2. Lightning receipt into Ark: met

This is the core proof, and it is recorded on both sides.

- The issue comment of 2026-12-18 reports the two-wallet CLI run
  on Wavelength v0.2.1: wallet 1 created a 7,000 sat invoice,
  wallet 2 paid it offchain, and the send reached COMPLETE with
  fee 0 sats and settlement in Ark. Wallet 1 balance moved from
  49,745 to 56,745 confirmed sats. The entry reads RECV COMPLETE
  with the swap completed.
- `docs/transaction-register.md` carries the same row as its
  first entry: 12:28:56 local, 7,000 sats, CLI pre-bridge, with
  the matching payment hash on both sides. Boarding deposits of
  50,000 sats less a 255 sat fee are listed apart from it.
- Later rows repeat the proof through the wallet screens:
  bridge payments in PR #20 (commit `56d1727`), the operator
  pair first payment in PR #25 (commit `cc7bda5`), and the QR
  payment in PR #26 (commit `69e5860`). The register export
  came from the daemons' own activity records in PR #23
  (commit `0739640`).

One honest limit stays attached to this verdict. The paying
wallet was a second wallet on the same operator setup, not an
external Lightning sender. The issue comments say this plainly
and put an external send in the v0.3 gate. That limit does not
undo the receipt proof. It does mean objective 2 should not be
read as an external interoperability proof.

### 3. Keys never leave the device, verified from traffic: unmet

No traffic record exists in this repo. A search of the docs
finds only the instruction to check: `VERSIONS.md` asks for
verification from network traffic, and `docs/signet-quickstart.md`
tells the reader to check the daemon network calls while
receiving. No capture, proxy log, or call list was saved with
the spike results.

What the repo does show is structural, not observed traffic:

- The wallet database sits encrypted on the operator machine.
  `docs/recovery.md` names its path and states that neither the
  seed nor the database is ever sent to the page.
- The bridge is localhost only, off by default, and token
  gated. Passwords stay in server-side files and never enter
  the browser. See the bridge rules in
  `docs/signet-quickstart.md`.
- The server holds no keys and no funds, guarded by
  `test/foundation.test.mjs` and commit `eadcb76` (PR #11).

That evidence supports the design claim. It is not the traffic
verification the objective and the v0.2 exit criteria ask for.
This objective is therefore unmet as written. This note does
not treat architecture and issue comments as a traffic check.

### 4. Recovery path tried once: unmet

The recovery path is documented. An unfunded paper-words
restore has now been tried once on signet. It has not been tried
with a funded wallet, and that funded gap keeps this objective
unmet as written.

`docs/recovery.md` gives two help-verified restore paths: from
a data dir copy, and from the paper words with
`wavecli create --recover`. It then says a backup never restored
is a hope, not a backup, and tells the reader to run the paper
words path once on signet before relying on it. Commit
`242d078` (PR #56, issue #5) shipped that guide and the page
seed rule.

The 2026-12-19 trial in `docs/recovery.md` ran restore path B
end to end on an unfunded scratch wallet: the original data dir
was deleted, the 24 words alone recovered the wallet in a fresh
data dir, and `getinfo` showed the same identity pubkey. The
wallet was never funded, boarding address equality was not
proven, and restoring a funded wallet and its balance remains
unproven there. No register row records a funded restore run.

The lock and unlock cycle was proven many times through the
bridge, including daemon restarts back to a locked state and
sign-in from the password file. That proves unlock. It is not
the recovery path in objective 4, which means restoring wallet
state from a backup or from the words. Do not count unlock
proofs as a recovery trial.

So objective 4 is unmet as a tried-once test with funds. Its
work now sits in issue #5 and in the outstanding funded trial
the guide itself calls for.

### 5. Results recorded, failures included: met

The spike results were recorded as they happened, failures
included. The evidence is the issue comment thread plus the
docs it produced:

- Faucet failures are recorded: public signet faucets timed
  out from the spike machine before the working faucet was
  found. The quickstart build process keeps the warning to use
  a signet faucet and to reject testnet3 faucets.
- CLI quirks are recorded: `create` exiting 1 and `unlock`
  exiting 2 while the wallet still reached the ready state.
  The quickstart and the build process both tell the reader to
  trust `getinfo`, not exit codes.
- The self-pay deadlock is recorded in the issue comments and
  in the register unmatched entries, with no funds moved.
- Bridge bugs found by the proofs are recorded with their
  fixes: the send parser mishandling phase lines in PR #20,
  and daemon error objects passed as success in PR #26.
- Fees, round timing, and the spent outpoint lesson from the
  later exit drill are recorded in the register without
  smoothing them over.

Objective 5 asks for results recorded whatever they are. That
bar is met. Later v0.3 exit work also follows the same habit,
but it belongs to issue #3 and is not needed for this verdict.

### Guardrails: testnet only, no real funds: met

Every amount in the spike evidence is signet sats. Boarding
came from a signet faucet. No mainnet wallet, real funds, or
partner integration appears in the issue thread, the
quickstart, or the register. The bridge era kept the hosted
static site unchanged with no bridge, per the issue comments
and the quickstart bridge rules.

## Recommendation: keep #2 open

Recommendation: keep issue #2 open. Do not close it on the
receipt proof alone.

The spike proved its center: a self-custodial wallet can be
created on signet and can receive over Lightning into Ark
balance, with results recorded honestly. That is enough to
build on, and later stages already have. It is not enough to
call the v0.2 exit criteria met. Two of the four criteria in
`VERSIONS.md` still have no evidence in this repo: keys
verified from network traffic, and the recovery path tried
once. Objective 1 as written, passkey creation through the web
SDK, is also unmet and now lives in issues #42 and #5.

Keeping #2 open in its present wide form would duplicate #42
and #5. The narrow remainder for #2 is two recorded proofs:

1. One traffic observation during a receive, saved as a note
   in the repo, showing what the daemon sends and that no key
   material leaves the device.
2. One restore trial run to the end, either restore path in
   `docs/recovery.md`, with the balance read back and the
   result recorded, failures included.

When both proofs are recorded, #2 can close with no further
receipt work. The passkey and web SDK creation test should
close or stay open under #42, not under #2. The beginner
recovery story should close or stay open under #5. If the
owner prefers a different bar, such as accepting the bridge
architecture in place of a traffic observation, that decision
should be written on #2 before it closes. Until then, the
honest verdict is keep open.

## Honest limits of this assessment

- This note is a repo read, not a fresh spike run. It adds no
  new traffic capture and no restore trial.
- Issue comments are treated as evidence only where the
  register, the quickstart, or a commit corroborates them.
- Later work past the spike, such as the v0.3 exit drill in
  issue #3, is cited only where it repeats or explains a
  spike proof. It does not change any verdict above.
