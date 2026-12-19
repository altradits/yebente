# Ethiopia circle ramp research

Issue #8 asks how a small private circle in Ethiopia could
eventually convert birr to Bitcoin and back. This note is
research only. It builds no integration. It contacts no
one. It opens no account. It is not legal advice.

Decision first: do not pilot birr to Bitcoin conversion
in Ethiopia yet. No authorized retail route was found in
the sources checked in December 2026. The birr paired
exchange routes that existed are closed. The National
Bank of Ethiopia (NBE) states that this activity needs
its express authorization. That authorization is not
documented for any exchange, desk, or peer route found.

The honest near term path is narrower. Practice in sats
on Signet. Spend and earn in sats inside the circle when
the mainnet pilot gate passes. Let a sponsor outside
Ethiopia fund sats where that is lawful for that sponsor.
Ask Ethiopian counsel, in writing, what the July 2026
notice permits before any birr conversion is tried.

## Hard constraints from this repo

These rules bind every option below.

- Wavelength is the only Bitcoin rail in the wallet.
  The wallet code talks only to Wavelength and to
  Bitcoin. See `docs/architecture.md`, `CONTRIBUTING.md`,
  and `VERSIONS.md` stage v0.5.
- Wavelength provides no fiat ramp. A ramp is a separate
  layer, arranged and operated outside this codebase.
  No partner integration enters this repo.
- Users own their keys. No server here holds keys or
  coins. A counterparty may hold its own inventory
  during a settlement it operates. It must never hold
  the member wallet keys.
- Prices in the wallet are stated in sats only. The
  buyer sees the sats price before money moves. See
  `docs/transaction-paths.md`.
- Stablecoins are out of scope until stage v0.6 passes
  its own review. See `VERSIONS.md` and `README.md`.
  A stablecoin route is noted below only as a corridor
  to watch. It is not a build option now.
- Amounts that small VTXOs can lose are already mapped.
  A cooperative exit needs a mining fee quote. A
  unilateral exit needs fee funding for the whole
  closure tree. See `docs/transaction-paths.md`.

Self custody compatible means this in the matrix below.
The member wallet keys stay on the member device. Sats
land directly in the member Ye₿ente wallet, by invoice
or by boarding address. The counterparty never receives
a seed, a wallet password, or signing control.

## What exists today

### Birr and foreign currency

Ethiopia floated the birr on 29 July 2024. The NBE
moved from a tightly managed rate to a market based
foreign exchange regime under Directive FXD/01/2024.
Sources checked for December 2026 describe the same
date and reform. See Echo Money, 11 December 2026, and
Shega, 29 July 2026, in Sources.

The float narrowed, but did not close, the gap between
official and parallel rates. Shega reported market
rates observed in July 2026. It put the parallel spread
over a commercial bank rate at about 15 percent. That
spread is context for why informal channels persist.
It is not a ramp price. This note quotes no birr price
for sats, because no counterparty quoted one in the
sources checked.

Foreign currency dealing is restricted to authorized
channels. Banks and licensed bureaus handle cash notes
of major convertible currencies. On 2 October 2024 the
NBE licensed the first five independent foreign
exchange bureaus under FXD/01/2024. Its notice says
bureaus are only authorized to buy and sell cash notes.
It names no Bitcoin activity. See Sources.

### Birr rails that carry birr only

These rails move birr between licensed wallets and bank
accounts. None of them converts birr to Bitcoin.

Telebirr is the Ethio telecom wallet, launched in May
2021. Coverage of the Ethio telecom 2025/26 annual
performance report puts telebirr at 60.6 million
registered customers for the year to June 2026. It
reports 2.61 billion transactions in that year. It also
reports integration with 33 banks, microfinance
institutions, and savings and credit cooperatives.
Registered customers are not active users. Treat the
scale as reach, not as proof that a conversion desk can
safely run on personal telebirr accounts. See Sources.

