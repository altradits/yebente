# Revenue and break-even ledger

Ye₿ente earns the service fee designed in docs/revenue.md:
0.25% pilot rate inside the 1% hard cap (rail fee plus
service fee stays at or under 1%), with a 1 sat minimum inside the cap. Every
send accrues its fee on the device; balances collect in bulk
to the shipped default service address at 1,000 sats. This ledger is the
break-even record. The revenue review loop (docs/revenue.md)
updates it every run.

Break-even rule: cumulative service revenue must cover
cumulative direct costs. Direct costs are cash Ye₿ente itself
spends to operate (hosting, domains, signer or service fees).
Mining fees on collection payments are paid by the sending
user, shown before confirming, and recorded here next to each
collection so the bulk-collection threshold stays honest; they are not
Ye₿ente costs and not Ye₿ente revenue. All figures in sats.
When a direct cost is bought with other money, record its
sats equivalent at purchase time.

| Date (EAT) | Event | Service sats | Collection mining sats | Cumulative service | Direct costs (cumulative) | Break-even |
|---|---|---|---|---|---|---|
| 2026-12-19 | Signet proof: 50,000 sat on-chain send from wallet 2, service fee collected to a device-configured wallet 1 test address (exit entries in docs/transaction-register.md) | 375 | 313 quoted for the collection send type; entry fee fills at round completion | 375 | 0 | Yes, on test funds (375 >= 0). Mainnet tracking starts at the pilot's first collection. |
| 2026-12-19 | Policy (Stanley): every transaction must earn, however small. Waive threshold abolished; 1 sat minimum inside the cap; default service address shipped in code; accrual on every send with bulk collection at 1,000 sats. Receives still earn nothing (operator takes the boarding fee; revenue sharing unavailable). | 0 | n/a | 375 | 0 | Unchanged by policy alone |
| 2026-12-19 | Benchmarked pilot rate (Stanley): service fee set to 0.25% after benchmarking Phoenix (0.4% + 4 sats to send, 1% + mining for receive liquidity, 1,000 sat first channel), Breez swap rails, and Muun swap margins. Ye₿ente technology removes channel, liquidity, and per-payment mining costs, so users are compensated by avoided fees, not only the headline rate. Hard cap stays 1%. | 0 | n/a | 375 | 0 | Unchanged by rate alone |
| 2026-12-19 | Earn-loop live attempts: two bulk collections (1,001 and 1,002 sats accrued) refused at execution because live VTXOs cover only 1,000 sats on both Signet wallets; accrued balances retained on device, 0 collected. Collection proof pending Signet boarding seals (see docs/transaction-register.md, earn loop checks). | 0 | 0 | 375 | 0 | Unchanged; not yet proven collected |

Notes:

- Accrued fees are not revenue until collected in bulk. Since
  2026-12-19 nothing is waived: a 100 sat send accrues 1 sat,
  and every send's fee joins the balance.
- The shipped default service address is Stanley's public
  receiving address, so accrual always has somewhere to go.
  A device override exists only for Signet tests.
- Donations through the altradits.com support path are not
  recorded here unless Stanley reports them for this wallet;
  unobserved revenue is not booked.
- Future revenue lines (v0.5 operated ramp, hosting, Wavelength
  revenue sharing if it ships) get their own rows here when
  they exist, and direct costs are allocated then.
