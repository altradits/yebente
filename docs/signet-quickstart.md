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
