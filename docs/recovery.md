# Recovery: back up and restore a Ye₿ente wallet

This note is for the lwwallet based Ye₿ente wallets in this repo.
It covers the operator Signet wallets and the same habits for any
wallet a user creates with this daemon. Amounts are in sats here.
Test coins only for now. Treat the backup habit as the real one:
the coins at stake change, the steps do not.

Every command below was checked with `wavecli --help` on this
machine against `wavecli` version 0.2.1. Nothing here needs a
passkey. The verified help lists no passkey command, so this note
does not offer one. Do not build a beginner flow on a sign-in
method the daemon has not shown.

## Where the seed lives

`wavecli create` generates a 24 word aezeed mnemonic. The daemon
prints it to stderr once, so the owner can record it offline. It
creates the wallet database encrypted under the wallet password.
On this machine the encrypted database sits at
`<datadir>/data/signet/wallet.db` for Signet (file names listed,
contents never read for this note).

Data dirs in this repo:

- Default for a new wallet: `~/.waved`, so the wallet database is
  at `~/.waved/data/signet/wallet.db` on Signet.
- Wallet 1 (operator): `~/.yebente-signet/w1`.
- Wallet 2 (operator): `~/.yebente-signet/w2`.

The mnemonic on paper is the portable copy of the seed. The
encrypted database in the data dir is the working copy. Neither
copy is ever sent to the page. The page never asks for the seed
phrase, and it must stay that way.

## Wallet password files

Passwords live in files only the owner holds. Setting names and
paths only, never values, in chat, git, issues, or this repo:

- Wallet 1: `~/.yebente-signet/wallet1.pass`, mode 0600.
- Wallet 2: `~/.yebente-signet/wallet2.pass`, mode 0600.
- Parent folder `~/.yebente-signet`: mode 0700.

Modes on this machine check out: both password files are
`rw-------`. Check yours with `ls -l` on the path. Never print
the file contents to prove a backup worked.

The bridge reads these files server side through
`BRIDGE_W1_PASSWORD_FILE` and `BRIDGE_W2_PASSWORD_FILE`. No
password prompt ever appears in the browser.

## Back up before you fund

Do all of this before the first test coins arrive. A wallet with
no backup and real coins in it is a wallet waiting to be lost.

1. At `create`, record the 24 words on paper from the stderr
   output. Check the words back in order. Store the paper
   offline, away from the machine. Never type the words into
   the page, chat, git, or a cloud note.
2. Confirm the wallet is ready and note the network:
   `wavecli getinfo` with the same `--network`, `--datadir`, and
   `--rpcserver` flags the daemon uses. Repeat with `balance`
   to see the starting balance in sats.
3. Stop the daemon for this wallet. Then copy the whole data
   dir to offline storage. A stopped daemon means no database
   file changes under the copy.
4. Keep the copy private. The folder holds macaroon files as
   well as the encrypted wallet database. Treat the whole copy
   like a key.
5. Back up the password file separately, still mode 0600. The
   data dir copy is encrypted under this password. A copy with
   no password is a locked box with no key.
6. If a seed passphrase was used at creation, store that record
   with the paper words, kept apart from the password file.
   The passphrase is optional at creation. If none was used,
   there is nothing extra to store.
7. Fund a small amount first. Check `balance` again. Only then
   fund the amount the wallet is for.

Two recovery paths follow from these backups. The data dir copy
plus its password file restores the same wallet. The paper words
plus a fresh daemon restore the wallet state from the seed.

## Restore path A: from the data dir copy

Use this when the machine is gone or replaced but the offline
copy survived.

1. Put the backed up data dir in place at the path the new
   daemon will use. Keep folder mode 0700.
2. Start the daemon for that data dir as in
   [signet-quickstart.md](signet-quickstart.md). Keep the same
   network and RPC port choices as the backup.
3. Unlock from the password file. Nothing is typed into the
   page:
   `wavecli unlock --wallet-password-file <password file>`
   with the matching `--network`, `--datadir`, and
   `--rpcserver` flags.
4. Verify before trusting it: `wavecli getinfo` must show the
   wallet ready and the right network. Then `wavecli balance`
   must show the expected sats.

If the balance does not match, stop and recheck the data dir
path and network. Do not fund a wallet whose balance you have
not read back.

## Restore path B: from the paper words

Use this when the data dir copy is lost but the paper words
survived. This path needs the words. It does not need the old
password file, because `create` takes a wallet password for
the recovered wallet database.

1. Start a fresh daemon with an empty data dir, as in
   [signet-quickstart.md](signet-quickstart.md).
2. Write the 24 words into a file that holds only the words.
   Keep that file mode 0600 in a folder with mode 0700. If a
   seed passphrase was used at creation, put it in its own
   file the same way and pass `--seed-passphrase-file`.
3. Import the words and recover Ark wallet state:
   `wavecli create --recover --mnemonic-file <words file> --wallet-password-file <password file>`
   with the matching `--network`, `--datadir`, and
   `--rpcserver` flags. Leave `--recovery-window` at the
   daemon default. It sets how many key indexes the scan
   covers per family. Change it only when you know why.
4. Unlock the recovered wallet:
   `wavecli unlock --wallet-password-file <password file>`.
5. Verify with `getinfo`, then `balance`. Let the scan finish
   and check the balance again before funding or spending.
6. Delete the words file from the machine. The paper copy
   stays offline. The daemon now holds the working copy again
   in the new data dir, encrypted under the password file you
   supplied. Back up the new data dir and password file as in
   the backup steps above.

