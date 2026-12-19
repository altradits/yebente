# Ethiopia pilot runbook: first private session

Dated 19 December 2026. This runbook prepares the first
private pilot session for Stanley Thuita and the Addis
Ababa circle. It uses only what exists in this repo
today. Read it once before the session day. Keep it
open during the session.

Decision first. The first session runs on Signet with
test coins only. It converts no birr. It uses no
mainnet wallet. It opens no partner account. The
research note in `docs/ethiopia-ramp.md` records the
same decision: do not pilot birr to Bitcoin conversion
in Ethiopia yet, because no authorized retail route
was found in the sources checked in December 2026.
Ask Ethiopian counsel before any birr conversion is
tried. This runbook is not legal advice.

## What stops the session before it starts

Three stop lines govern the whole runbook. They are
repeated as a checklist at the end.

Stop at Gate #3. Do not use mainnet in this session,
and do not start a mainnet pilot, until a unilateral
sweep has landed on a live VTXO and Gate #3 is closed.
Gate #3 is the v0.3 stage gate in `VERSIONS.md` and
`docs/gate3-drill-readiness.md`. The gate stays open
today. Signet only until it closes.

Never send the seed phrase or the 24 words, a password
value, a private key, a password file, a bridge token,
or wallet data files. Send none of them to any person,
page, chat, issue, or pull request. The wallet page
never asks for the seed phrase. See `docs/recovery.md`.

The Lightning address is loopback only. It works on
this machine only today. It is not a public address.
See the loopback step below and
`docs/lnurl-receive-probe.md`.

## What this session proves

This session proves handling on one operator machine:

- A fresh wallet is created. The 24 words are written
  on paper and stored offline.
- The wallet is restored from the paper words into a
  fresh data dir. The restored identity matches.
- Signet funds arrive by Lightning invoice and by
  on-chain boarding address. Balances read back.
- One wallet pays the other. The receiver scans or
  pastes the invoice. Every cost shows in sats before
  the send confirms.
- A Lightning address receives on loopback, inside
  its stated bounds, into the first wallet.

This session proves no legal path for birr conversion.
It quotes no birr price. It moves no real money. It
does not prove that a member device outside this room
runs the same stack. That check stays open. See
Honest limits at the end.

## Roles in the room

Stanley operates the machine. One circle member
watches each step and keeps the paper notes. The notes
hold amounts in sats, times, and exact error text
only. They hold no secret values.

Each member keeps their own keys on their own device.
Stanley never holds a member seed phrase, password
file, or wallet data dir. Do not run a member wallet
for them on a shared profile. Anyone who can read the
data dir and the password file can unlock that wallet.
See `docs/recovery.md`.

The two wallets in this session are operator wallets
on Stanley's machine. They prove the flow. A member
wallet on the member's own machine is the next step
after this session, done with that member present.

## Step 0. Prerequisites

Bring or confirm each item before anyone travels.

- A machine with Node 20 or newer. Check the version
  with `node --version`. The repo requires Node 20 or
  newer in `package.json`.
- Wavelength release binaries `waved` and `wavecli`,
  version 0.2.1. Verify the archive checksum against
  the release manifest before running either binary.
  See `docs/signet-quickstart.md`.
- This repo checked out. Run `npm test` once before
  the day. All tests pass except one known hosted
  hash guard, named in the pull request for this
  runbook. Do not chase that guard on session day.
- Paper, a pen, and a sealable envelope for the 24
  words. The words are written by hand, once, at
  creation. They are never typed into the page.
- A Chrome or Edge browser for camera scanning. Any
  other browser uses QR photo, Paste, or typing. See
  `docs/support-operations.md`, problem 4.
- Internet access for daemon sync and for one Signet
  faucet payout. Faucet uptime on the day is
  unverified. The spike used `https://faucet.rgbmap.org`.
  See `docs/signet-quickstart.md`.

Verify the binaries before the session. Each command
below was read from help text on the operator machine
against version 0.2.1:

```sh
node --version
wavecli --version
wavecli --help
waved --help
```

`wavecli recv --help` lists `--offchain`, `--onchain`,
`--amt`, and `--memo`. `wavecli create --help` lists
`--recover`, `--mnemonic-file`, `--wallet-password-file`,
`--seed-passphrase-file`, and `--recovery-window`.
`wavecli unlock --help` lists `--wallet-password-file`.
`getinfo`, `balance`, and `activity` need no extra
flags beyond the global network, data dir, and RPC
flags. No passkey command appears in the verified
help. Do not promise a passkey sign-in in this session.