M-Pesa Ethiopia, run by Safaricom Ethiopia since August
2023, joined the national switch EthSwitch on 27 October
2025. Ecofin Agency reported on 28 October 2025 that
M-Pesa wallets gained interoperability with more than
fifteen domestic banks and mobile wallets. Bank led
wallets such as CBE Birr serve the same birr economy.
The practical point is one birr leg. A member can
receive birr into a bank or wallet account. That leg
does not create sats.

Licensed remittance is a separate birr delivery rail.
On 29 December 2025 the NBE said using unlicensed money
transfer agents and illegal hawala networks is
prohibited under Ethiopian law. It said action extends
to recipients of funds sent through illegal channels.
It urged use of licensed operators and published a
list of authorized agents. A licensed agent can deliver
birr sent from abroad. It does not settle a Bitcoin
sale inside Ethiopia. See Sources.

### Regulation as publicly documented

This section reports public notices. It does not give
a legal conclusion for any named person.

On 27 February 2026 the NBE published a public notice
on illegal birr paired peer to peer transactions via
trading platforms. The fetched NBE text says birr
paired peer arrangements on trading platforms,
exchanges, or similar services are not permitted unless
explicitly authorized by the NBE. It says any form of
birr denominated peer trading or exchange involving
cryptocurrencies is also prohibited. It says the NBE
is working toward a comprehensive framework. It says
birr paired peer crypto transactions remain prohibited
until a formal framework is introduced.

A July 2026 notice is reported by law firm and market
analyses dated 24 July 2026 and 11 December 2026. Dablo
Law Firm reported on 24 July 2026 that on 23 July 2026
the NBE issued a public notice on virtual assets. In
that reading, use, purchase, sale, exchange, transfer,
trading, settlement, and facilitation involving virtual
assets are prohibited unless expressly authorized.
Dablo lists virtual asset to fiat exchange, virtual
asset to virtual asset exchange, transfer, safekeeping
or administration, and issuer sale services. It says a
general business licence, another regulator
registration, or sandbox participation is not NBE
authorization. It says licensed birr funded e-money
remains part of the regulated payment system. It says
the notice does not separately state a rule for passive
holding. Read that last point narrowly. It is not a
permission to transfer, spend, or sell.

Honest limit: the July 2026 primary text was not
located on the NBE news site during this check. The
NBE site search returned the February 2026 notice for
virtual assets. The July points above therefore rest
on Dablo, Echo Money, and Datawallet analyses that
agree on date and scope. Counsel should obtain the
primary text before anyone acts on it.

Account use is a separate trap for a manual desk. On
24 October 2025 the NBE ordered banks to collect and
submit information on businesses and traders using
personal or third party bank accounts instead of
registered business accounts. The fetched notice says
such use can look like oversight evasion and can be
suspected as proceeds of crime. A conversion desk run
through a personal telebirr or bank account therefore
carries a documented account risk, before any virtual
asset question is reached.

### Exchange and peer landscape

The retail birr peer route on global exchanges closed
during 2026. Echo Money, 11 December 2026, lists a
timeline. Access to major exchanges was restricted in
late 2025. The NBE birr peer notice followed on
27 February 2026. Binance disabled birr trading and
MEXC removed the birr from its peer market on
15 May 2026. Datawallet reports the same February and
July notices, and reports September 2026 checks that
found no NBE authorized method to buy Bitcoin with
birr. Worldwatch and other guides checked in search
report OKX and Bybit also withdrew birr peer service
in April to May 2026. Treat the closure as the fact.
Treat any surviving offshore screen as unproven until
a person with that exact account and funding rail
tests it lawfully. This research created no account.

No Bitcoin cash machine evidence was found for Ethiopia
in the December 2026 searches. Bank cash machines are
birr and card machines. A cash trader in a technology
circle was mentioned in one guide. That is an anecdote,
not a rail. It is excluded below with informal dealing.

