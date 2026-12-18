# YeBente Wavelength

<p><img src="public/wavelength.svg" alt="Wavelength symbol" width="72"></p>

A self-custodial Bitcoin wallet built on Wavelength. Built on Wavelength, an Ark-based system with Lightning interoperability from Lightning Labs.

This is a separate wallet from the custodial YeBente starter wallet that runs in the Altradits site repo. This one never holds user keys or coins. The user keeps their keys on their own device, and Bitcoin can exit to the base chain without the operator.

## Scope

Built by Stanley Thuita and a small circle of friends, with the first team in Ethiopia. This is a private pilot for people we know, not a public launch. The goal it serves: Bitcoin off-ramping in Ethiopia, in a small circle first, through ramp layers this team builds and operates separately. Wavelength itself includes no fiat on-ramp or off-ramp.

## Status: v0.1 foundation

The custodial model and every partner API from the earlier standalone extraction have been removed. What remains is the foundation: this layout, the staged plan in [VERSIONS.md](VERSIONS.md), and a static landing page. No wallet features exist yet. Testnet stages come next and cost nothing.

Stablecoins are out of scope until Wavelength supports them in production. A later gated stage covers going to USDT for the circle once that support exists and passes its own review. See VERSIONS.md.

## Run it

```sh
npm install
npm start          # http://localhost:8651
npm test
```

Node 20 or newer. No dependencies to install beyond Node itself, and no configuration is needed to run the foundation landing.

Deploy options, same files:

- Self-host: `npm start` serves `public/` plus `/healthz`.
- Vercel: `vercel.json` serves `public/` statically. Import this repo in Vercel and every branch gets a preview deployment you can monitor.

## Fees, honestly

When the wallet opens, the Wavelength rail fee quoted today is 0.25%, paid by the user in sats and shown before sending. That fee belongs to the rail. Altradits earns nothing from it today, and there is no developer revenue sharing built in yet. Revenue, if any, comes from Altradits' own ramp and service layers only.

## Trust, in one paragraph

Keys live with the user. An operator coordinates Ark settlement and Lightning liquidity but cannot spend user funds: swaps are hash-locked and exit to Bitcoin is unilateral. The operator is trusted for liveness, fees, and sees swap metadata. Full model in [docs/architecture.md](docs/architecture.md).

## Contributing

Start with [CONTRIBUTING.md](CONTRIBUTING.md). Work moves stage by stage through the issues and milestones in this repo, cheapest and safest first. Testnet stages need no funds and no accounts.

## License

MIT. See [LICENSE](LICENSE).