## Step 1. Start the local stack

Run the status check first. Start only what is missing.

```sh
sh scripts/local-signet.sh status
sh scripts/local-signet.sh
```

Start is safe to re-run. It reuses daemons already
listening. It starts both Signet daemons and the
bridge. It unlocks the wallets. It prints the
localhost address to open. Stop what the script
started with `sh scripts/local-signet.sh stop`.

Open the printed address, `http://localhost:8765/`, in
the browser. The hosted page alone cannot move coins.
It has no bridge to reach. If the balance line reads
"No local wallet connected" and then "Wallet
unreachable", the bridge is not running. Choose
"Connect again" after starting the stack. See
`docs/support-operations.md`, problem 1.

Warning on a fresh machine. The start script creates
a missing wallet without showing the 24 words. The
script sends create output away from the screen. A
wallet created that way has no paper backup. Do the
manual create in Step 2 first on any fresh machine.
Use the script for restarts after manual creation.
This warning comes from the script body,
`scripts/local-signet.sh`, function `unlock_wallet`.

## Step 2. Create a wallet and back up the 24 words

Skip this step when both operator wallets already
exist and their paper backups are already stored.
Run it on a fresh machine, or for a fresh drill
wallet in its own scratch data dir.

First create the password files. Values stay on the
machine. They are never printed and never committed.

```sh
mkdir -p ~/.yebente-signet && chmod 700 ~/.yebente-signet
umask 077
openssl rand -hex 32 > ~/.yebente-signet/wallet1.pass
openssl rand -hex 32 > ~/.yebente-signet/wallet2.pass
chmod 600 ~/.yebente-signet/wallet1.pass ~/.yebente-signet/wallet2.pass
unset umask
```

Check modes with `ls -l` on the paths. Both files
must read `rw-------`. Check existence and mode only.
Never print file contents to prove a backup worked.
See `docs/recovery.md` and `docs/signet-quickstart.md`.

Start each daemon in its own terminal tab. Leave the
tabs open for the whole session.

```sh
waved --network=signet --wallet.type=lwwallet --datadir=$HOME/.yebente-signet/w1 --rpc.listenaddr=127.0.0.1:10049 --rpc.gateway.listenaddr=127.0.0.1:10051
waved --network=signet --wallet.type=lwwallet --datadir=$HOME/.yebente-signet/w2 --rpc.listenaddr=127.0.0.1:10059 --rpc.gateway.listenaddr=127.0.0.1:10061
```

Create each wallet with the shell reading its password
file. Values are never typed into chat or git.

```sh
WAVED_WALLET_PASSWORD="$(cat ~/.yebente-signet/wallet1.pass)" wavecli --network=signet --datadir=$HOME/.yebente-signet/w1 --rpcserver=127.0.0.1:10049 create
WAVED_WALLET_PASSWORD="$(cat ~/.yebente-signet/wallet2.pass)" wavecli --network=signet --datadir=$HOME/.yebente-signet/w2 --rpcserver=127.0.0.1:10059 create
```

At create, the daemon prints a 24 word mnemonic to
stderr once. Write the words on paper in order. Check
them back. Seal the paper in the envelope. Store it
offline, away from the machine. Never type the words
into the page, chat, git, or a cloud note. The page
never asks for the seed phrase. If any screen or
person asks for the words, stop. That request is the
failure case, not a recovery step.

Create can report a deadline error while creation
finishes anyway. Do not trust the exit code. Verify
with the read back commands below.

```sh
wavecli --network=signet --datadir=$HOME/.yebente-signet/w1 --rpcserver=127.0.0.1:10049 getinfo
wavecli --network=signet --datadir=$HOME/.yebente-signet/w1 --rpcserver=127.0.0.1:10049 balance
```

`getinfo` must show the wallet ready on signet. The
starting balance reads zero until funded. Note the
identity pubkey from `getinfo`. The restore proof in
Step 3 compares it digit for digit.

Then back up before funding. Stop the daemon for the
wallet. Copy the whole data dir to offline storage.
Keep the copy private. It holds macaroon files as
well as the encrypted wallet database. Back up the
password file separately, still mode 0600. Fund a
small amount first. Read the balance back. Only then
fund the session amount. See `docs/recovery.md`,
section Back up before you fund.

