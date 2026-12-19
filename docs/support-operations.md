# Support operations

Runbook for the Ye₿ente localhost-bridge wallet. This is a private
pilot on Signet. The page talks only to a bridge on the user's own
machine. The hosted page alone cannot move coins.

Use this file when a pilot user reports a problem. Answer from the
exact page section or error named below first. Escalate only when
the page cannot answer.

## The ten most likely problems

### 1. Bridge not running

- Page: balance line `id="balanceTag"` reads "No local wallet
  connected" at first, then "Wallet unreachable".
- Page: Connect panel `id="connectPanel"`, heading `id="connectTitle"`
  reads "Connect your wallet". Error line `id="connectErr"` shows
  the failure. Button `id="connectBtn"` reads "Connect again".
- Error: "Could not reach the local bridge. Is it running on this
  machine?"
- Receive and Send stay disabled with the title "Connect the local
  wallet first".
- Support answer: start the local stack (see problem 10), open the
  localhost address it prints, then choose "Connect again". The
  hosted page on its own has no bridge to reach.

### 2. Wallet locked

- Page: balance line `id="balanceTag"` reads "Wallet locked · unlock
  to continue".
- Page: unlock row `id="unlockRow"`, button `id="unlockBtn"` reads
  "Unlock wallet", status `id="unlockStatus"` shows "Unlocking…"
  then "Wallet unlocked."
- Receive and Send stay disabled with the title "Unlock the wallet
  first".
- Support answer: ask the user to choose "Unlock wallet" on the
  page. The password never goes through the browser. If unlock
  fails, see problem 3.

### 3. Missing password file

- Page: `id="unlockStatus"` shows the server error "Set a bridge
  password file on the server to enable wallet sign-in".
- Settings, by name only: `BRIDGE_W1_PASSWORD_FILE` for wallet 1,
  `BRIDGE_W2_PASSWORD_FILE` for wallet 2, and `BRIDGE_PASSWORD_FILE`
  as the shared fallback.
- Support answer: the operator creates the file named by the
  setting for the chosen wallet. Sign-in reads the file when the
  user chooses "Unlock wallet" again. A restart is not needed
  just because the file was missing at startup.
- Never ask for the file contents. Never log or quote a value.

### 4. QR camera unsupported

- Page: Send panel `id="sendPanel"`, error `id="sendErr"`.
- Errors: "Camera scan needs Chrome or Edge here. Paste the invoice
  instead." and "Camera unavailable. Paste the invoice instead."
- Page: QR photo button `id="scanFileBtn"` reads "QR photo".
  Errors: "QR photo reading is not supported on this browser. Paste
  the invoice instead.", "No QR code found in that photo. Try a
  clearer photo or paste the invoice.", and "Could not read that
  photo. Paste the invoice instead."
- Fallback: Paste button `id="sendPaste"`, or type the destination
  in the box `id="sendInv"`. Clipboard errors read "Clipboard is
  empty. Copy an invoice first." and "Clipboard read was refused.
  Paste manually instead."
- Support answer: paste or type the invoice. Camera scanning is
  a shortcut, never the only way to send.

### 5. Expired invoice

- Page: Send info line `id="sendInvInfo"` flags an invoice as
  "expired".
- Error in `id="sendErr"`: "That invoice has expired. Ask the sender
  for a fresh one."
- Page: Receive expiry line `id="recvExpiry"` reads "Expires …"
  with a live countdown. An expired Receive QR code dims.
- Support answer: ask the sender for a fresh invoice. Nothing is
  sent when the page stops an expired invoice at review.

### 6. Amount over balance

- Error in Send `id="sendErr"`: "Amount is more than the confirmed
  balance."
- The page checks the amount against the confirmed balance before
  the fee preview. Pending amounts shown beside the balance do not
  count as confirmed.
- Support answer: lower the amount in sats, or wait until pending
  funds confirm. The confirmation still shows every cost before
  any payment.

### 7. LNURL unreachable

- Page: Send info line `id="sendInvInfo"` reads "Lightning address
  or LNURL. Enter an amount, then Review payment."
- Errors in `id="sendErr"` from the bridge resolver include "That
  address could not be reached: …", "No invoice came back: …",
  "That endpoint does not offer LNURL-pay", "Amount is below this
  endpoint's minimum", and "Amount is above this endpoint's
  maximum". A bad destination form reads "Enter an LNURL, a
  Lightning address like name@domain, or an https LNURL URL".
- Support answer: check the spelling of the Lightning address or
  LNURL, check the amount is within the endpoint limits, and ask
  the sender to confirm the endpoint is online. Or ask for a plain
  invoice instead. Nothing is sent when resolution fails.

### 8. Boarding pending

- Page: Receive note `id="recvBoardNote"` reads "On-chain receives
  board through a round. The operator fee is deducted when the
  round seals, and Activity shows the exact fee."
- Page: balance line `id="balanceTag"` shows "pending in" while
  boarding settles.
- Page: Activity section, heading `id="activityHeading"`, list
  `id="activityList"`.
- Support answer: wait for the round to seal, then refresh
  Activity. Do not treat pending funds as confirmed balance.

### 9. Service fees held on testnet

- Page: Fees section, heading `id="feesHeading"`. Service balance
  row `id="feesAccrued"` shows the accrued amount in sats.
- Page: confirmation line `id="cfRail"` reads "… in service fees is
  held for mainnet collection."
- Rule: the service fee is 0.25% on every send. It is collected in
  bulk once at least 1,000 sats has accrued by default. Smaller
  amounts stay in the service balance.
