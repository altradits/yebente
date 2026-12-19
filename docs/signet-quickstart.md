# Signet quickstart (v0.2 spike)

The no-cost on-ramp to this wallet: run Wavelength on signet, create a
wallet, receive test funds. No mainnet, no real money, no accounts.
Mainnet work waits for the v0.3 exit proof and the v0.4 pilot design.

## Resources

- Docs and SDK reference: https://wavelength.lightning.engineering
- Daemon, proto files, CLI guide: https://github.com/lightninglabs/wavelength
- Releases (waved and wavecli binaries): https://github.com/lightninglabs/wavelength/releases
- SDK repo with reference apps: https://github.com/lightninglabs/wavelength-sdk
  Reference web app: `apps/web-wallet-demo` in that repo.
- npm packages: `@lightninglabs/wavelength-web`,
  `@lightninglabs/wavelength-react`, `@lightninglabs/wavelength-react-native`
- Wallet site: https://wavelength.money

## 0. One-command local start (recommended)

For the two-wallet Signet setup this repo proves with, one script
starts both daemons and the bridge detached, with logs:

```sh
sh scripts/local-signet.sh           # start (safe to re-run)
sh scripts/local-signet.sh status    # what is listening
sh scripts/local-signet.sh stop      # stop what the script started
```

It reuses daemons already listening, creates wallet password
files only when they are missing (never overwrites them), unlocks
both wallets, and serves the page at http://localhost:8765/.
Wallet data and logs live in ~/.yebente-signet/. The sections
below remain the manual fallback and the reference for what the
script does.

Interfaces, newest first for our purposes: CLI (`wavecli`) for the spike,
REST/JSON for scripts, gRPC for backends, SDKs for the eventual wallet
UI, and the built-in MCP server for AI agents (last section).

## 1. Start the daemon

Download the release binary for your platform from the releases page.
Verify the archive checksum against the release manifest before running
it. Then, in its own terminal, keep it running:

```sh
waved --network=signet --wallet.type=lwwallet
```

`lwwallet` is the lightweight wallet type. The other options are
`btcwallet` (Neutrino) and `lnd`. For signet spikes, lwwallet is enough.

## 2. Create and unlock the wallet

```sh
WAVED_WALLET_PASSWORD=your_password wavecli --network=signet create
```

After every daemon restart, unlock before using anything:

```sh
WAVED_WALLET_PASSWORD=your_password wavecli --network=signet unlock
```

Password rules for this repo: use a disposable signet-only password,
pass it through the environment, never write it into git, issues, PRs,
or chat. There is nothing real at stake on signet. Discard the wallet
when the spike ends.

## 3. Verify and fund

```sh
wavecli --network=signet getinfo    # daemon status, connected to signet
wavecli --network=signet balance    # zero until funded
```

Option A, on-chain boarding address for faucet funding:

```sh
wavecli --network=signet recv --onchain
```

Send signet BTC to the returned address from a signet faucet. When it
confirms, `balance` shows the funds.

Option B, Lightning invoice to receive from another wallet or node:

```sh
wavecli --network=signet recv --offchain --amt 5000 --memo "workshop payment"
```

`--amt` is required, in satoshis. `--memo` is optional. The command
returns a BOLT-11 invoice. Pay it from a second signet wallet or a
Lightning sender, then confirm with `balance`.