Remittance explains the demand and the risk. Echo
Money reports diaspora remittances of 8.2 billion
dollars in the 2025/26 fiscal year, attributed to the
Ethiopian Diaspora Service. Shega, 29 July 2026,
reports that a parallel premium still sustains informal
channels after liberalization. High formal inflows and
a large informal share can both be true. Estimates of
the informal share vary by source and year. This note
does not pick one estimate as a planning figure.

Mining is not a retail ramp. Ethiopia licensed
industrial mining as a data centre activity through
investment and cyber regulators from 2022. Later
reports describe permit pauses and power contract
limits in 2024 and 2025. A miner earns sats by selling
hashpower or blocks under power contracts. A circle
member paid in birr gains no conversion path from that
fact alone. Mining is excluded as a ramp option.

## Options matrix

Only self custody compatible shapes are listed as
options. Excluded routes follow the matrix.

| Option | Birr leg | Sats leg into Ye₿ente | Feasibility now |
|---|---|---|---|
| A. Earn and spend in sats in the circle | None for covered spend | Invoice or boarding to member wallet | Feasible on pilot terms |
| B. Sponsor abroad sends sats | None in Ethiopia | Invoice or boarding to member wallet | Feasible only with sponsor side advice |
| C. Sell sats abroad, birr arrives licensed | Licensed bank, wallet, or agent | Member sends sats out first | Design only until corridor is proven |
| D. Team desk outside the codebase | Telebirr or bank to operator account | Operator sends sats to member wallet | Technically simple. Legally blocked on current notices |
| E. Member offshore account, withdraw to own wallet | Funding abroad, not birr in Ethiopia | On chain withdrawal, then boarding | Unknown for residents without foreign funding |
| F. Licensed remittance corridor to watch | Birr delivered in Ethiopia | Settlement stays abroad | Exit direction only. Stablecoin leg is stage v0.6 |

### A. Earn and spend in sats in the circle

Members price work, goods, and help in sats. They settle
by Lightning invoice inside Wavelength, or by boarding
address for on chain receipt. No birr conversion is
needed for the covered part of life. Rent, tax, and
most suppliers still need birr. So this option shrinks
the ramp problem. It does not remove it.

Feasibility is the highest of any option. It needs no
counterparty, no exchange account, and no birr price
spread. It needs the v0.4 mainnet pilot gate in
`VERSIONS.md`. It needs members who can hold sats and
wait for boarding rounds. It also needs discipline.
Sats balances must cover amounts plus the quoted fees
before a send is confirmed. See `docs/transaction-paths.md`.

### B. Sponsor abroad sends sats

A diaspora relative, client, or sponsor outside Ethiopia
buys sats under the law where they live. They pay a
Lightning invoice the member issues. Or they send on
chain to the member boarding address. The birr leg
never enters Ethiopia. The member keys never leave the
member device.

This matches Lightning Labs guidance as recorded in
this repo. Ramps stay separate from Wavelength. The
wallet gains no partner call. The sponsor needs a
lawful way to buy and send sats in their jurisdiction.
That check belongs to the sponsor country. It is not
done in this research.

The remaining risk sits in Ethiopia. The July 2026
analyses report that transfer and use need express NBE
authorization. A member receiving sats in Ethiopia must
take local advice before relying on this route. Small
pilot amounts do not remove that question. They only
limit loss while the answer is sought.

### C. Sell sats abroad, birr arrives licensed

Reverse direction. The member sends sats out. A buyer
abroad settles value abroad. Birr then arrives through
a licensed bank, wallet, or money transfer agent.
Echo Money describes this shape for licensed remittance
firms that settle between countries and deliver birr
into telebirr, M-PESA, Amole, or a bank account through
licensed partners.

For the circle, the buyer abroad must be real, priced,
and lawful where they act. The birr delivery must use
a licensed operator from the NBE list. The sats leg is
a custody moment at the buyer. The member gives up sats
before birr arrives, unless a trusted sponsor bridges
the timing gap. That trust cost must be stated plainly
to the member before they send.

