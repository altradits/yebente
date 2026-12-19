# Ye₿ente Wavelength

<p><img src="public/wavelength.svg" alt="Wavelength symbol" width="72"></p>

A self-custodial Bitcoin wallet built on Wavelength. Built on Wavelength, an Ark-based system with Lightning interoperability from Lightning Labs.

**Live site:** [yebente.vercel.app](https://yebente.vercel.app/), served statically from `public/`. The hosted page runs in preview mode: no bridge, no keys, no funds. The working wallet (balance, receive, send, activity, sign-in) runs through the local bridge on your own machine. See Status and Run it below.

This is a separate wallet from the custodial Ye₿ente starter wallet that runs in the Altradits site repo. This one never holds user keys or coins. The user keeps their keys on their own device, and Bitcoin can exit to the base chain without the operator.

**Users own their keys.** No server in this project ever holds a user's keys or coins. There is no wallet API, no ledger, and no recovery by the operator. When wallet features arrive, keys stay on the user's device, and losing them means losing access. That is the design, stated plainly.

## Scope

Built by Stanley Thuita and a small circle of friends, with the first team in Ethiopia. This is a private pilot for people we know, not a public launch. The goal it serves: Bitcoin off-ramping in Ethiopia, in a small circle first, through ramp layers this team builds and operates separately. Wavelength itself includes no fiat on-ramp or off-ramp.

## Status: v0.2 Signet wallet proof, v0.3 exit drill under way

The page is a working wallet face: balance, receive (invoice with QR, or boarding address), send (in-Ark by invoice or camera scan, or on-chain cooperative exit), activity, and server-side sign-in, all through the opt-in localhost bridge to the operator's own Signet wallets. The hosted site serves the same page in preview mode only, because a public host must never hold wallet credentials. The v0.3 drill is in progress on Signet: send-onward is complete, cooperative exits are broadcast and registered, and the unilateral exit gate stays open until an unroll sweep lands after its 512-block wait. No mainnet pilot starts before that gate passes. See [docs/transaction-register.md](docs/transaction-register.md) and [docs/signet-quickstart.md](docs/signet-quickstart.md).

Stablecoins are out of scope until Wavelength supports them in production. A later gated stage covers going to USDT for the circle once that support exists and passes its own review. See VERSIONS.md.

## Run it

```sh
npm install
npm start          # http://localhost:8651
npm test
```

Preview before merging, the same way contributors do: run the server, open the URL above, and check `/healthz` answers `ok`. Full steps in [CONTRIBUTING.md](CONTRIBUTING.md).

Node 20 or newer. No dependencies to install beyond Node itself, and no configuration is needed to run the foundation landing.

Deploy options, same files:

- Self-host: `npm start` serves `public/` plus `/healthz`.
- Vercel: `vercel.json` serves `public/` statically. Import this repo in Vercel and every branch gets a preview deployment you can monitor.
- Local Signet wallet proof: `YEBENTE_BRIDGE=1 WAVE_CLI=/path/to/wavecli npm start` serves the same page with live wallet screens (balance, receive, send, activity) talking to your own local Signet daemons. Localhost only, off by default, nothing held by the server. See [docs/signet-quickstart.md](docs/signet-quickstart.md).

## Wallet sign-in (local Signet wallets)

Password values never go in this repo or chat. Each wallet signs in from a password file only the operator holds:

- Wallet 1: credential file `~/.yebente-signet/wallet1.pass` (mode 600), data dir `~/.yebente-signet/w1`, RPC `127.0.0.1:10049`. Boarding address (receive only): `tb1ps5q4qf8m5xeyfdnkn58czj6scp2x4gs7g8yhzat9u22fxv0tl9vqdltulv`
- Wallet 2: credential file `~/.yebente-signet/wallet2.pass` (mode 600), data dir `~/.yebente-signet/w2`, RPC `127.0.0.1:10059`. Boarding address (receive only): `tb1pgr363xtkzl0dg7xvrf3qe3mtn77z6axa6lvv7k066tyxpx0fzynq9m4rkr`

Sign in two ways. On the page: the bridge env vars `BRIDGE_W1_PASSWORD_FILE` and `BRIDGE_W2_PASSWORD_FILE` point at those files, and the Unlock wallet button signs in server-side. No password prompt appears in the browser. In a terminal, the shell reads the file and nothing is printed:

```sh
WAVED_WALLET_PASSWORD="$(cat ~/.yebente-signet/wallet1.pass)" wavecli --network=signet --datadir=$HOME/.yebente-signet/w1 --rpcserver=127.0.0.1:10049 unlock
WAVED_WALLET_PASSWORD="$(cat ~/.yebente-signet/wallet2.pass)" wavecli --network=signet --datadir=$HOME/.yebente-signet/w2 --rpcserver=127.0.0.1:10059 unlock
```

Full setup, daily routine, and troubleshooting: [docs/signet-quickstart.md](docs/signet-quickstart.md). Transaction history: [docs/transaction-register.md](docs/transaction-register.md).

## Fees, honestly

The total cost a client pays Ye₿ente is capped at **1%**, in sats, itemized before sending:

- Wavelength rail fee: 0.25% as quoted today, paid to the rail.
- Ye₿ente service fee: 0.25% at pilot, inside the cap. This is the wallet's revenue.

0.25% rail as quoted + 0.25% service at pilot = 0.50% typical total, never above the 1% cap. If the rail fee moves, the service fee adjusts so the total stays at or under 1%. No hidden spread, no second charge after the fact. Every send accrues its fee on the device and balances collect in bulk to the service address (see docs/revenue.md). There is no developer revenue sharing built into Wavelength today, and this model does not need it.

## Trust, in one paragraph

Keys live with the user. An operator coordinates Ark settlement and Lightning liquidity but cannot spend user funds: swaps are hash-locked and exit to Bitcoin is unilateral. The operator is trusted for liveness, fees, and sees swap metadata. Full model in [docs/architecture.md](docs/architecture.md).

## Support

Start with the Questions section on the page and the setup guide in [docs/signet-quickstart.md](docs/signet-quickstart.md). For help beyond the guide, use the monitored contact route for the pilot circle: the [Altradits contact page](https://altradits.com/contact). A person answers. There are no ticket accounts and no automatic replies. One maintainer answers today, so there is no set reply time yet. The page reads in English, Kiswahili, and Amharic. Support replies are in English today.

Send only the page section, the exact error text, the chosen wallet number, the amount in sats if the problem is about an amount, and the time. Never send a seed phrase, password, private key, password file contents, or bridge token. Security problems go privately through the same contact page. Never put them in a public issue or pull request.

Recurring questions go in a private log by topic and page error only. The log is reviewed each revenue and fee loop. Frequent asks become Questions entries on the page or new issues. The runbook is [docs/support-operations.md](docs/support-operations.md).

## Contributing

Start with [CONTRIBUTING.md](CONTRIBUTING.md). Work moves stage by stage through the issues and milestones in this repo, cheapest and safest first. Testnet stages need no funds and no accounts.

## License

MIT. See [LICENSE](LICENSE).