Spike exit criteria (VERSIONS.md v0.2): receipt confirmed, keys stayed
on the device (check the daemon's network calls while receiving), the
recovery path tried once, results recorded in the PR whatever they are.

## Inside the wallet: the local bridge

The same journey through the wallet screens, no terminal commands
after setup. Run two daemons (wallet 2 in its own data dir):

```sh
waved --network=signet --wallet.type=lwwallet                                    # wallet 1
waved --network=signet --wallet.type=lwwallet --datadir=/tmp/.waved2 --rpc.listenaddr=127.0.0.1:10039
```

Create and unlock both wallets as in section 2. Then start this repo
with the bridge on:

```sh
YEBENTE_BRIDGE=1 WAVE_CLI=/path/to/wavecli PORT=8765 node server.mjs
```

Open http://localhost:8765. Wallet 1 and Wallet 2 switch at the top
of the balance card. Boarding address shows the receive address for
faucet funding. Receive creates a Lightning invoice. Send pays a
pasted invoice and reports amount, fee, and settlement. Activity
lists each wallet's entries.

Bridge rules, written down because they are the security model:

- Localhost only, and off unless `YEBENTE_BRIDGE=1`. The hosted site
  serves `public/` statically and has no bridge at all.
- Every bridge call needs the per-start token the server issues to
  the page it just served. Wrong host or missing token gets refused.
- Passwords never enter the browser. Wallet sign-in from the page
  reads a per-wallet server-side password file
  (`BRIDGE_W1_PASSWORD_FILE`, `BRIDGE_W2_PASSWORD_FILE`, and
  `BRIDGE_<ID>_PASSWORD_FILE` for each extra wallet, with
  `BRIDGE_PASSWORD_FILE` as a shared fallback; mode 0600, created by
  the operator). The server holds no keys and no funds. It passes
  requests to your local `wavecli` binary.
- Never run this server with the bridge on a public host.

Env knobs: `WAVE_CLI`, `BRIDGE_W1_DATADIR`, `BRIDGE_W1_RPC`,
`BRIDGE_W2_DATADIR` (default `/tmp/.waved2`), `BRIDGE_W2_RPC`
(default `127.0.0.1:10039`), `BRIDGE_W1_PASSWORD_FILE`,
`BRIDGE_W2_PASSWORD_FILE`.

More than two wallets: set `BRIDGE_WALLETS` to a comma-separated
list of extra wallet ids. Each id uses lowercase letters, digits,
`_` or `-`. The ids `wallet1` and `wallet2` always exist, so an
extra list must not repeat them. A bad list stops the server at
startup. For each extra id, set `BRIDGE_<ID>_DATADIR` and
`BRIDGE_<ID>_RPC` to point at its daemon, and
`BRIDGE_<ID>_PASSWORD_FILE` for page sign-in. `<ID>` is the id
uppercased, with `-` changed to `_`. A datadir or RPC left unset
uses the `wavecli` defaults. Example for a third wallet:

```sh
BRIDGE_WALLETS=wallet3 BRIDGE_WALLET3_DATADIR=/tmp/.waved3 BRIDGE_WALLET3_RPC=127.0.0.1:10069 BRIDGE_WALLET3_PASSWORD_FILE=$HOME/.yebente-signet/wallet3.pass YEBENTE_BRIDGE=1 WAVE_CLI=/path/to/wavecli PORT=8765 node server.mjs
```

The bridge status lists every configured wallet. The page builds
its wallet switcher from that list. An unknown wallet id gets a
404. Start each extra daemon yourself, in its own data dir and on
its own RPC port, before starting the bridge. The one-command
script still starts the two default daemons only.

## Your credentials, your machine

Wallet passwords for the earlier spike were generated inside an
agent session and never handed over. They are not recoverable, and
nothing real is lost: those wallets hold signet funds only. Use
fresh wallets whose passwords you generate and keep yourself.
Nothing below puts a password value in chat, git, or this repo.

Run this once, in your own terminal (values stay on your machine):

```sh
mkdir -p ~/.yebente-signet && chmod 700 ~/.yebente-signet
umask 077
openssl rand -hex 32 > ~/.yebente-signet/wallet1.pass
openssl rand -hex 32 > ~/.yebente-signet/wallet2.pass
chmod 600 ~/.yebente-signet/wallet1.pass ~/.yebente-signet/wallet2.pass
unset umask
```

Start both daemons, one terminal tab each, and keep them open:

```sh
BIN=/tmp/wavelength-bin/wavelength-darwin-arm64-v0.2.1
$BIN/waved --network=signet --wallet.type=lwwallet --datadir=$HOME/.yebente-signet/w1 --rpc.listenaddr=127.0.0.1:10049 --rpc.gateway.listenaddr=127.0.0.1:10051
$BIN/waved --network=signet --wallet.type=lwwallet --datadir=$HOME/.yebente-signet/w2 --rpc.listenaddr=127.0.0.1:10059 --rpc.gateway.listenaddr=127.0.0.1:10061
```

Create and unlock both wallets (the shell reads the files; values
are never printed). `create` may exit 1 with DEADLINE_EXCEEDED while
creation finishes anyway, so confirm with `getinfo` afterwards:

```sh
WAVED_WALLET_PASSWORD="$(cat ~/.yebente-signet/wallet1.pass)" $BIN/wavecli --network=signet --datadir=$HOME/.yebente-signet/w1 --rpcserver=127.0.0.1:10049 create
WAVED_WALLET_PASSWORD="$(cat ~/.yebente-signet/wallet2.pass)" $BIN/wavecli --network=signet --datadir=$HOME/.yebente-signet/w2 --rpcserver=127.0.0.1:10059 create
sleep 3
WAVED_WALLET_PASSWORD="$(cat ~/.yebente-signet/wallet1.pass)" $BIN/wavecli --network=signet --datadir=$HOME/.yebente-signet/w1 --rpcserver=127.0.0.1:10049 unlock
WAVED_WALLET_PASSWORD="$(cat ~/.yebente-signet/wallet2.pass)" $BIN/wavecli --network=signet --datadir=$HOME/.yebente-signet/w2 --rpcserver=127.0.0.1:10059 unlock
```

Any other time, the daily routine is: start both daemons, unlock
both wallets with the two commands above, start the bridge with
`BRIDGE_W1_PASSWORD_FILE` and `BRIDGE_W2_PASSWORD_FILE` pointing at
the files, open http://localhost:8765, and operate the wallets from
the page. Boarding uses the page's Boarding address button plus a
signet faucet, then wait for the round to confirm the balance.

## 4. Later stages, same commands

- `send` pays a BOLT-11 invoice or sends on-chain (v0.3).
- `activity` shows normalized payment history (v0.3 and up).
- `exit` moves funds back to the Bitcoin blockchain unilaterally.
  Proving this on signet is the v0.3 gate. No mainnet pilot before it.

## 5. MCP server (agents, signet only for now)

Wavelength ships a built-in MCP server:

```sh
wavecli mcp serve
```

Add it to the agent's MCP settings and the agent gets wallet tools
natively: check balance, generate invoices, pay invoices. The agent's
budget is its wallet balance. Settlement is final, with no chargebacks
and no human in the loop.

Repo rules for MCP: signet wallets only until the v0.4 pilot design
says otherwise. Never point an agent at a mainnet wallet without the
pilot's limits, approvals, and kill switch written down first.

## Build process: two wallets from scratch

The exact setup behind the operator-owned wallets in
`~/.yebente-signet`, from empty machine to a paid invoice through
the page. Dates, ports, and hashes are from the 2026-12-18 run.

### 0. What you need

- Wavelength v0.2.1 release binaries (`waved`, `wavecli`), commit
  `76fabd0`. Verify the archive against the release manifest before
  running it. This run used
  `/tmp/wavelength-bin/wavelength-darwin-arm64-v0.2.1`. Set `BIN` to
  your own extracted folder.
- Node 20 or newer for this repo's server.
- A signet faucet. RGBMap worked (`https://faucet.rgbmap.org`).
- Three terminal tabs: one per daemon, one for commands. Shell
  variables do not survive across tabs. Set `BIN` in every tab that
  uses it. Forgetting this fails as
  `zsh: no such file or directory: /wavecli`.

### 1. Password files (once)

See "Your credentials, your machine" above. In short: create
`wallet1.pass` and `wallet2.pass` with `openssl rand -hex 32` under
`umask 077`, directory mode 700, files mode 600. Values are never
printed, never in git, never in chat. Back the files up like any
password. Losing them loses these signet wallets only, but treat
the habit as mainnet hygiene from day one.

### 2. Start two daemons

One terminal tab each, foreground, left open:

| Wallet | Data dir | RPC port | Gateway port |
|---|---|---|---|
| Wallet 1 | `~/.yebente-signet/w1` | 10049 | 10051 |
| Wallet 2 | `~/.yebente-signet/w2` | 10059 | 10061 |

```sh
BIN=/tmp/wavelength-bin/wavelength-darwin-arm64-v0.2.1
$BIN/waved --network=signet --wallet.type=lwwallet --datadir=$HOME/.yebente-signet/w1 --rpc.listenaddr=127.0.0.1:10049 --rpc.gateway.listenaddr=127.0.0.1:10051
$BIN/waved --network=signet --wallet.type=lwwallet --datadir=$HOME/.yebente-signet/w2 --rpc.listenaddr=127.0.0.1:10059 --rpc.gateway.listenaddr=127.0.0.1:10061
```

Healthy logs show `Daemon ready`, the gRPC listener, and the HTTP
gateway listener. If `wavecli` later reports a missing `tls.cert`
in the data dir, the daemon is not running in that data dir.

### 3. Create and unlock

In the third tab (with `BIN` set again, see step 0):

```sh
WAVED_WALLET_PASSWORD="$(cat ~/.yebente-signet/w1.pass)" $BIN/wavecli --network=signet --datadir=$HOME/.yebente-signet/w1 --rpcserver=127.0.0.1:10049 create
WAVED_WALLET_PASSWORD="$(cat ~/.yebente-signet/w2.pass)" $BIN/wavecli --network=signet --datadir=$HOME/.yebente-signet/w2 --rpcserver=127.0.0.1:10059 create
sleep 3
WAVED_WALLET_PASSWORD="$(cat ~/.yebente-signet/w1.pass)" $BIN/wavecli --network=signet --datadir=$HOME/.yebente-signet/w1 --rpcserver=127.0.0.1:10049 unlock
WAVED_WALLET_PASSWORD="$(cat ~/.yebente-signet/w2.pass)" $BIN/wavecli --network=signet --datadir=$HOME/.yebente-signet/w2 --rpcserver=127.0.0.1:10059 unlock
```

Known v0.2.1 quirks: `create` can exit 1 with DEADLINE_EXCEEDED
while the daemon finishes creation anyway, and `unlock` can exit 2
while still unlocking. Do not trust exit codes here. Verify with
`getinfo`: both wallets must show `WALLET_STATE_READY` and
`server_connected: true`. This run created wallet 1 at 13:04:07 and
wallet 2 at 13:04:37 local time, both ready at block height 335715.

### 4. Board from the faucet

Get each wallet's boarding address (`recv --onchain`, or the
page's Boarding address button once the bridge runs):

```sh
$BIN/wavecli --network=signet --datadir=$HOME/.yebente-signet/w1 --rpcserver=127.0.0.1:10049 recv --onchain
curl -s -X POST https://faucet.rgbmap.org/v1/faucet -H 'Content-Type: application/json' -d '{"address":"tb1p..."}'
```

The faucet pays 50,000 signet sats per address per day. This run:

- Wallet 1: `0483cc9f27076ac8e7a1a5b1e10d5f8a4879bbdac2808ed925d70f88eb8c6090`
- Wallet 2: `7da47524789be51328e9d5ffdb6f8015a42019af575ef3caff09e2283a223d35`

Balance behaviour to expect: `pending_in_sat` becomes 50000 first
while `confirmed_sat` stays 0. Boarding UTXOs wait for a scheduled
Ark round, so confirmation takes minutes or longer, not one block.
Confirmed lands at the deposit minus the boarding/round fee
quoted at seal time (255 sats in the spike runs, 221 sats for
the operator wallets at 49,779 confirmed each,
`boarding_exit_delay` 512). Poll `balance` every 30 seconds. Do
not re-request the faucet for the same address the same day.
Other signet faucets were down or timing out during earlier runs,
and testnet3 faucets pay the wrong network. Reject those.

### 5. Start the bridge and operate the page

```sh
YEBENTE_BRIDGE=1 WAVE_CLI=$BIN/wavecli PORT=8765 BRIDGE_W1_DATADIR=$HOME/.yebente-signet/w1 BRIDGE_W1_RPC=127.0.0.1:10049 BRIDGE_W2_DATADIR=$HOME/.yebente-signet/w2 BRIDGE_W2_RPC=127.0.0.1:10059 BRIDGE_W1_PASSWORD_FILE=$HOME/.yebente-signet/wallet1.pass BRIDGE_W2_PASSWORD_FILE=$HOME/.yebente-signet/wallet2.pass node server.mjs
```

Open http://localhost:8765.
Journey through the screens: on Wallet 1, Receive, enter amount
and memo, Create invoice. The invoice shows as text and as a QR
code rendered by the bridge. Switch to Wallet 2, Send, scan the QR
with the Scan invoice QR button (Chrome or Edge camera, per-frame
detection at your camera's best resolution with tap-to-refocus,
torch and zoom controls where the device offers them, and an
enhanced-image fallback pass for dim or blurry frames; paste the
invoice text anywhere else), then Pay invoice. Ticking On-chain
address instead turns Send into a cooperative exit to a
base-chain address with an amount field (used at 10,000 sats in
the v0.3 proof). The result line
shows amount, fee, settlement, and status. Balances and Activity
refresh on both wallets. A wallet that is not ready shows an
Unlock wallet button, which signs in from the server-side
password file. No password prompt ever appears in the browser.

### 6. The daily routine (any other time)

1. Start both daemons (step 2), keep the tabs open.
2. Unlock both wallets (step 3 unlock commands, or the page button).
3. Start the bridge (step 5).
4. Open http://localhost:8765 and operate from there.

Closing a daemon tab stops that daemon and locks its wallet. Data
persists in the data dirs, so the next start resumes the same
wallet. Nothing in this routine needs a terminal after sign-in.

### Troubleshooting

- `tls.cert: no such file or directory`: daemon down, or wrong
  `--datadir` for the RPC port. Check the tab is still running.
- `/wavecli: no such file or directory`: `BIN` is unset in this
  tab. Set it again (step 0).
- `wallet_state` not `WALLET_STATE_READY`: run unlock again, wait,
  re-check with `getinfo`. Trust the state, not exit codes.
- `pending_in_sat` stuck at 50000: waiting for the scheduled
  round. The daemon log shows round registration under `ROND`.
- A send to your own invoice hangs in settling: self-pay deadlock
  (found in the CLI spike). Always pay between two wallets.
- Bridge answers 401: stale page token after a bridge restart.
  Reload the page. Bridge answers 403: Host is not localhost.
- On-chain send refused with "live VTXOs cover X of Y": in this
  build, live VTXOs must cover the amount plus 2,000 sats. Send
  a smaller amount, or use `--sweep-all` to drain every live
  VTXO to the destination.

## Exit drill (v0.3)

Two exit paths, in order. Cooperative first, because it is fast
and cheap. Unilateral second, because it must work when the
operator does not cooperate.

### Cooperative exit (page or CLI)

On the page: Send, tick On-chain address instead of invoice,
enter a base-chain address and amount, Send on-chain. The whole
selected VTXO queues for the next cooperative-leave round
(`pending_out` shows the full VTXO amount, not only the exit
amount). Change returns as a new VTXO once the round seals.
Verify by balance readback on both wallets: destination wallet
shows the amount first as `pending_in` (boarding UTXO seen),
then confirmed after its boarding round. Activity shows an EXIT
entry, PENDING until the round confirms on chain.

CLI equivalent: `wavecli send <address> --onchain --amt <sats>
--force`. The return receipt is PENDING with the exit id and
the queued VTXO outpoint.

### Unilateral unroll (CLI only, by design)

The page never offers this. Starting an unroll locks the VTXO
until the CSV contest period passes. It stays a deliberate,
typed action:

1. Pick an owned VTXO. `activity inspect <entry-id>` on a
   received payment lists VTXOs with `ours: true` and
   `source: ledger` (the materialized output). Note its id,
   which is the outpoint (`txid:vout`).
2. Plan first, always:
   `wavecli exit plan --outpoint <txid:vout>`. Read
   `can_start`, `total_funding_shortfall_sat`,
   `recommended_total_funding_sat`, and any
   `infeasibility_reason`. Fees are quoted at plan time
   (13 sat/vB in the first run) and move.
3. Fund the backing wallet. If there is a shortfall, send at
   least the recommended total to the allocated
   `funding_address` from another wallet (cooperative on-chain
   send works), then wait for that UTXO to confirm
   (`required_confirmations` in the plan, 1 in the first run).
   Re-run plan until `can_start` is true. Small VTXOs fail with
   `SWEEP_BELOW_DUST` when the tree fees would eat the sweep:
   pick a VTXO comfortably larger than the fee estimate.
   Funding to zero shortfall still does not guarantee
   `can_start`: the daemon also compares the VTXO amount with
   its recovery-tree fees at the quoted rate and can report
   `UNECONOMICAL` with no shortfall (daemon log: "Exit plan
   entry infeasible without a funding shortfall ...
   reason=uneconomical"). In the first drill run every VTXO
   from 1,000 to 70,000 sats planned below dust or uneconomical
   at 13 sat/vB, and recommended funding grew with the VTXO
   amount, so larger alone was not the fix. The 40,000 and
   70,000 sat plans still read `UNECONOMICAL` at shortfall 0
   (recommended 62,938 and 95,106, both above the VTXO amounts).
   Do not force the acknowledgement past an uneconomical
   verdict to find out: the daemon is comparing the amount
   with the tree fees, and a forced unroll can spend the VTXO
   and its fee UTXOs for a negative sweep.
4. Start the unroll:
   `wavecli exit --outpoint <txid:vout>
   --force-unroll-ack I_KNOW_WHAT_I_AM_DOING`. There is no
   destination flag: combining `--onchain-address` with the
   acknowledgement is rejected, because a unilateral exit spends
   the VTXO back to this wallet's own backing address for that
   plan. The acknowledgement string is exact and deliberate.
   Without it the command only queues cooperative leave.
   `--dry-run` validates CLI inputs only; it does not dispatch
   and does not test the daemon's economics verdict. Verify the
   VTXO is still live immediately before dispatching (a recent
   balance or inspect): dispatching on an already-spent outpoint
   returns an actor id and a generic started line, but no job
   ever appears in `exit status`.
5. Poll `wavecli exit status --outpoint <txid:vout>`. It reports
   job phase, recovery-tree progress, the CSV maturity countdown
   in blocks, a best-case block estimate, the fee breakdown, and
   the sweep txid once broadcast. Keep the daemon running.
   Restarting the daemon does not cancel the job; status stays
   queryable.
6. CSV period here is 512 blocks (`boarding_exit_delay` in
   `getinfo`). On signet at roughly 10-minute blocks that is
   about 3.5 days. The sweep lands in the backing wallet (the
   plan's funding address) only after maturity. Confirm by
   the sweep txid in `exit status` and the backing address
   balance, then move the funds onward with
   `wavecli wallet-sweep --destination <addr>` (preview;
   add `--broadcast --yes` to publish), and register the
   sweep txid.

First drill run (2026-12-18, register has the rows): plan on a
1,000 sat VTXO returned shortfall 26,486 sats and
`SWEEP_BELOW_DUST`, so no unroll started on that VTXO. Funding
of 30,000 sats to the allocated backing address was queued from
the old spike wallet the same hour. Next drill step after both
pending cooperative exits land: re-plan on the larger change
VTXO, then unroll with the acknowledgement above.

Later the same day both cooperative exits confirmed at block
335,730 (fees 244 sats and about 243; changes landed 39,535 and
19,502 sats). The 40,000 sat drill VTXO's plan reached shortfall
0 (63,477 confirmed against 62,938 recommended) and still read
`UNECONOMICAL`; that VTXO was then spent by the 70,000 sat
consolidation payment before any dispatch on it. The drill
continued on the 70,000 sat VTXO in wallet 2 and fully funded
its 95,106 sat plan: at shortfall 0 it still read
`UNECONOMICAL`. Gate #3 stays open until a sweep lands; open
questions for the Wavelength team are recorded in the register.
