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
  (`BRIDGE_W1_PASSWORD_FILE`, `BRIDGE_W2_PASSWORD_FILE`, with
  `BRIDGE_PASSWORD_FILE` as a shared fallback; mode 0600, created by
  the operator). The server holds no keys and no funds. It passes
  requests to your local `wavecli` binary.
- Never run this server with the bridge on a public host.

Env knobs: `WAVE_CLI`, `BRIDGE_W1_DATADIR`, `BRIDGE_W1_RPC`,
`BRIDGE_W2_DATADIR` (default `/tmp/.waved2`), `BRIDGE_W2_RPC`
(default `127.0.0.1:10039`), `BRIDGE_W1_PASSWORD_FILE`,
`BRIDGE_W2_PASSWORD_FILE`.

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