## Step 3. Prove restore from the paper words

Run this proof once per machine setup. Use a scratch
wallet with no funds for the proof. Path B restores
from the paper words alone. It does not need the old
password file, because create takes a password for
the recovered database.

A signet restore trial ran on 19 December 2026 and
is recorded in pull request #72 for issue #5. The
trial recovered an unfunded wallet into a fresh data
dir on the same machine. The restored identity pubkey
matched the original digit for digit. Funded balance
recovery is not proven by that trial. See Honest
limits below.

To run the proof:

1. Start a fresh daemon on an empty scratch data dir
   and a free RPC port of your choice. Use the waved
   form in Step 2 with signet and lwwallet.
2. Write the 24 words into a words file. Keep the
   file mode 0600 in a folder with mode 0700. A seed
   passphrase file is needed only when creation used
   a passphrase. The default has none.
3. Recover with the help-verified command:

```sh
wavecli create --recover --mnemonic-file <words file> --wallet-password-file <password file>
```

Add the matching `--network`, `--datadir`, and
`--rpcserver` flags for the scratch daemon. Leave
`--recovery-window` at the daemon default. The trial
found that recovery flags must stay with create.

4. Unlock the recovered wallet:

```sh
wavecli unlock --wallet-password-file <password file>
```

Add the same matching flags. Then read back `getinfo`
and `balance` as in Step 2. Let the scan finish. Read
the balance again before trusting the wallet.

5. The proof passes only when the restored identity
   pubkey matches the original. Record pass or fail
   in the session notes, with amounts in sats only.
6. Delete the words file from the machine. The paper
   copy stays offline. Stop the scratch daemon. Back
   up the new data dir and password file as in Step 2
   when the scratch wallet is kept. Delete the scratch
   wallet when it is not kept.

A backup never restored is a hope, not a backup. Do
not skip this proof before larger amounts. See
`docs/recovery.md`, Restore path B.

## Step 4. Fund small amounts on Signet

Fund through the on-chain boarding address first.
Use the page Boarding address button, or the CLI form
from `recv --help`:

```sh
wavecli recv --onchain
```

Add the matching `--network`, `--datadir`, and
`--rpcserver` flags. Send signet test coins to the
returned address from a signet faucet. The faucet in
the spike paid 50,000 sats per address per day. One
payout per address per day is the spike limit. Do not
re-request the same address on the same day. Other
faucets were down or paid the wrong network during
spike runs. Reject wrong-network coins.

Expect two balance reads. Pending in shows the amount
first while the boarding round waits. Confirmed shows
the amount after the round seals. The operator fee is
deducted when the round seals. Activity shows the
exact fee. One spike observation deducted 221 sats on
50,000 sats. Poll `balance` and wait. Do not treat
pending funds as confirmed balance. See
`docs/support-operations.md`, problem 8, and
`docs/transaction-paths.md`.

If the page shows Wallet locked, choose Unlock wallet
on the page. Sign-in reads the server-side password
file. No password prompt appears in the browser. See
problem 2 in `docs/support-operations.md`.

## Step 5. Receive three ways

Practice each receive once. Read the balance back
after each one. Switch wallets at the top of the
balance card when the step needs the other wallet.

### Receive by Lightning invoice

On the page, open Receive. Enter an amount in sats
and a memo. Choose Create invoice. The invoice shows
as text and as a QR code. It carries an expiry line
with a live countdown. Pay it before it expires. An
expired QR code dims. Ask for a fresh invoice when
one expires. Nothing is sent on an expired invoice.

The CLI form is help-verified in `recv --help`:

```sh
wavecli recv --offchain --amt 5000 --memo "workshop payment"
```

Add the matching flags. Amount is required, in sats.
Memo is optional. The command returns a BOLT-11
invoice. Receiving by invoice carries no receive fee
from Ye₿ente. The page echo states the created amount.

### Receive by on-chain address

On the page, use the Boarding address button. Or run
`wavecli recv --onchain` as in Step 4. The page warns
before the address shows: on-chain receives board
through a round, and the operator fee is deducted
when the round seals. Wait for the round. Then read
the balance and open Activity for the exact fee. A
boarding receipt takes minutes, not seconds. Nothing
in this repo shortens the round.

### Receive by Lightning address