Feasibility today is design only. No corridor was
proven in this research. No provider was contacted.
A pilot under this option needs a named licensed
partner, a written quote flow, and counsel sign off.
Stablecoin settlement inside such a corridor stays out
of scope until stage v0.6. See option F.

### D. Team desk outside the codebase

A trusted circle operator keeps a sats inventory in
their own wallet. A member sends birr by telebirr or
bank transfer to the operator account. The operator
checks confirmed receipt. The operator then sends sats
to the member Ye₿ente wallet by invoice or boarding.
A sale reverses the order. This is the manual fallback
in issue #8, run by hand outside this repo.

Technically this is the simplest conversion shape. It
needs no partner application programming interface. It
needs no new wallet code. Self custody holds after
settlement, because sats land in the member wallet.

Legally it is the weakest shape on current notices.
The operator exchanges virtual assets for birr. The
operator facilitates transfers. The operator may hold
inventory for others. Each act is named in the July
2026 analyses as needing express authorization. The
birr leg also hits the October 2025 personal account
notice if a personal account carries desk business.
A business account, records, and limits would reduce
account risk. They would not turn an unauthorized
exchange into an authorized one.

Trust risk is also real. The operator can delay,
misprice, or fail. The member can send birr and receive
nothing. Inventory theft concentrates in one wallet.
Bank or wallet freezes can strand both legs. This
option must not pilot until Ethiopian counsel confirms
a lawful basis in writing. Documenting the manual
drill on Signet with play money is safe. Running it
with birr and mainnet sats is a different decision.

### E. Member offshore account, withdraw to own wallet

A member with lawful foreign residence, banking, and
identity documents opens an exchange or broker account
abroad in their own name. They fund it abroad. They
buy sats there. They withdraw on chain to their own
boarding address. Sats then board into Ye₿ente under
the member keys.

Self custody holds after withdrawal. The wallet code
stays clean. No Ethiopia birr leg is needed. The catch
is funding. A resident paid in birr in Ethiopia has no
documented birr funding rail into such an account after
the May 2026 peer closures. Access to major exchanges
from Ethiopian networks was reported restricted from
late 2025. Card screens seen in September 2026 do not
prove a resident can fund, pass checks, and withdraw.
This option is unknown per person. It helps only
members who already have a foreign funding life.

### F. Licensed remittance corridor to watch

Licensed firms already move value into Ethiopia as
birr. Echo Money reports that failed or slow delivery
pushes families toward informal channels. Fast licensed
delivery into telebirr, M-PESA, Amole, or a bank account
supports the exit direction in option C.

What this corridor does not do today is deliver sats
to a wallet in Ethiopia under an NBE authorization
found in this research. Stablecoin based settlement in
such corridors also sits behind stage v0.6 in this
repo. Watch licensed delivery speed and total cost in
future reviews. Do not build on it now.

## Excluded routes

These routes were investigated. They are not options.

Global exchange birr peer trading. Closed in May 2026
and prohibited without authorization since February
2026. It also puts member funds on a custodial platform
during the trade. No wallet integration would fix the
legal closure.

Informal hawala, parallel forex dealers, and cash
traders. The NBE December 2025 notice prohibits
unlicensed agents and illegal hawala networks. It warns
that recipients face action too. Theft, counterfeit
cash, account seizure, and no receipt are added risks.
A better parallel rate is not a safe price. It is the
risk premium paid by the weaker party.

Personal accounts run as an unregistered desk. The
October 2025 notice targets business use of personal
or third party accounts. A circle desk on a personal
telebirr or bank account invites reporting and freeze
risk even before virtual asset rules are reached.

Bitcoin cash machines. No evidence was found in
December 2026 searches. Do not budget for a machine
that no source in this note locates.

Mining as a salary ramp. Industrial mining needs power
contracts, capital, and licences. It pays for hashpower.
It does not convert a member birr salary into sats at
a quoted sats price.

Stablecoin conversion inside this wallet now. Stage
v0.6 gates USDT use until Wavelength support is
production ready and reviewed. A stablecoin corridor
review belongs to that stage, not to this note build.

