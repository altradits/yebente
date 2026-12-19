# Localization audit for issue #41

Date: 2026-12-19. Scope: every user-visible string in `public/index.html`, checked against the EN, SW (Kiswahili), and AM (Amharic) dictionaries in the page script.

## How the language system works

- One inline dictionary, `STRINGS`, holds the same keys under `en`, `sw`, and `am`. English is the fallback in `t(key)`.
- Static text switches through `data-i18n`. Dynamic text switches through `t(key)` at render time. Attribute text (placeholder, title, aria-label, alt) switches through `data-i18n-placeholder`, `data-i18n-title`, `data-i18n-aria`, and `data-i18n-alt`, applied in `applyLang()`.
- The choice persists in local storage under `yebente-lang` and sets the page `lang` attribute. A `ye-lang` event re-renders dynamic panels.
- The YeBente brand and the word sats stay untranslated in every language. Figures stay in sats (or BTC units), with no fiat conversion.
- Before this slice the dictionaries held 80 keys each and matched. The gaps were strings outside the dictionaries: hardcoded page text and hardcoded dynamic messages. This slice moves short phrases into the dictionaries and leaves long or templated text in English for native review.

## Coverage

- Inventoried translatable strings: 214 (182 dictionary strings plus 32 needs-human-review strings).
- English present: 214 of 214 (100%). English is the source text and the fallback.
- Swahili present: 182 of 214 (85%).
- Amharic present: 182 of 214 (85%).
- Before this slice, on this inventory, 80 of 214 strings had Swahili and Amharic.
- Invariant strings (brand, switch labels, figures, code prefixes) are listed at the end and stay out of the count, by design.

## Dictionary strings