This path exists only on loopback today. The bridge
serves one named address when two conditions hold.
The bridge is on with `YEBENTE_BRIDGE=1`. One name
is set with `YEBENTE_LNURL_USER`, for example
`YEBENTE_LNURL_USER=stan`. With no name set, no
address exists and the Receive panel shows none. A
bad name stops the server at startup. Names use
lowercase letters, digits, dot, underscore, or hyphen,
1 to 64 characters.

When enabled, the Receive panel shows the copyable
address as `name@host`, with the bridge port. Share
the full form shown on screen, port included. Payments
land in the first wallet, whatever the page selected.
Amounts run from 1 sat to 100,000 sats. Wallet 1 must
be unlocked. A locked wallet mints nothing.

State the limit plainly to the circle. The bridge
binds to this machine only. It rejects non-loopback
hosts. A public Lightning address needs a public
HTTPS host that stays online. This repo provides
none today. Do not tunnel or proxy the bridge to make
it public. Anyone who can reach the endpoint can mint
an invoice into wallet 1 inside the bounds. On
loopback, reach means this machine only. See
`docs/lnurl-receive-probe.md` and its live Signet
proof on 19 December 2026.

To try it, start a scratch bridge with the name set.
Use the documented bridge env form from
`docs/signet-quickstart.md`, plus the name setting:

```sh
YEBENTE_LNURL_USER=stan
```

Set that one variable in the bridge environment
before startup. Use a free scratch port for the trial
so the shared bridge stays untouched. Confirm the
address in the Receive panel before naming it aloud.

## Step 6. Send and scan the QR code

Pay between two wallets. Never pay a wallet its own
invoice. A self-pay can hang in settling. See the
troubleshooting list in `docs/signet-quickstart.md`.

On the paying wallet, open Send. Fill the destination
one of three ways. Camera scan needs Chrome or Edge.
Choose Scan invoice QR and point the camera at the
receiver QR code. Or choose QR photo and pick a clear
photo of the code. Or choose Paste, or type the
invoice in the destination box. Camera scanning is a
shortcut, never the only way to send. If the page
reports that camera scanning needs Chrome or Edge,
paste the invoice instead. See
`docs/support-operations.md`, problem 4.

Read the invoice info line before confirming. It
flags an expired invoice. An expired send stops at
review with plain words. Ask the sender for a fresh
invoice. Nothing is sent in that case. See problem 5
in `docs/support-operations.md`.

Enter the amount in sats when the invoice needs one.
Keep the amount at or under the confirmed balance.
Pending amounts do not count as confirmed. An amount
over the confirmed balance stops before the fee
preview. Lower the amount, or wait for pending funds
to confirm. See problem 6 in
`docs/support-operations.md`.

Review the confirmation. It shows every cost in sats
before any payment moves. Read each line aloud:

- The amount to the receiver.
- The rail fee or mining fee, named by kind.
- The Ye₿ente service fee line, itemized.
- The total outflow and the quote validity time.

Confirm only when every line is understood. The
result line then shows amount, fee, settlement, and
status. Open Activity on both wallets. Both sides
must show the payment. Read the balance back on both
wallets before the next step.

The CLI equivalents are help-verified in
`send --help`. A dry run previews without dispatching
funds:

```sh
wavecli send <invoice> --dry-run
wavecli send <invoice>
wavecli send <address> --onchain --amt 1000
```

Add the matching flags. Prefer the page for the
circle session. It shows the same costs with the
confirmation step.

## Step 7. Read the fees in sats

Say the fee rule once, plainly, before the first send.

The Ye₿ente service fee runs at a 0.25% pilot rate
inside the 1% cap. Rail plus service stays at or
under 1% of the amount. The service fee carries a
1 sat minimum inside the cap. Every send accrues its
fee on the device. Nothing is waived. Accrued fees
collect in bulk once the balance reaches the collect
threshold. The default threshold is 1,000 sats. Fees
offers presets of 500, 1,000, and 5,000 sats. See
`docs/revenue.md` and `docs/architecture.md`.

Worked examples, in sats only. A 100 sat send with
no rail fee accrues 1 sat. A 7,000 sat invoice send
with no rail fee accrues 17 sats. A 50,000 sat invoice
send with no rail fee accrues 125 sats. Each example
stays inside the cap. The confirmation shows the real
numbers for the real amount. Trust the confirmation
over this list when they differ.