## Costs without invented figures

Wallet leg costs are known in sats from Signet
observations in `docs/transaction-paths.md`. Mainnet
quotes will move. The pattern to budget by is fixed
mining fees plus percentage fees, shown before sending.

| Wallet leg | Known sats observation | Planning note |
|---|---|---|
| Receive by invoice | 0 sats rail fee observed on Signet | Fastest path. No boarding fee |
| Receive on chain | 221 sats boarding fee on 50,000 sats | About 0.44 percent in that observation |
| Send by invoice | 0 sats network fee observed on Signet | Service fee accrues at 0.25 percent pilot rate |
| Send on chain | 259 to 313 sats mining fee quoted | Fixed per transaction. Percentage falls with amount |
| Unilateral exit | 31,218 to 62,938 sats funding in observed plans | Small VTXOs can be uneconomical to rescue |

The 1 percent client cap covers rail plus Ye₿ente
service fee on wallet network sends. Mining fees sit
outside that cap. See `docs/architecture.md`. A ramp
spread must never be hidden inside those wallet fees.
If a separate ramp layer ever charges a spread, it
must quote it separately, before money moves, outside
this codebase.

Birr leg costs are unknown from the sources checked.
No source in this note publishes a live birr to sats
price, a telebirr desk fee for conversion, a licensed
agent fee for a sats sale, or a minimum that a circle
can rely on. The July 2026 parallel spread of about
15 percent is a foreign currency market gap. It must
not be reused as a guessed ramp fee. Mark every birr
leg cost as unknown until a named counterparty quotes
amount, fee, limit, timing, and failure terms in
writing for that exact trade.

Known cost drivers that can be planned without a quote
are wallet side only. Boarding can take minutes for a
round to seal. Invoice quotes expire in about five
minutes in the observed preview flow. Mining fees move
with the fee rate. A small on chain send can spend a
large share of its amount on mining. A unilateral exit
can cost more than a small VTXO holds.

## Staged recommendation for the private circle

Stage 0. Signet drill, no birr conversion. Run the
manual desk drill with play money only. Member agrees
a sats amount. Operator records a play birr amount on
paper. Operator sends Signet sats by invoice. Both
sides check the register entry. Reverse the drill.
Write down where trust, timing, and wording failed.
This proves handling. It proves no legal path.

Stage 1. Sats only pilot, if the v0.4 gate passes.
Members earn and spend sats inside the circle under
option A. Sponsor abroad funding under option B needs
advice in both jurisdictions and tiny initial amounts.
No birr desk operates. No personal account carries
conversion business. Records of sats sends follow the
existing transaction register habit.

Stage 2. Written perimeter work. Ethiopian counsel
obtains the primary July 2026 text and advises whether
any circle activity needs express NBE authorization,
capital market clearance, or financial crime controls.
Counsel also advises on tax, records, and account type.
Only then design option C with a named licensed
partner. Design means paper flow, quote wording, fee
separation, limits, and a kill switch. It means no
customer funds move yet.

Stage 3. Pilot only through an authorized door. If the
NBE framework authorizes a route, pilot one corridor
with one licensed partner or one lawful desk basis.
Start tiny. Quote before money moves. Keep wallet
prices in sats. Keep birr pricing in the separate
layer paper. Stop the corridor if authorization,
licence, or partner terms change.

Stop triggers at any stage: a new NBE prohibition that
covers the act, a bank or wallet freeze tied to ramp
traffic, a counterparty who will not quote in writing,
a member who must share keys to proceed, or a price
that cannot be shown before money moves.

## Manual fallback if systems fail

This fallback settles between known circle members by
hand. It creates no exchange account. It shares no keys.

Buy sats by hand, once a lawful basis exists:

1. Member and operator agree the sats amount first.
2. Operator quotes the birr amount and expiry time.
3. Member sends birr to the agreed business account.
4. Operator waits for confirmed birr credit.
5. Member issues a fresh invoice or boarding request.
6. Operator pays or boards the exact sats agreed.
7. Both keep a dated paper receipt outside this repo.
8. Receipt shows sats amount, reference, and names.