| Key | Used via | EN | SW | AM | Gap action |
|---|---|---|---|---|---|
| receive | data-i18n | Receive | Pokea | ተቀበል | Covered before this slice |
| send | data-i18n | Send | Tuma | ላክ | Covered before this slice |
| activity | data-i18n, t() | Activity | Shughuli | እንቅስቃሴ | Covered before this slice |
| questions | data-i18n | Questions | Maswali | ጥያቄዎች | Covered before this slice |
| fees | data-i18n | Fees | Ada | ክፍያ | Covered before this slice |
| currentBalance | data-i18n | Current Balance | Salio la Sasa | የአሁኑ ሂሳብ ቀሪ | Covered before this slice |
| privatePilot | data-i18n | Private pilot | Jaribio la faragha | የግል ሙከራ | Covered before this slice |
| startTitle | data-i18n | Start here | Anza hapa | እዚህ ጀምር | Covered before this slice |
| startStep1 | data-i18n | Receive: make a Lightning invoice for Wavelength or Lightning senders, or share an on-chain address for regular bitcoin wallets. | Pokea: tengeneza ankara ya Lightning kwa watumaji wa Wavelength au Lightning, au shiriki anwani ya on-chain kwa wallet za kawaida za bitcoin. | ተቀበል፦ ለ Wavelength ወይም Lightning ላኪዎች የ Lightning ደረሰኝ ያዘጋጁ፤ ለመደበኛ የቢትኮይን ዌሌቶች ደግሞ የኦን-ቼይን አድራሻ ያጋሩ። | Covered before this slice |
| startStep2 | data-i18n | Send: scan a QR code, use a QR photo, paste, or pick a recent address. Review the fee before you confirm. | Tuma: changa msimbo wa QR, tumia picha ya QR, bandika, au chagua anwani ya karibuni. Kagua ada kabla ya kuthibitisha. | ላክ፦ የ QR ኮድን ቃኝ፤ ወይም የ QR ፎቶ፤ ወይም ለጥፍ፤ ወይም የቅርብ ጊዜ አድራሻን ምረጥ። ከማረጋገጥዎ በፊት ክፍያውን ተመልከት። | Covered before this slice |
| startStep3 | data-i18n | Your keys stay on this device. Tap the balance to switch between sats and BTC. | Funguo zako hubaki kwenye kifaa hiki. Gusa salio kubadilisha kati ya sats na BTC. | ቁልፎችዎ በመሳሪያዎ ላይ ይቆያሉ። በ sats እና በ BTC መካከል ለመቀየር ሂሳብ ቀሪውን መታ ያድርጉ። | Covered before this slice |
| gotIt | data-i18n | Got it | Sawa | ተረድተናል | Covered before this slice |
| wallet1 | wallet label builder | Wallet 1 | Wallet 1 | ዌሌት 1 | Covered before this slice |
| wallet2 | wallet label builder | Wallet 2 | Wallet 2 | ዌሌት 2 | Covered before this slice |
| unlockWallet | data-i18n | Unlock wallet | Fungua wallet | ዌሌቱን ክፈት | Covered before this slice |
| connectTitle | data-i18n | Connect your wallet | Unganisha wallet yako | ዌሌትዎን ያገናኙ | Covered before this slice |
| connectText | data-i18n | Receive and Send talk to a local bridge on your machine, never to this hosted page. No keys or coins are held here. | Pokea na Tuma huzungumza na bridge ya ndani kwenye mashine yako, kamwe sio ukurasa huu wa mtandaoni. Hakuna funguo wala sarafu zinazoshikiliwa hapa. | ተቀበል እና ላክ በመሳሪያዎ ላይ ካለው የአካባቢ ድልድይ ጋር ይወያያሉ፤ ከዚህ ድህረ ገጽ ጋር ደግሞ አይወያዩም። እዚህ ላይ ቁልፎችም ሳንቲምም አይይዙም። | Covered before this slice |
| connectStep1 | data-i18n | Start the bridge in the project folder. | Anzisha bridge kwenye folda ya mradi. | ድልድዩን በፕሮጀክቱ ማህደር ውስጥ ጀምር። | Covered before this slice |
| connectStep2 | data-i18n | Open the localhost address it prints. | Fungua anwani ya localhost inayochapishwa. | የሚያሳየውን የ localhost አድራሻ ክፈት። | Covered before this slice |
| connectStep3 | data-i18n | Choose Connect again below. | Chagua Unganisha tena hapa chini. | ከዚህ በታች እንደገና ያገናኙን ምረጥ። | Covered before this slice |
| connectAgain | data-i18n | Connect again | Unganisha tena | እንደገና ያገናኙ | Covered before this slice |
| amount | data-i18n | Amount | Kiasi | መጠን | Covered before this slice |
| memo | data-i18n, t() | Memo | Maelezo | ማስታወሻ | Covered before this slice |
| optional | data-i18n | (optional) | (hiari) | (አማራጭ) | Covered before this slice |
| recvNote | data-i18n | Lightning invoice suits a sender with a Wavelength or Lightning wallet. It settles straight into your balance. On-chain address suits a sender with a regular bitcoin wallet. It lands on-chain first, then seals into your balance. | Ankara ya Lightning inafaa kwa mtumaji mwenye wallet ya Wavelength au Lightning. Inaelekea moja kwa moja kwenye salio lako. Anwani ya on-chain inafaa kwa mtumaji mwenye wallet ya kawaida ya bitcoin. Inafika on-chain kwanza, kisha inaingia kwenye salio lako. | የ Lightning ደረሰኝ ለ Wavelength ወይም Lightning ዌሌት ላኪ ይስማማል። በቀጥታ ወደ ሂሳብ ቀሪዎ ይገባል። የኦን-ቼይን አድራሻ ለመደበኛ የቢትኮይን ዌሌት ላኪ ይስማማል። በመጀመሪያ በኦን-ቼይን ላይ ይገባል፤ ከዚያ ወደ ሂሳብ ቀሪዎ ይታተማል። | Covered before this slice |
| createInvoice | data-i18n, t() | Create invoice | Tengeneza ankara | ደረሰኝ ያዘጋጁ | Covered before this slice |
| onchainAddress | data-i18n, t() | On-chain address | Anwani ya on-chain | የኦን-ቼይን አድራሻ | Covered before this slice |
| copy | data-i18n, t() | Copy | Nakili | ቅዳ | Covered before this slice |
| recvBoardNote | data-i18n | On-chain receives board through a round. The operator fee is deducted when the round seals, and Activity shows the exact fee. | Upokeaji wa on-chain huingia kupitia raundi. Ada ya opereta hupunguzwa raundi inapotimia, na Shughuli huonyesha ada kamili. | በኦን-ቼይን የሚቀበለው በዙር አማካኝነት ይመጣል። ዙሩ ሲጠናቀቅ የኦፕሬተር ክፍያ ይቀንሳል፤ ትክክለኛው ክፍያ በእንቅስቃሴ ክፍል ይታያል። | Covered before this slice |
| scanInvoiceQr | data-i18n, t() | Scan invoice QR | Changa QR ya ankara | የደረሰኝ QRን ቃኝ | Covered before this slice |
| stopScanning | t() | Stop scanning | Simamisha kuchanga | ቃኙን አቁም | Covered before this slice |
| qrPhoto | data-i18n | QR photo | Picha ya QR | የ QR ፎቶ | Covered before this slice |
| paste | data-i18n | Paste | Bandika | ለጥፍ | Covered before this slice |
| light | data-i18n | Light | Taa | መብራት | Covered before this slice |
| zoom | data-i18n | Zoom | Kuza | አጉላ | Covered before this slice |
| onchainInstead | data-i18n | On-chain address instead of invoice (cooperative exit) | Anwani ya on-chain badala ya ankara (kutoka kwa ushirikiano) | ከደረሰኙ ይልቅ የኦን-ቼይን አድራሻ (በጋራ መውጣት) | Covered before this slice |
| lightningInvoice | data-i18n, t() | Lightning invoice | Ankara ya Lightning | የ Lightning ደረሰኝ | Covered before this slice |
| max | data-i18n | Max | Upeo | ከፍተኛ | Covered before this slice |
| recentDestinations | data-i18n, data-i18n-aria | Recent destinations | Anwani za karibuni | የቅርብ ጊዜ መዳረሻዎች | Covered before this slice |
| savedAddresses | data-i18n, data-i18n-aria | Saved addresses | Anwani zilizohifadhiwa | የተቀመጡ አድራሻዎች | Covered before this slice |
| saveAddressAbove | data-i18n | Save address above | Hifadhi anwani iliyo hapo juu | ከላይ ያለውን አድራሻ አስቀምጥ | Covered before this slice |
| savedOnDevice | data-i18n | Saved on this device only. | Imehifadhiwa kwenye kifaa hiki tu. | በመሳሪያዎ ላይ ብቻ ተቀምጧል። | Covered before this slice |
| reviewPayment | data-i18n, t() | Review payment | Kagua malipo | ክፍያውን ተመልከት | Covered before this slice |
| reviewOnchain | t() | Review on-chain send | Kagua utumaji wa on-chain | የኦን-ቼይን ላክን ተመልከት | Covered before this slice |
| networkFee | t() | Network fee | Ada ya mtandao | የአውታረ መረብ ክፍያ | Covered before this slice |
| miningFee | t() | Mining fee | Ada ya uchimbaji | የማዕድን ክፍያ | Covered before this slice |
| serviceFeeYe | data-i18n | Ye₿ente service fee | Ada ya huduma ya Ye₿ente | የ Ye₿ente የአገልግሎት ክፍያ | Covered before this slice |
| total | data-i18n | Total | Jumla | ጠቅላላ | Covered before this slice |
| confirmAndPay | data-i18n, t() | Confirm and pay | Thibitisha na ulipe | አረጋግጥና ክፈል | Covered before this slice |
| confirmAndExit | t() | Confirm and exit on-chain | Thibitisha na ondoka on-chain | አረጋግጥና በኦን-ቼይን ውጣ | Covered before this slice |
| cancel | data-i18n | Cancel | Ghairi | ሰርዝ | Covered before this slice |
| filterAll | data-i18n | All | Yote | ሁሉም | Covered before this slice |
| received | data-i18n, t() | Received | Imepokelewa | ተቀብሏል | Covered before this slice |
| sentChip | data-i18n, t() | Sent | Imetumwa | ተልኳል | Covered before this slice |
| exits | data-i18n | Exits | Kutoka | መውጫዎች | Covered before this slice |
| refresh | data-i18n, t() | Refresh | Fanya upya | እንደገና አድስ | Covered before this slice |
| exportCsv | data-i18n | Export CSV | Hamisha CSV | CSV ወደ ውጭ ላክ | Covered before this slice |
| nothingYet | t() | Nothing yet | Hakuna bado | እስካሁን ምንም የለም | Covered before this slice |
| nothingYetText | t() | Your first testnet receipt will appear here in stage v0.2. | Mapokezi yako ya kwanza ya testnet yataonekana hapa katika awamu v0.2. | የመጀመሪያዎ የ testnet መቀበያ እዚህ ላይ በደረጃ v0.2 ይታያል። | Covered before this slice |
| noMatches | t() | No matches | Hakuna inayofanana | የሚዛመድ የለም | Covered before this slice |
| noMatchesText | t() | Nothing matches this search yet. | Hakuna kinachofanana na utafutaji huu bado. | ከዚህ ፍለጋ ጋር የሚዛመድ ነገር ገና የለም። | Covered before this slice |
| nothingHere | t() | Nothing here | Hakuna hapa | እዚህ ምንም የለም | Covered before this slice |
| nothingHereText | t() | No transactions match this filter yet. | Hakuna miamala inayofanana na kichujio hiki bado. | ከዚህ ማጣሪያ ጋር የሚዛመድ ግብይት ገና የለም። | Covered before this slice |
| showMore | data-i18n | Show more | Onyesha zaidi | ተጨማሪ አሳይ | Covered before this slice |
| q1 | data-i18n | What does sending cost? | Gharama ya kutuma ni ipi? | መላክ ስንት ይጠይቃል? | Covered before this slice |
| q2 | data-i18n | Who holds my keys? | Nani hushikilia funguo zangu? | ቁልፎቼን ማን ይዟል? | Covered before this slice |
| q3 | data-i18n | How do coins become shillings? | Sarafu hubadilishwaje kuwa shilingi? | ሳንቲሞች እንዴት ወደ ሽሊንግ ይለወጣሉ? | Covered before this slice |
| q4 | data-i18n | What does getting coins out cost? | Kutoa sarafu nje kunagharimu kiasi gani? | ሳንቲሞችን ማውጣት ስንት ይጠይቃል? | Covered before this slice |
| q5 | data-i18n | Is this real money? | Hii ni pesa halisi? | ይህ እውነተኛ ገንዘብ ነው? | Covered before this slice |
| q6 | data-i18n | Where do I get help? | Nitapata msaada wapi? | እርዳታ ከየት አገኛለሁ? | Covered before this slice |
| feesNote1 | data-i18n | Total cost shown in sats before sending. Uses | Gharama ya jumla inaonyeshwa kwa sats kabla ya kutuma. Inatumia | ጠቅላላ ወጪ ከመላኩ በፊት በ sats ይታያል። የሚጠቀመው | Covered before this slice |
| feesNote2 | data-i18n | Wavelength. On-chain mining fees are separate. They are fixed per transaction, quoted before sending, and not capped. | Wavelength. Ada za uchimbaji wa on-chain ni tofauti. Zinawekwa kwa kila muamala, zinatajwa kabla ya kutuma, na hazina kikomo. | Wavelength። የኦን-ቼይን የማዕድን ክፍያዎች ለየብቻ ናቸው። ለእያንዳንዱ ግብይት ይቀመጣሉ፤ ከመላኩ በፊት ይገለጻሉ፤ ወሰን የላቸውም። | Covered before this slice |
| feesTotalClientCost | data-i18n | Total client cost | Gharama ya jumla ya mteja | ጠቅላላ የደንበኛ ወጪ | Covered before this slice |
| cappedAt1 | data-i18n | capped at 1% | imewekewa kikomo cha 1% | በ1% የተገደበ | Covered before this slice |
| wavelengthRailFee | data-i18n | Wavelength rail fee | Ada ya Wavelength | የ Wavelength ክፍያ | Covered before this slice |
| railFeeValue | data-i18n | 0.25% as quoted today | 0.25% kama ilivyotajwa leo | ዛሬ እንደተገለጸው 0.25% | Covered before this slice |
| serviceFeeValue | data-i18n | 0.25% on every send | 0.25% kwa kila utumaji | 0.25% በእያንዳንዱ ላክ | Covered before this slice |
| serviceBalance | data-i18n | Service balance | Salio la huduma | የአገልግሎት ቀሪ ሂሳብ | Covered before this slice |
| onchainMiningFee | data-i18n | On-chain mining fee | Ada ya uchimbaji ya on-chain | የኦን-ቼይን የማዕድን ክፍያ | Covered before this slice |
| miningFeeValue | data-i18n | Quoted before sending, not capped | Inatajwa kabla ya kutuma, haina kikomo | ከመላኩ በፊት ይገለጻል፤ ወሰን የለውም | Covered before this slice |
| noWalletConnected | data-i18n | No local wallet connected | Hakuna wallet ya karibu iliyounganishwa | ምንም የአካባቢ ዌሌት አልተገናኘም | Filled in this slice |
| chooseWallet | data-i18n-aria | Choose wallet | Chagua wallet | ዌሌት ምረጥ | Filled in this slice |
| switchUnitsTitle | data-i18n-title | Switch units | Badilisha vipimo | አሃዶችን ቀይር | Filled in this slice |
| hideDigits | data-i18n-title, data-i18n-aria, t() | Hide digits | Ficha tarakimu | አሃዞችን ደብቅ | Filled in this slice |
| showDigits | t() | Show digits | Onyesha tarakimu | አሃዞችን አሳይ | Filled in this slice |
| textSizeTitle | data-i18n-title | Text size | Ukubwa wa maandishi | የጽሑፍ መጠን | Filled in this slice |
| quickAmounts | data-i18n-aria | Quick amounts | Kiasi cha haraka | ፈጣን መጠኖች | Filled in this slice |
| recvMemoPlaceholder | data-i18n-placeholder | testnet receipt | risiti ya testnet | የ testnet ደረሰኝ | Filled in this slice |
| lnurlLabel | data-i18n | Lightning address: | Anwani ya Lightning: | የ Lightning አድራሻ: | Filled in this slice |
| copyAddress | data-i18n, t() | Copy address | Nakili anwani | አድራሻውን ቅዳ | Filled in this slice |
| invoiceQr | data-i18n-aria | Invoice QR code | QR ya ankara | የደረሰኝ QR ኮድ | Filled in this slice |
| addrNamePlaceholder | data-i18n-placeholder | Name for the address above | Jina la anwani iliyo hapo juu | ከላይ ያለው የአድራሻ ስም | Filled in this slice |
| searchPlaceholder | data-i18n-placeholder | Search memo, amount, reference | Tafuta maelezo, kiasi, rejea | ማስታወሻ፣ መጠን፣ ማጣቀሻ ፍለጋ | Filled in this slice |
| searchAria | data-i18n-aria | Search activity | Tafuta shughuli | እንቅስቃሴን ፍለጋ | Filled in this slice |
| exportTitle | data-i18n-title | Export CSV for the current filter | Hamisha CSV kwa kichujio cha sasa | ለአሁኑ ማጣሪያ CSV ወደ ውጭ ላክ | Filled in this slice |
| filterActivity | data-i18n-aria | Filter activity | Chuja shughuli | እንቅስቃሴን አጣራ | Filled in this slice |
| confirmPaymentGroup | data-i18n-aria | Confirm payment | Thibitisha malipo | ክፍያውን አረጋግጥ | Filled in this slice |
| wavelengthSymbol | data-i18n-alt | Wavelength symbol | Alama ya Wavelength | የ Wavelength ምልክት | Filled in this slice |
| qLnurl | data-i18n | Can I send to a Lightning address or LNURL? | Je, naweza kutuma kwa anwani ya Lightning au LNURL? | ወደ Lightning አድራሻ ወይም LNURL መላክ እችላለሁ? | Filled in this slice |
| qCamera | data-i18n | What if camera scanning does not work? | Kama kuchanganua kwa kamera hakufanyi kazi? | የካሜራ ቃኝ ካልሰራ ምን ይሆናል? | Filled in this slice |
| qSeed | data-i18n | Where is my seed phrase? | Msemo wangu wa kumbukumbu uko wapi? | የዘር ሃረግ የት አለ? | Filled in this slice |
| qLnRecv | data-i18n | Can I receive on a Lightning address? | Je, naweza kupokea kwa anwani ya Lightning? | በ Lightning አድራሻ መቀበል እችላለሁ? | Filled in this slice |
| bulkCollection | data-i18n | Bulk collection | Mkusanyiko kwa wingi | በጅምላ መሰብሰብ | Filled in this slice |
| collectAt | data-i18n | Collect at | Kusanya kwa | የመሰብሰቢያ መጠን | Filled in this slice |
| svcThresholdAria | data-i18n-aria | Service fee collection threshold in sats | Kiwango cha ukusanyaji wa ada ya huduma kwa sats | የአገልግሎት ክፍያ የመሰብሰቢያ ደረጃ በ sats | Filled in this slice |
| walletLocked | t() | Wallet locked · unlock to continue | Wallet imefungwa · fungua ili kuendelea | ዌሌቱ ተቆልፏል · ለመቀጠል ክፈት | Filled in this slice |
| walletUnreachable | t() | Wallet unreachable | Wallet haifikiki | ዌሌቱን መድረስ አልተቻለም | Filled in this slice |
| connectFirstTitle | t() | Connect the local wallet first | Unganisha wallet ya karibu kwanza | በመጀመሪያ የአካባቢ ዌሌቱን ያገናኙ | Filled in this slice |
| unlockFirstTitle | t() | Unlock the wallet first | Fungua wallet kwanza | በመጀመሪያ ዌሌቱን ክፈት | Filled in this slice |
| pendingIn | t() | pending in | inasubiri kupokelewa | ገቡ በመጠባበቅ ላይ | Filled in this slice |
| pendingOut | t() | pending out | inasubiri kutumwa | ወጪ በመጠባበቅ ላይ | Filled in this slice |
| today | t() | Today | Leo | ዛሬ | Filled in this slice |
| yesterday | t() | Yesterday | Jana | ትናንት | Filled in this slice |
| tomorrow | t() | Tomorrow | Kesho | ነገ | Filled in this slice |
| txExit | t() | On-chain exit | Kutoka on-chain | በኦን-ቼይን መውጫ | Filled in this slice |
| txBoarding | t() | Boarding | Kuingia | መግባት | Filled in this slice |
| txCompleted | t() | Completed | Imekamilika | ተጠናቋል | Filled in this slice |
| txPending | t() | Pending | Inasubiri | በመጠባበቅ ላይ | Filled in this slice |
| txFailed | t() | Failed | Imeshindwa | አልተሳካም | Filled in this slice |
| feeLabel | t() | Fee | Ada | ክፍያ | Filled in this slice |
| copied | t() | Copied | Imenakiliwa | ተቀድቷል | Filled in this slice |
| copyFailedShort | t() | Copy failed | Imeshindwa kunakili | መቅዳት አልተሳካም | Filled in this slice |
| rowStatus | t() | Status | Hali | ሁኔታ | Filled in this slice |
| rowNote | t() | Note | Maelezo | ማስታወሻ | Filled in this slice |
| rowReason | t() | Reason | Sababu | ምክንያት | Filled in this slice |
| rowAddress | t() | Address | Anwani | አድራሻ | Filled in this slice |
| rowTransaction | t() | Transaction | Muamala | ግብይት | Filled in this slice |
| rowConfirmedAt | t() | Confirmed at block | Imethibitishwa kwa block | በብሎክ ተረጋግጧል | Filled in this slice |
| rowPhase | t() | Phase | Awamu | ደረጃ | Filled in this slice |
| rowTime | t() | Time | Muda | ሰዓት | Filled in this slice |
| rowEntry | t() | Entry | Ingizo | መዝገብ | Filled in this slice |
| removeWord | t() | Remove | Ondoa | አስወግድ | Filled in this slice |
| savedAddressDefault | t() | Saved address | Anwani iliyohifadhiwa | የተቀመጠ አድራሻ | Filled in this slice |
| busyUnlocking | t() | Unlocking… | Inafungua… | በመክፈት ላይ… | Filled in this slice |
| busyCreating | t() | Creating… | Inatengeneza… | በማዘጋጀት ላይ… | Filled in this slice |
| busyLoading | t() | Loading… | Inapakia… | በመጫን ላይ… | Filled in this slice |
| busyCheckingFee | t() | Checking fee… | Inakagua ada… | ክፍያውን በመፈተሽ ላይ… | Filled in this slice |
| busyRefreshing | t() | Refreshing… | Inafanya upya… | እንደገና በማድስ ላይ… | Filled in this slice |
| busyPaying | t() | Paying… | Inalipa… | በመክፈል ላይ… | Filled in this slice |
| busyExiting | t() | Exiting… | Inatoka… | በመውጣት ላይ… | Filled in this slice |
| walletUnlocked | t() | Wallet unlocked. | Wallet imefunguliwa. | ዌሌቱ ተከፍቷል። | Filled in this slice |
| renameWalletPrompt | t() | Name this wallet. Leave empty to use the bridge label. | Ipe wallet hii jina. Acha tupu kutumia lebo ya bridge. | ለዚህ ዌሌት ስም ሰጥ። ባዶ ከሆነ የድልድይ መለያ ይጠቅማል። | Filled in this slice |
| enterAmountSats | t() | Enter a whole amount in sats. | Ingiza kiasi kizima kwa sats. | ሙሉ መጠንን በ sats ያስገቡ። | Filled in this slice |
| enterAmountBtc | t() | Enter an amount in BTC above zero. | Ingiza kiasi kwa BTC kilicho juu ya sifuri. | ከዜሮ በላይ በBTC መጠን ያስገቡ። | Filled in this slice |
| noInvoiceBack | t() | No invoice came back from the wallet. | Hakuna ankara iliyorejeshwa kutoka wallet. | ከዌሌቱ ምንም ደረሰኝ አልመጣም። | Filled in this slice |
| noBoardingBack | t() | No boarding address came back from the wallet. | Hakuna anwani ya kupanda iliyorejeshwa kutoka wallet. | ከዌሌቱ የሚገባበት አድራሻ አልመጣም። | Filled in this slice |
| copyFailedText | t() | Copy failed here. Select the text and copy it manually. | Imeshindwa kunakili hapa. Chagua maandishi na unakili mwenyewe. | እዚህ ላይ መቅዳት አልተሳካም። ጽሑፉን ምረጥና እራስዎ ቅዱ። | Filled in this slice |
| copyFailedAddr | t() | Copy failed here. Select the address and copy it manually. | Imeshindwa kunakili hapa. Chagua anwani na unakili mwenyewe. | እዚህ ላይ መቅዳት አልተሳካም። አድራሻውን ምረጥና እራስዎ ቅዱ። | Filled in this slice |
| recvOutLn | t() | Lightning invoice, for Wavelength or Lightning senders | Ankara ya Lightning, kwa watumaji wa Wavelength au Lightning | የ Lightning ደረሰኝ፤ ለ Wavelength ወይም Lightning ላኪዎች | Filled in this slice |
| recvOutOn | t() | On-chain address, for regular bitcoin wallets | Anwani ya on-chain, kwa wallet za kawaida za bitcoin | የኦን-ቼይን አድራሻ፤ ለመደበኛ የቢትኮይን ዌሌቶች | Filled in this slice |
| createdInvoiceFor | t() | Created invoice for | Ankara imetengenezwa kwa | የተዘጋጀ ደረሰኝ ለ | Filled in this slice |
| noFeeReceive | t() | No fee to receive. | Hakuna ada ya kupokea. | ለመቀበል ክፍያ የለም። | Filled in this slice |
| pasteOnchainFirst | t() | Paste an on-chain address first. | Bandika anwani ya on-chain kwanza. | በመጀመሪያ የኦን-ቼይን አድራሻን ለጥፍ። | Filled in this slice |
| pasteInvoiceFirst | t() | Paste a Lightning invoice first. | Bandika ankara ya Lightning kwanza. | በመጀመሪያ የ Lightning ደረሰኝን ለጥፍ። | Filled in this slice |
| unknownDest | t() | That does not look like an invoice, address or Lightning address. | Hiyo haionekani kama ankara, anwani au anwani ya Lightning. | ይህ እንደ ደረሰኝ፣ አድራሻ ወይም የ Lightning አድራሻ አይመስልም። | Filled in this slice |
| invalidAddrCheck | t() | That address does not look valid. Check it and try again. | Anwani hiyo haionekani kuwa sahihi. Ikague na ujaribu tena. | ይህ አድራሻ ትክክል አይመስልም። እንደገና ፈትሽና ሞክር። | Filled in this slice |
| invoiceExpiredErr | t() | That invoice has expired. Ask the sender for a fresh one. | Ankara hiyo imeisha muda. Omba mtumaji ankara mpya. | ይህ ደረሰኝ ጊዜው አልፏል። ከላኪው አዲስ ደረሰኝ ጠይቅ። | Filled in this slice |
| wrongNetwork | t() | That invoice is for a different network than this wallet. | Ankara hiyo ni ya mtandao tofauti na wallet hii. | ይህ ደረሰኝ ከዚህ ዌሌት የተለየ አውታረ መረብ ጋር ነው። | Filled in this slice |
| amountExceeds | t() | Amount is more than the confirmed balance. | Kiasi ni kikubwa kuliko salio lililothibitishwa. | መጠኑ ከተረጋገጠው ሂሳብ ቀሪ በላይ ነው። | Filled in this slice |
| balanceUnknown | t() | Balance is not known yet. Wait for the wallet to connect. | Salio halijulikani bado. Subiri wallet iunganishwe. | ሂሳብ ቀሪው ገና አልታወቀም። ዌሌቱ እስኪገናኝ ጠብቅ። | Filled in this slice |
| invalidSaveAddr | t() | Paste a valid on-chain address before saving. | Bandika anwani sahihi ya on-chain kabla ya kuhifadhi. | ከመቀመጥዎ በፊት ትክክለኛ የኦን-ቼይን አድራሻን ለጥፍ። | Filled in this slice |
| clipboardEmpty | t() | Clipboard is empty. Copy an invoice first. | Ubao wa kunakili uko tupu. Nakili ankara kwanza. | የቅጂ ሰሌዳው ባዶ ነው። በመጀመሪያ ደረሰኝ ቅዳ። | Filled in this slice |
| clipboardRefused | t() | Clipboard read was refused. Paste manually instead. | Usomaji wa ubao umekataliwa. Bandika mwenyewe badala yake. | የቅጂ ሰሌዳውን ማንበብ ተከልክሏል። ይልቅ በእራስዎ ለጥፍ። | Filled in this slice |
| lnurlHintPre | t() | Lightning address or LNURL. Enter an amount, then | Anwani ya Lightning au LNURL. Ingiza kiasi, kisha | የ Lightning አድራሻ ወይም LNURL። መጠን ያስገቡ፤ ከዚያ | Filled in this slice |
| notQuoted | t() | Not quoted yet | Haijatajwa bado | ገና አልተገለጸም | Filled in this slice |
| miningFeeAbove1 | t() | Mining fee above 1% of this amount. Mining fees are not capped. | Ada ya uchimbaji ni zaidi ya 1% ya kiasi hiki. Ada za uchimbaji hazina kikomo. | የማዕድን ክፍያ ከዚህ መጠን 1% በላይ ነው። የማዕድን ክፍያዎች ወሰን የላቸውም። | Filled in this slice |
| feeAboveCap | t() | Fee above the 1% cap shown in Fees. | Ada ni zaidi ya kikomo cha 1% kinachoonyeshwa kwenye Ada. | ክፍያው በክፍያዎች ውስጥ በተገለጸው የ1% ወሰን በላይ ነው። | Filled in this slice |
| railInWallet | t() | In wallet network | Katika mtandao wa wallet | በዌሌት አውታረ መረብ | Filled in this slice |
| railOnchain | t() | On-chain | On-chain | ኦን-ቼይን | Filled in this slice |
| railLightning | t() | Lightning | Lightning | Lightning | Filled in this slice |
| scanningHint | t() | Scanning… centre the QR code. Tap the preview to refocus. | Inachanganua… weka msimbo wa QR katikati. Gusa onyesho ili kuzingatia tena. | በቃኙ ላይ… የ QR ኮድን መሃል አድርጎ አስቀምጥ። እንደገና ለማነጣጠር ቅድመ እይታውን መታ ያድርጉ። | Filled in this slice |
| cameraUnsupported | t() | Camera scan needs Chrome or Edge here. Paste the invoice instead. | Kuchanganua kwa kamera kunahitaji Chrome au Edge hapa. Bandika ankara badala yake. | የካሜራ ቃኝ እዚህ Chrome ወይም Edge ይጠይቃል። ይልቅ ደረሰኙን ለጥፍ። | Filled in this slice |
| cameraUnavailable | t() | Camera unavailable. Paste the invoice instead. | Kamera haipatikani. Bandika ankara badala yake. | ካሜራው አይገኝም። ይልቅ ደረሰኙን ለጥፍ። | Filled in this slice |
| qrUnsupported | t() | QR photo reading is not supported on this browser. Paste the invoice instead. | Kusoma picha ya QR hakutumiki kwenye kivinjari hiki. Bandika ankara badala yake. | የ QR ፎቶ ማንበብ በዚህ አሳሽ አይደገፍም። ይልቅ ደረሰኙን ለጥፍ። | Filled in this slice |
| qrNotFound | t() | No QR code found in that photo. Try a clearer photo or paste the invoice. | Hakuna msimbo wa QR uliopatikana kwenye picha hiyo. Jaribu picha iliyo wazi zaidi au bandika ankara. | በዚያ ፎቶ ላይ የ QR ኮድ አልተገኘም። የበለጠ ግልጽ ፎቶ ሞክር ወይም ደረሰኙን ለጥፍ። | Filled in this slice |
| qrUnreadable | t() | Could not read that photo. Paste the invoice instead. | Picha hiyo haikusomeka. Bandika ankara badala yake. | ዚያ ፎቶ ማንበብ አልተቻለም። ይልቅ ደረሰኙን ለጥፍ። | Filled in this slice |
| bridgeUnreachable | t() | Could not reach the local bridge. Is it running on this machine? | Imeshindikana kuwasiliana na bridge ya karibu. Je, inafanya kazi kwenye mashine hii? | ከአካባቢ ድልድዩ ጋር መገናኘት አልተቻለም። በዚህ ማሽን ላይ እየሰራ ነው? | Filled in this slice |
| errBalanceCover | t() | The wallet's confirmed balance does not cover this yet | Salio lililothibitishwa la wallet bado halitoshi kwa hili | የዌሌቱ የተረጋገጠ ሂሳብ ቀሪ ለዚህ ገና አይበጅም | Filled in this slice |
| errChecksum | t() | That invoice did not pass its checksum. Ask the sender for a fresh one | Ankara hiyo haikupita ukaguzi wake wa checksum. Omba mtumaji ankara mpya | ይህ ደረሰኝ የ checksum ፍተሻውን አልተሳካም። ከላኪው አዲስ ደረሰኝ ጠይቅ | Filled in this slice |
| errUnreadable | t() | That invoice could not be read. Ask the sender for a fresh one | Ankara hiyo haikusomeka. Omba mtumaji ankara mpya | ይህ ደረሰኝ ማንበብ አልተቻለም። ከላኪው አዲስ ደረሰኝ ጠይቅ | Filled in this slice |
| balanceWord | t() | Balance | Salio | ሂሳብ ቀሪ | Filled in this slice |
| switchUnitsSentence | t() | Switch between sats and bitcoin | Badilisha kati ya sats na bitcoin | በ sats እና በ bitcoin መካከል ቀይር | Filled in this slice |