Three costs sit outside that cap math. State each one
separately. Mining fees for on-chain sends are fixed
per transaction and sit outside the cap. One Signet
quote read 313 sats at 1,000 sats and at 50,000 sats.
The percentage falls as the amount rises. Boarding
fees for on-chain receives are deducted when the
round seals. Unilateral exit funding can exceed a
small balance entirely. See the fee map in
`docs/architecture.md` and `docs/transaction-paths.md`.

On Signet, held fees are expected. The default service
address is on mainnet, so an accrued balance at or
over the threshold stays held on a test wallet. The
confirmation says the fees are held for mainnet
collection. That is not a failed send. See problem 9
in `docs/support-operations.md`.

Never hide a ramp spread inside wallet fees. This
session charges no spread. It runs no conversion. Any
future separate layer must quote its own price apart
from wallet fees, before money moves. See
`docs/ethiopia-ramp.md`.

## Step 8. Close the session

1. Confirm both balances and Activity read back on
   both wallets. Note any pending item plainly.
2. Record the session notes. Keep amounts in sats,
   times, page sections, and exact error text only.
   Keep the notes private and off this repo.
3. Stop the stack with
   `sh scripts/local-signet.sh stop`. Stopping a
   daemon locks its wallet. Data persists in the
   data dirs. The next start resumes the same wallet.
4. Confirm password files still sit at mode 0600.
   Confirm the paper words stay sealed and offline.
   Confirm no words file remains on the machine from
   the restore proof.
5. Confirm no mainnet daemon ever started. Confirm
   no birr leg ran. Confirm no secret value entered
   the notes, chat, git, or any issue.

Leave the data dirs in place. Never delete a password
file for a wallet that exists. The daemon cannot
unlock without the password it was created with. See
`scripts/local-signet.sh`.

## Support route

Start on the page. The Questions section answers the
common problems. The setup guide is
`docs/signet-quickstart.md`. The support runbook is
`docs/support-operations.md`. Match the report to one
numbered problem there first. Quote the exact page
section and error text back before escalating.

For help beyond the guide, use the one monitored
route for the pilot circle: the Altradits contact
page at `https://altradits.com/contact`. Stanley
Thuita monitors it. A person answers. There are no
ticket accounts and no automatic replies. No set
reply time is promised yet. The page reads in English,
Kiswahili, and Amharic. Support replies are in English
today.

Send only safe facts: the page section, the exact
error text, the chosen wallet number, the amount in
sats when the problem concerns an amount, and the
time. Never send a seed phrase, password, private key,
password file contents, bridge token, or wallet data
files. Security problems go privately through the same
contact page. Never put them in a public issue or pull
request. See `docs/support-operations.md`.

## Stop and escalate list

Stop the step. Keep the funds where they are. Escalate
through the support route when any item below fires.
Do not work around a stop item to finish the agenda.

1. Gate #3 stop. Do not use mainnet, in any form,
   until a unilateral sweep has landed on a live VTXO
   and Gate #3 is closed. The daemon help lists an
   allow-mainnet flag for mainnet runs. Do not set it
   in this pilot. Signet only.
2. Seed sharing stop. Stop at once if any screen,
   message, or person asks for the 24 words, a password
   value, a private key, a password file, or a bridge
   token. The page never asks for the seed phrase.
   Send none of them to anyone, ever.
3. Loopback stop. Do not publish the Lightning address
   beyond this machine. Do not point a tunnel or
   reverse proxy at the bridge. Do not bind the bridge
   to a public host. The address works on this machine
   only today.
4. Birr conversion stop. Run no birr leg in this
   session. Do not pilot a team desk, a personal
   account desk, or an informal dealer. Counsel comes
   first. See `docs/ethiopia-ramp.md`.
5. Custodial shortcut stop. Never hold a member wallet,
   seed phrase, or password file on Stanley's machine
   or profile. Each member owns keys on their own
   device. Stop any step that needs shared custody.
6. Hosted page stop. The hosted site alone cannot move
   coins. Do not treat preview mode as a wallet. All
   value moves through the local bridge on this
   machine only.
7. Daemon mismatch stop. A missing tls.cert error, a
   wallet that will not ready, or a wrong-network read
   means the daemon is down or the data dir does not
   match the RPC port. Stop there. Recheck the tab,
   data dir, and port. Do not fund an unread wallet.
8. Pending funds stop. Do not spend pending in amounts
   as if confirmed. Do not re-request the faucet for
   the same address on the same day. Wait for the
   round, then read the balance back.