- On Signet the default service address is on mainnet, so an
  accrued balance at or over the threshold stays held. That is
  expected. It is not a failed send. See `docs/revenue.md`.

### 10. Restart locally

- Command file: `scripts/local-signet.sh`.
- Start: `sh scripts/local-signet.sh`
- Status: `sh scripts/local-signet.sh status`
- Stop what the script started: `sh scripts/local-signet.sh stop`
- Start is safe to re-run. It reuses daemons already listening,
  starts both Signet daemons and the bridge, unlocks the wallets,
  and prints the localhost address to open.
- Support answer: run `status` first. Start only what is missing.
  Never delete a wallet password file for a wallet that exists.
  The daemon cannot unlock without the password it was created
  with. See `docs/signet-quickstart.md` for the manual fallback.

## Escalation to Stanley

1. Match the report to one problem above. Quote the exact page
   section and error text back to the user.
2. If the page still cannot answer, point to the setup guide in
   `docs/signet-quickstart.md`.
3. If the report is on the operator's own machine, check `status`
   from problem 10 and the logs below. Handle that machine
   yourself. Do not ask the user to run operator commands for you.
4. Escalate to Stanley Thuita, the maintainer. Use the monitored
   contact route below, as the Questions entry "Where do I get
   help?" on the page does. There is one maintainer today. This
   runbook promises no response time.
5. Security problems never go in issues or pull requests. Contact
   the maintainer privately through the monitored contact route
   below. A person answers. There are no ticket accounts and no
   automatic replies.

Send Stanley only safe facts: the page section, the exact error
text, the chosen wallet number, the amount in sats if the problem
is about an amount, and the time. Never send keys, passwords,
seed phrases, password file contents, bridge tokens, or wallet
data files.

Note each recurring question by topic and page error only. Keep
the note private. Frequent asks become Questions entries on the
page or new issues. Never record secret values in the note.

## The monitored contact route

One route serves the pilot circle. It lives off this repo.

- Channel: the Altradits contact page,
  `https://altradits.com/contact`. The hosted wallet page is
  static and this bridge is localhost only, so no contact form,
  mail endpoint, or ticket box runs in this repo. A form here
  would fake a send the page cannot make.
- Who monitors: Stanley Thuita, the maintainer. There is one
  maintainer today.
- What gets answered: setup and page problems the ten problems
  above cannot answer, plus private security reports.
- How fast: no set reply time is promised yet. A person answers.
  There are no ticket accounts and no automatic replies, and no
  AI auto-replies.
- Languages: the page reads in English, Kiswahili, and Amharic
  today. Support replies are in English today.
- What to send: the page section, the exact error text, the
  chosen wallet number, the amount in sats if the problem is
  about an amount, and the time. Never send a seed phrase,
  password, private key, password file contents, bridge token,
  or wallet data files.
- Question log: one private log, by topic and page error only,
  reviewed each revenue and fee loop. Frequent asks become
  Questions entries on the page or new issues.

### Wired in this repo vs still operational

Wired in this repo:

- The Questions entry "Where do I get help?" links the setup
  guide and the contact page, states the no ticket accounts, no
  automatic replies, and no set reply time promise, and lists
  what never to send.
- The README Support section names the same route and promise.
- This runbook names the route, the monitor, the languages, and
  the log review rule. Tests pin the links and the promise text.

Still operational, not provable from code:

- A person must actually watch the contact page inbox and
  answer. Code cannot prove a monitoring rota.
- The private question log lives off this repo. No entry and no
  first loop review is recorded yet. The first review lands
  when the next revenue and fee loop runs or the first recurring
  question is logged, whichever comes first.
- A set reply time stays unpromised until the maintainer can
  keep it. Issue #41 localization is still open, so English only
  replies stay the honest limit for now.

## Response standards

- Short plain sentences. Quote the exact page error when one exists.
- Sats only. Never use fiat symbols or fiat conversions.
- Never ask for keys, passwords, seed phrases, password file
  contents, bridge tokens, or other secret values. Setting names
  and file paths only.
- Name the page section that answers the problem. Say clearly when
  the page cannot answer yet.
- This is a private pilot on test networks. Never present it as
  real money or a public launch.

## What to check in logs

Setting names only, never values:

- Bridge: `YEBENTE_BRIDGE`, `WAVE_CLI`, `PORT`, `HOST`
- Wallet 1: `BRIDGE_W1_DATADIR`, `BRIDGE_W1_RPC`,
  `BRIDGE_W1_PASSWORD_FILE`
- Wallet 2: `BRIDGE_W2_DATADIR`, `BRIDGE_W2_RPC`,
  `BRIDGE_W2_PASSWORD_FILE`
- Shared fallback: `BRIDGE_PASSWORD_FILE`
- Local start script: `WAVELENGTH_BIN_DIR`, `YEBENTE_SIGNET_DIR`
- Page storage keys, by name only: `yebente-svc-accrued`,
  `yebente-service-addr`

Check these facts, not secret values:

- `sh scripts/local-signet.sh status` says each part is listening
  or not listening, and whether bridge health answers.
- The bridge startup line says the bridge is on. It never prints
  the bridge token.
- Log files written by the start script: `bridge.log`,
  `wallet1.log`, and `wallet2.log` under the logs folder named by
  `YEBENTE_SIGNET_DIR`. Look for "started", "already running", or
  "did not come up" lines.
- Whether the password file setting for the chosen wallet names
  a file that exists. Check existence only. Never read the file
  out loud, into chat, or into a log excerpt.