## Needs human review (English only in this slice)

Each row below renders in English in every language. The gap action says what a native reviewer or a template pass still owes. Nothing here was guessed.

| Location | EN string | Gap action |
|---|---|---|
| Page title element | YeBente Wavelength: self-custodial Bitcoin wallet | needs-human-review: Search and tab text. Needs native wording for self-custodial before localizing. |
| Meta description | YeBente Wavelength wallet, stage v0.2 on Signet. Self-custodial: your keys stay on your device and no funds are held here. Private pilot for Ethiopia and Kenya. | needs-human-review: Search snippet text, not page chrome. Localize with the title in one pass. |
| Text size button aria-label template | Text size &lt;N> percent. Change text size | needs-human-review: Interpolated template. Needs a template form native review can approve. |
| Receive expiry line | Expires &lt;date/time> · &lt;relative>. | needs-human-review: Relative time phrases (expired, in under a minute, in N min, in N h) do not map word for word. One template pass needed. |
| Send invoice info expiry | expired / Expires &lt;date/time> | needs-human-review: Same expiry template as the receive line. |
| Fees accrued value | &lt;amount> of &lt;threshold> | needs-human-review: Amount template in the Fees panel. Needs a template form. |
| Fees collection value | Service fees collect in bulk at &lt;threshold> | needs-human-review: Amount template in the Fees panel. Needs a template form. |
| Confirm note: service fees held | &lt;amount> in service fees is held for mainnet collection. | needs-human-review: Amount-interpolated sentence. Needs a template form, then native review. |
| Confirm note: bulk collected with mining fee | &lt;amount> in accumulated service fees is collected after this send, with a mining fee of about &lt;amount>. | needs-human-review: Amount-interpolated sentence. Needs a template form, then native review. |
| Confirm note: bulk collected | Accumulated service fees are collected after this send. | needs-human-review: Confirm note sentence. Left with the other service fee templates for one review pass. |
| Confirm note: service fee added | Service fee is added to your service balance. | needs-human-review: Confirm note sentence. Left with the other service fee templates for one review pass. |
| Confirm note: quote validity | Quote valid until &lt;time>. | needs-human-review: Time-interpolated sentence. Needs a template form. |
| Send result line | Paid &lt;amount> · fee &lt;amount> · &lt;settlement> · &lt;status>, plus service fee clauses. | needs-human-review: Amount and status template shown after payment. Needs a template form. |
| Questions answer: sending cost | The confirmation shows every cost before you send... (full paragraph) | needs-human-review: Answer bodies stay in English in this slice. Each needs a full native translation pass. |
| Questions answer: Lightning address send | Yes. Paste or scan a Lightning address, an LNURL code, or an LNURL link in Send... (full paragraph) | needs-human-review: Answer bodies stay in English in this slice. Each needs a full native translation pass. |
| Questions answer: camera scanning | Use QR photo, Paste, or type the invoice yourself... (full paragraph) | needs-human-review: Answer bodies stay in English in this slice. Each needs a full native translation pass. |
| Questions answer: keys | You do. The wallet and its keys stay on this device... (full paragraph) | needs-human-review: Answer bodies stay in English in this slice. Each needs a full native translation pass. |
| Questions answer: seed phrase | Your seed phrase stays on your own device... (full paragraph, contains a link) | needs-human-review: Answer bodies stay in English in this slice. Link-bearing text also needs split spans like the fees note. |
| Questions answer: Lightning address receive | Yes, on your own machine... (full paragraph) | needs-human-review: Answer bodies stay in English in this slice. Each needs a full native translation pass. |
| Questions answer: shillings | This wallet sends and receives Bitcoin only... (full paragraph) | needs-human-review: Answer bodies stay in English in this slice. Each needs a full native translation pass. |
| Questions answer: getting coins out | Cooperative exit to an on-chain address costs the network mining fee... (full paragraph) | needs-human-review: Answer bodies stay in English in this slice. Each needs a full native translation pass. |
| Questions answer: real money | No. This is a private pilot on test networks with test coins... (full paragraph) | needs-human-review: Answer bodies stay in English in this slice. Each needs a full native translation pass. |
| Questions answer: help | The setup guide in the project repository explains every step... (full paragraph, contains links) | needs-human-review: Answer bodies stay in English in this slice. Link-bearing text also needs split spans like the fees note. |
| Receive panel: Lightning address note | Payments to this address land in the first wallet... (full paragraph) | needs-human-review: Three sentence note under the Lightning address. Needs a full native translation pass. |
| Footer line 1 | Built for a small private circle in Ethiopia and Kenya. Not a public launch. Users own their keys. | needs-human-review: Footer text. Short sentences, but public-facing brand words. Needs native review with line 2. |
| Footer line 2 | Follow the stages in the project repository / setup guide. Support this work on altradits.com. | needs-human-review: Contains links. textContent switching would remove them, so it needs split spans first. |
| Activity detail: copy full reference aria-label | Copy full &lt;label> | needs-human-review: Template with a trailing English row label. Needs a template form. |
| Recent destination chip aria-label | Use recent address &lt;address> | needs-human-review: Template with a trailing address. Needs a template form. |
| Activity dates and times | Weekday dates and times render with en-GB formatting (Today/Yesterday/Tomorrow words are localized) | needs-human-review: Locale formatting still uses en-GB. Switch to sw-KE / am-ET with native review. |
| Bridge request failure | Request failed (&lt;status>) | needs-human-review: Status template in the shared error path. Needs a template form. |
| Daemon and bridge passthrough text | Error bodies, entry notes, reasons, phases, invoice descriptions and warnings from the wallet and bridge | needs-human-review: External dynamic text. English by the page design note in this slice. Localizing needs bridge-side strings. |
| CSV export file | Header row date/kind/status/amount_sat/fee_sat/note/reference and file name yebente-activity.csv | needs-human-review: Export file content, not page chrome. Out of scope for the on-page switch. |