9. Expired or over-balance stop. Do not force an
   expired invoice or an amount over the confirmed
   balance past review. Ask for a fresh invoice. Lower
   the amount. Nothing moves on a stopped review.
10. Self-pay stop. Do not pay a wallet its own invoice.
    Always pay between two wallets. A hang in settling
    after a self-pay is a known failure shape.

## Honest limits and unverified steps

This runbook claims only what the cited bodies prove.

- Funded restore is unverified. The 19 December 2026
  trial in pull request #72 recovered an unfunded
  wallet on the same machine. Restored balance and
  VTXO recovery with funds are not proven. Seed
  passphrase restore is not proven. Restore from a
  data dir copy, path A in `docs/recovery.md`, is not
  proven by that trial.
- Same machine only. The trial used a fresh data dir
  on the new-port daemon on one machine. A new machine
  restore is unverified in this circle. Run Step 3 on
  the session machine before relying on it.
- First create by script loses the words. The start
  script hides create output. Step 2 manual create is
  required on a fresh machine. A wallet first created
  by the script alone has no paper backup. Recreate
  it manually before funding. Verified in
  `scripts/local-signet.sh`.
- No passkey flow. The verified 0.2.1 help lists no
  passkey command. Recovery rests on paper words and
  the data dir copy. Do not build a beginner flow on
  an unlisted sign-in method.
- Faucet on the day is unverified. Spike runs recorded
  one working signet faucet at 50,000 sats per address
  per day. Other faucets failed or paid the wrong
  network. Confirm funding the day before.
- Member device run is unverified. This session proves
  the operator machine with two wallets. A member
  laptop or phone end to end, with its own sync,
  camera, and storage, is not yet proven. Name it as
  the next session goal. Do not promise it today.
- Public Lightning address is unverified by design.
  No public HTTPS host exists in this repo. The
  loopback proof covers metadata, callback, invoice,
  payment, and balance on this machine only. See
  `docs/lnurl-receive-probe.md`.
- Mainnet path is staged, not rehearsed. Stages run
  in order: v0.2 Signet receive, v0.3 send and
  unilateral exit, then v0.4 private mainnet pilot.
  See `VERSIONS.md` and `docs/architecture.md`. Gate
  #3 is the v0.3 exit proof. No mainnet command in
  this runbook was run on mainnet. Do not improvise
  one in the session.
- Birr prices stay unknown. No source in the ramp
  note quotes a birr price for sats. This runbook
  quotes no fiat figure and invents no fee, partner,
  or legal claim. Birr leg costs stay unknown until a
  lawful counterparty quotes them in writing.
- Every wavecli and waved command above was verified
  against `--help` on version 0.2.1, against
  `scripts/local-signet.sh`, or against a cited doc
  that records its own help check. Page actions were
  verified against `public/index.html` and
  `docs/support-operations.md`. Any step that could
  not be verified is named unverified in this list.
  Flag new failures the same way in session notes.

## Sources

Checked for 19 December 2026. Each body was read for
this runbook.

- [docs/ethiopia-ramp.md](ethiopia-ramp.md). Issue #8
  research note. No pilot decision and staged path.
- [docs/architecture.md](architecture.md). Stage gates
  and the fee map with the 1% client cap.
- [VERSIONS.md](../VERSIONS.md). Stages v0.2 to v0.6
  and Gate #3 as the v0.3 exit proof.
- [docs/gate3-drill-readiness.md](gate3-drill-readiness.md).
  Gate #3 stays open until a sweep lands.
- [docs/recovery.md](recovery.md). Backup, restore
  path A, and restore path B from the paper words.
- [docs/signet-quickstart.md](signet-quickstart.md).
  Manual daemon, create, fund, bridge, and daily run.
- [docs/support-operations.md](support-operations.md).
  Ten likely problems and the monitored contact route.
- [docs/lnurl-receive-probe.md](lnurl-receive-probe.md).
  Loopback Lightning address receive and its limits.
- [docs/revenue.md](revenue.md). The 0.25% pilot rate
  inside the 1% cap, with exact sats math.
- [docs/transaction-paths.md](transaction-paths.md).
  Receive, send, boarding, and exit paths with costs.
- [scripts/local-signet.sh](../scripts/local-signet.sh).
  Start, status, and stop for the local Signet stack.




