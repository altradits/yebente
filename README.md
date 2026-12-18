# Ye₿ente wallet

Ye₿ente is a starter Bitcoin wallet: open one in a minute, receive sats, cash out to M-Pesa.

This is the standalone Ye₿ente wallet app from [Altradits](https://github.com/altradits/altradits),
extracted so anyone can run their own instance for their own users, the same
way Altradits runs it for its users.

## Unlock: 20 sats, automatic

Services stay locked until a **20 sats** Lightning invoice is paid:

1. `POST /api/unlock/invoice` creates the invoice on your own node.
2. Pay it with any Lightning wallet.
3. `POST /api/unlock/status` with the `paymentHash` checks the invoice
   against your node. Settled means unlocked, instantly, no human step.

The fee goes to whoever runs this instance (it is your invoice), so a
self-hoster earns the unlock fees from their own users. Set
`UNLOCK_SATS` to change the amount, or `UNLOCK_OFF=1` for local
development (never in production: it removes the gate).

If your provider invoice cannot be checked automatically, set
`UNLOCK_OPERATOR_CODE` and confirm with that code in the status call.
It is never accepted silently.

## Run it

```sh
cp .env.example .env   # fill in your node and mail settings
npm install
npm start              # default port 8651
```

You need: Node 20+, a Lightning node reachable over REST
(`LND_REST_URL` with the **invoice/readonly** macaroon, never the admin
macaroon), a data directory (`DATA_DIR`) or Upstash Redis, and mail
(SMTP env or sendmail) for codes. See `.env.example` for every variable.

Safety switch: while `<DATA_DIR>/lockdown.json` exists, sending pauses.
Remove the file to resume.

## Origin

Built by Altradits in Kisumu for everyday Bitcoin use. The app code here
matches the Altradits deployment at the extraction commit; fixes land
here first from now on.