`create` can be slow to answer while the daemon works. Trust
the `getinfo` wallet state and the read back balance, not the
exit code alone. The Signet run recorded the same quirk for
plain creation.

## Restore trial: 2026-12-19 (path B on signet)

One restore trial was run on this machine with `wavecli` 0.2.1
(commit `76fabd0`), signet, `lwwallet`:

1. A scratch wallet was created in a scratch data dir under
   `/tmp/ye-recovery-trial` (RPC port 10069). The wallet password
   sat in a mode 0600 file. Its value was never shown.
2. `getinfo` showed `WALLET_STATE_READY` on signet. The identity
   pubkey was
   `03781fea9cce96b418a43932123c2901fef6f757e860923add5e6d048dd67a440c`.
   The wallet was not funded. No faucet call was made.
3. The 24 words were taken from the numbered stderr list at
   creation, in order, into a mode 0600 file. In the trial
   harness only, the same words were checked against the
   machine-readable form of the words that the CLI can include
   in its JSON reply on request. The two matched exactly.
   That check is not a beginner step and is not needed again.
4. The original data dir was then deleted. Only the words file
   remained, standing in for the paper copy. This was the same
   machine, so read it as a new data dir, not as new machine
   proof.
5. A fresh daemon was started on a fresh data dir (RPC port
   10079) with a new password file. Recovery ran in the
   documented flag order:
   `wavecli create --recover --mnemonic-file <words file> --wallet-password-file <password file>`
   with `--network=signet` and the new `--datadir` and
   `--rpcserver`. Keep `create` before its flags. Putting the
   recovery flags before `create` made the daemon reject the
   words file in an early attempt.
6. The create call reported `DEADLINE_EXCEEDED`. That is the
   known v0.2.1 quirk from the quickstart. Creation finished
   anyway. After unlock, `getinfo` showed `WALLET_STATE_READY`
   on signet at block height 335892. The identity pubkey was
   the same pubkey as step 2, digit for digit.
7. `recv --onchain` on the restored wallet issued boarding
   address
   `tb1peddmd649dgflsynxryfpj4ukhek3snff5lmwcsvweqmp0xd946yq0l6f99`.
   The original wallet boarding output was empty in this run,
   so boarding address equality was not proven here.

Trial outcome: same identity_pubkey recovered from the words alone.

For a beginner, this path is still terminal work. The words
arrive as a numbered list on stderr, not on the page. The page
never takes the seed, by design. The beginner must copy 24
words in order, stay calm through exit code noise, and trust
the `getinfo` readback. That is a research finding, not a
finished beginner flow. No passkey step exists in the verified
`wavecli` 0.2.1 help.

Not proven by this trial: restoring a funded wallet and its
balance, boarding address equality, a seed passphrase restore,
restore path A from a data dir copy, and anything on mainnet.
Both scratch daemons were stopped after the trial and the
scratch dir was removed, secrets first. The shared operator
wallets were not touched.

## What is not recoverable

Plain words, because these cases have no fix:

- Lost paper words and lost data dir: the wallet is lost. No
  operator, page, or server here can recover it. The server
  holds no keys and no coins. On test networks today, that
  means lost test coins. Before any real coins, it would mean
  real lost sats.
- Lost paper words, kept data dir, lost password: the encrypted
  database cannot be opened. The verified help lists no
  password reset command. Keep the password file backed up.
- Lost phone or lost machine, kept paper words: use restore
  path B. The words are the recovery. Nothing else is.
- Lost passkey: there is no verified passkey flow to lose
  access through. Recovery rests on the paper words and the
  data dir copy. A future passkey layer must sit on top of
  these backups, not instead of them.
- Shared device: anyone who can read the data dir and the
  password file can unlock the wallet. Anyone who can use the
  unlocked page or bridge can operate it. Keep the device
  locked, the folder at mode 0700, and the files at mode 0600.
  Do not run these wallets for others on a shared profile.

A backup you have never restored is a hope, not a backup. Path
B now has one signet trial behind it (see the 2026-12-19 trial
above). Still run it once with a test wallet of your own before
relying on it with larger amounts.

## If the operator is gone: self-help exit

Losing the operator is a different problem from losing the
wallet. The seed and data dir still open the wallet, and the
unilateral exit path closes VTXOs with no operator. That path
is slow and priced to the whole closure tree, so small amounts
can cost more to rescue than they hold. Read the map and the
drill before you need it:
[transaction-paths.md](transaction-paths.md), and the exit
drill in [signet-quickstart.md](signet-quickstart.md).

Verified commands for that path, help read on this machine:
`wavecli exit plan` previews the funding a self-help exit
needs. `wavecli exit` with the exact acknowledgement starts
the unroll. `wavecli exit status` follows the job to the
sweep. Once the sweep lands in the backing wallet,
`wavecli wallet-sweep` previews moving it onward. The page
does not offer the unroll. It stays a deliberate terminal act.

## Beginner checklist

In short sentences, for the first wallet:

1. Create the wallet. Write the 24 words on paper.
2. Put the paper offline. Keep it away from the machine.
3. Check the password file is mode 0600.
4. Stop the daemon. Copy the data dir offline.
5. Fund a small amount. Read the balance back.
6. Know the two restore paths before the big amount.

The page never asks for the seed phrase. If any screen, message,
or person asks for the words or the password value, stop. That
request is the failure case, not a step in recovery.