Sell sats by hand, once a lawful basis exists:

1. Member and operator agree the sats amount first.
2. Operator quotes the birr amount and expiry time.
3. Member pays the operator invoice or boarding path.
4. Operator waits for confirmed sats receipt.
5. Operator sends birr to the agreed business account.
6. Member confirms birr credit before closing the note.
7. Both keep a dated paper receipt outside this repo.

If telebirr or bank rails fail, pause conversion. Settle
only sats debts inside the circle by netting. Member A
owes member B, and member B owes member A. Offset the
smaller sats debt and pay the difference by invoice.
If Wavelength or boarding rounds fail, use the exit
drill in `docs/transaction-paths.md` and `docs/signet-quickstart.md`.
Expect closure funding in sats to dwarf small balances.
If trust fails, stop. No manual fallback survives a
counterparty who will not wait for confirmation on
both legs. Never release birr and sats at the same
moment on trust alone. One leg confirms first. The
other leg follows. The paper receipt records that order.

Cash in person is the last resort inside a known
circle. It needs a witness, the sats amount agreed
first, and a receipt signed before cash changes hands.
Cash removes account freezes. It adds theft and
counterfeit risk. It does not cure authorization risk.

## Open questions for Stanley

Legal door:

1. Who is Ethiopian counsel, and will they obtain the
   primary July 2026 NBE text in writing?
2. Does counsel read passive holding, receiving from a
   sponsor abroad, and spending sats in a circle as
   needing express authorization?
3. Is there an NBE sandbox, licence class, or framework
   consultation the circle can join lawfully?
4. Which records, tax filings, and account type would
   counsel require for any desk activity?
5. Does capital market clearance apply on top of NBE
   clearance for any token shaped settlement?

Circle design:

6. Who operates option D inventory, if it is ever
   lawful, and who audits that wallet?
7. What sats limit per member and per day bounds loss
   during a first pilot?
8. Which members have a sponsor abroad under option B?
   In which sponsor countries?
9. Do any members already hold lawful foreign accounts
   under option E? Who proves funding and withdrawal?
10. Where do paper receipts live, who can read them,
    and how long are they kept?

Live corridor checks, design only:

11. Which licensed remittance agent or bank will quote
    option C delivery in writing, with fee and timing?
12. What birr delivery rate bonus, if any, do licensed
    digital channels offer over bank counters now?
13. What happens when telebirr, bank, or boarding
    rounds are down for a day? Who tells the member?

Wallet gates:

14. Has the v0.4 mainnet pilot gate passed?
15. Has the v0.3 unilateral exit drill landed a sweep?
16. Does any member device in Ethiopia run the local
    bridge, or does the circle wait for the browser
    wallet path?

No pilot answer should assume a yes to questions 1 to
5. Counsel answers come first. Wallet gates come next.

## Sources

Checked in December 2026. Page dates are the dates
printed or reported for each source. Links were read
for this note. Research made no account and contacted
no provider.

Repo sources:

- [docs/transaction-paths.md](transaction-paths.md).
  Wallet paths and sats costs. Signet observations
  dated 19 December 2026 in that note.
- [docs/architecture.md](architecture.md). Trust table,
  fee map, and the 1 percent client cap.
- [VERSIONS.md](../VERSIONS.md). Stage v0.5 Ethiopia
  circle ramps. Stage v0.6 USDT gate.
- [CONTRIBUTING.md](../CONTRIBUTING.md). Wavelength
  only rule, no custody rule, sats only rule.

Primary NBE sources:

- [NBE public notice on birr paired peer transactions,
  27 February 2026](https://nbe.gov.et/nbe_news/public-notice-notice-on-illegal-birr-paired-peer-to-peer-p2p-transactions-via-trading-platforms/).
  Birr paired peer trading prohibited unless the NBE
  explicitly authorizes it.
- [NBE notice on personal or third party bank accounts,
  24 October 2025](https://www.nbe.gov.et/wp-content/uploads/2025/10/PR_1024_EG_F-1.pdf).
  Banks ordered to collect and submit information on
  business use of personal accounts.
- [NBE notice on licensed money transfer agents,
  29 December 2025](https://nbe.gov.et/nbe_news/press-release-notice-on-the-use-of-licensed-money-transfer-agents-for-remittances-to-ethiopia/).
  Unlicensed agents and illegal hawala prohibited.
  Action extends to recipients.
- [NBE licenses five forex bureaus, 2 October 2024](https://nbe.gov.et/nbe_news/the-national-bank-of-ethiopia-grants-operational-licenses-to-five-non-bank-forex-bureaus/).
  Bureaus buy and sell cash notes under FXD/01/2024.

Regulation and market analyses:

- [Dablo Law Firm on the NBE virtual asset notice,
  24 July 2026](https://dablolawfirm.com/insights-nbe-virtual-assets-notice-2026/).
  Analysis of the reported 23 July 2026 notice.
  Primary July text was not located on the NBE site
  during this check.
- [Echo Money on stablecoin payments in Ethiopia,
  11 December 2026](https://echo.money/blog/stablecoin-payments-ethiopia/).
  Timeline of the February 2026 notice, the 15 May 2026
  birr peer closures, and the July 2026 notice.
  Licensed delivery into telebirr, M-PESA, Amole, or
  bank accounts through licensed partners.
- [Datawallet on crypto exchanges in Ethiopia,
  checked September to December 2026](https://www.datawallet.com/crypto/best-crypto-exchanges-in-ethiopia).
  Reports no NBE approved birr buying method found
  in its September 2026 checks.
- [Shega on digital remittance in Ethiopia,
  29 July 2026](https://shega.co/news/digital-remittance-in-ethiopia-the-opportunity-risk-and-fine-print).
  July 2026 market rates and a parallel spread of
  about 15 percent over a commercial bank rate.
- [Ecofin Agency on M-Pesa and EthSwitch,
  28 October 2025](https://www.ecofinagency.com/news-digital/2810-49898-safaricom-integrates-m-pesa-into-ethiopias-payment-rail).
  M-Pesa joined EthSwitch on 27 October 2025 with
  interoperability across banks and wallets.
- [Telecom Review Africa on Ethio telecom results
  for 2025/26, 2026 coverage](https://www.telecomreviewafrica.com/articles/telecom-operators/29457-ethiopias-gdp-rebasing-brings-digital-finance-into-national-accounts-as-ethio-telecom-revenue-climbs/).
  Reports telebirr at 60.6 million registered customers
  and 2.61 billion transactions for 2025/26. The same
  figures are attributed to Ethio telecom reporting.
- [Edgepedia profile of Ethio telecom, checked December 2026](https://www.edgepedia.org/ethio-telecom).
  Reports telebirr launch in May 2021, 60.6 million
  customers in 2025/26, and integration into 33 banks,
  attributed to Ethio telecom reporting.
- [Ethio telecom telebirr page, checked December 2026](https://www.ethiotelecom.et/telebirr).
  Lists telebirr services, bank links, and remittance
  entry points. No conversion service is listed.

## Honest limits of this note

The July 2026 primary notice text was not located.
Birr leg prices, fees, limits, and settlement times
are unknown until a counterparty quotes them. Sponsor
country law was not researched. Tax treatment was not
researched. No provider, bureau, bank, or operator was
contacted. No account was opened. Mining licence status
was summarized from secondary reports and is not relied
on for any option. Informal market share estimates
vary and were not used as planning figures.

Revisit this note when any trigger fires: the NBE
publishes a digital asset framework, a primary July
2026 text is obtained, a licensed corridor quotes a
retail sats sale in writing, stage v0.6 opens, or the
v0.4 pilot gate passes. Until a trigger fires, the
decision at the top stands.