## Invariant by design (not gaps)

- Brand and wordmark: YeBente with the Bitcoin sign, the logo alt text, and the Wavelength name.
- Language switcher labels EN, SW, AM and the language names English, Kiswahili, and the Amharic endonym: proper names for the switch itself.
- Figures and units: sats and BTC suffixes, formatted amounts, quick amount numerals, threshold select figures, and numeric placeholders.
- Code-shaped text: Lightning invoice and address prefixes (lntbs1, tb1p), the bridge start command line, and the VTXO term in activity details.
- The CSV file name. File headers are listed under needs-human-review because they are spellings a reviewer may still change.

## Honest limits

- Swahili and Amharic wording in this slice is drafted for short UI phrases and needs a native speaker review (Ethiopia for Amharic, Kenya for Swahili) before any public launch. Long paragraphs, templated sentences, and locale date formats wait for that review, as tabled above.
- Wallet and bridge messages that arrive as dynamic text (errors, notes, phases, descriptions, warnings) stay in English in this slice, per the design note at the top of the page script.
- After a language switch, the connected wallet line (network name, wallet label, pending amounts) refreshes on the next wallet refresh. Locked and unreachable lines, activity rows, recent chips, address book labels, and confirm panels refresh at once.
- Amount templates that mix words and figures in English word order were left in English rather than risk broken grammar in Swahili or Amharic.

## Verdict

Short UI chrome now reads in English, Swahili, and Amharic: 182 of 214 inventoried strings (85%) in each of Swahili and Amharic. The 32 needs-human-review rows above (answer paragraphs, footer, title and meta text, amount and time templates, locale formats, and passthrough dynamic text) remain for native review. Issue #41 stays open until that review lands and a fresh device check confirms the four core flows in all three languages.
