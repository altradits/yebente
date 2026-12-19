# Revenue and break-even ledger

YeBente earns the service fee designed in docs/revenue.md:
0.75% of the amount, capped so rail fee plus service fee stays
at or under 1%, collected above the 300 sat waive threshold to
a service address configured on the device. This ledger is the
break-even record. The revenue review loop (docs/revenue.md)
updates it every run.

Break-even rule: cumulative service revenue must cover
cumulative direct costs. Direct costs are cash YeBente itself
spends to operate (hosting, domains, signer or service fees).
Mining fees on collection payments are paid by the sending
user, shown before confirming, and recorded here next to each
collection so the waive threshold stays honest; they are not
YeBente costs and not YeBente revenue. All figures in sats.
When a direct cost is bought with other money, record its
sats equivalent at purchase time.

| Date (EAT) | Event | Service sats | Collection mining sats | Cumulative service | Direct costs (cumulative) | Break-even |
|---|---|---|---|---|---|---|
| 2026-12-19 | Signet proof: 50,000 sat on-chain send from wallet 2, service fee collected to a device-configured wallet 1 test address (exit entries in docs/transaction-register.md) | 375 | 313 quoted for the collection send type; entry fee fills at round completion | 375 | 0 | Yes, on test funds (375 >= 0). Mainnet tracking starts at the pilot's first collection. |

Notes:

- Waived fees are not revenue and are not counted: previews
  under the 300 sat threshold (for example 7 sats on a 1,000
  sat send) collect nothing by design.
- Unconfigured builds collect nothing on any rail. The shipped
  code contains no service address.
- Donations through the altradits.com support path are not
  recorded here unless Stanley reports them for this wallet;
  unobserved revenue is not booked.
- Future revenue lines (v0.5 operated ramp, hosting, Wavelength
  revenue sharing if it ships) get their own rows here when
  they exist, and direct costs are allocated then.
