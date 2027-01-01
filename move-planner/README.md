# NoevaPet move planner

Answers one question for people moving abroad with a dog or cat: what will it really cost, and can I do it myself?
Static pages, no server. Nothing is sent; pets and journeys are stored only in the visitor's browser when they press Save. Live at https://noevapet.com since 29 December 2026. This folder holds the draft version with the draft bar and `noindex`.
It is separate from the shop site on `production` / `production-de` and does not use NOEVA CORE.

- `data.js`: prices, rules' sources and exchange rates. Change a value only after reading its source, and update `read`.
- `plan.js`: dates, eligibility and cost logic. `total` includes the shared vet costs and the owner's car or flight for the pet; if the price of the transport itself is missing, `key` is set and the pages show no total. Fuel: 6 to 9 litres per 100 km at the EU bulletin's petrol price for Germany, 800 km unless changed.
- A row without a price is `missing`. It counts as required (`need`) unless its item has `depends`, for charges that do not arise on every move (`may`). Pages show known costs, both lists and whether the budget is complete. `status` in `view.js` words the date of every source.
- `plan.html` and `app.js`: the planner. `view.js`: how prices look, shared by planner and guides. `combo.js`: country fields. `home.js`: route finder, and forwards old `index.html#...` links. `crate.js`: crate calculator.
- `build.cjs` writes `index.html`, `guides.html`, all guide pages, `related.js` and the header and footer of the other pages. `guides.cjs` holds the guide texts. Run `node build.cjs` after every change to data, texts, header or footer; a test fails if you forget. Never edit the generated pages. Add a guide only for rules that were read at the source.
- Coverage: entry rules belong to the destination and sort every origin into groups (`ruleFor` in `plan.js`, country lists in `data.js`).
  Checked destinations: Great Britain, the 27 EU countries, Switzerland, Canada, the USA, Australia, New Zealand. Sri Lanka is `unsure`: main steps, no dates.
  Origins missing from Australia's or New Zealand's list are `refused`. `prices` routes have some transport prices (`flight` and `moverPrice` in `data.js`). `full` routes also have prices and dates: DE-GB, GB-CA, LK-GB.
  Every other destination is shown as not yet checked, with no rules, dates or prices. Add an `authorities` link only after opening the page.
- `store.js`: saved pets and journeys (storage key `noevapet`), import checks, calendar file. `my.js`: the My pets and My journeys pages. A journey also keeps up to three movers’ offers (`offers`); older entries have none. Keep the field names, or convert old data: visitors' saved entries must still load. Ticks are stored by step title, so renaming a step in `plan.js` clears its tick.
- Accounts, document uploads, further languages, a partner directory and paid services are left for later on purpose.
- Dates: a blood sample must be 3 months and 90 days old when the certificate is signed (EU, Switzerland) or the journey starts (Great Britain), so arrival is at least a day later. New Zealand: the plan counts by the 2026 standard; until 31 March 2027 the 2021 one is accepted too, which the page says but does not calculate. A pet that lived in another country in the past 6 months gets no dates (`lived`, form field `thirdCountry`).
- New visitors see no example dates. Saving and copying need both confirmations (`petConfirmed`, `tripConfirmed`), which any changed answer resets. `plan.html#de-gb-dog-mover` opens the plan at the movers.
- Disclaimer: the short texts are in `RELY` in `build.cjs`, which writes them into every guide, the plan and My journeys. The long one is `legal.html#rely`. It does not limit liability; a lawyer has not reviewed it.
- Paid links: `PAID` in `build.cjs`. A box without `url` carries `data-pending`, as do the open points in `privacy.html`, and `release.sh` stops on that mark. Each box has a second, unpaid button; keep both, because the paid one asks for consent. Use plain links only, no forms, frames or banners from the companies.
- Tests: `node --test test/*.cjs`

Rules: never guess a price or count a missing one as zero. Rules come from authorities only. Moves outside an ordinary pet move show no cost and no dates. Do not imply that a mover is a partner before one has agreed.

Still open
- Prices for single items come from few companies each, and some are from 2024 or 2025 (MoveHub, Advance Moves). Replace them when newer ones are found. Air France's pet page could not be read.
- Read every source on the live page. The draft used stored page copies, some without a date. On 29 December 2026 the undated and older pages were read a second time.
- Air Canada's restriction table does not name the UK. Ask the airline to confirm UK departures all the same.
- Australia: both approved-country lists match the live page of 1 December 2026 (text supplied by Frederick on 30 December 2026). An undated older copy also said 20 approved countries have no agreed health certificate. The live page sends Bermuda, one of the 20, to the normal group 3 guide without that note (30 December 2026), so the planner does not say it. Norfolk Island and Cocos Islands to Australia are not covered.
- New Zealand: prices of the three approved quarantine facilities.
- Last release: 30 December 2026, 22:55 UTC, from branch claude/project-thread-q1i1ly (clearer disclaimer), site files as in commit 97baa01.
- Sri Lanka: read the DAPH health requirements for dogs and cats in force since 1 January 2026 (https://daph.gov.lk/files/uploads/pdf_document/0-1767258605.pdf and 0-1767258721.pdf). On 30 December 2026 the site still dropped every connection. The Australian government pages for Sri Lanka, reviewed 22 January 2026, match the steps shown. No other official copy of the two PDFs was found, and Frederick cannot open them either. Until the originals are read: main steps, no dates.
- SWISS and Lufthansa do not define their price zones on the pages read; Canada as "long-haul" is our reading.
- Switzerland from high-risk countries: article 15 as in force since 15 November 2026 asks for 90 days between sample and entry (text supplied by Frederick on 30 December 2026; Fedlex refuses automated reading). The federal application page still says 3 months. The planner counts the longer of the two. Paragraph 2 waives the 90 days for a returning pet and paragraph 4 the test after mere transit: both are explained, not calculated.
- USA: dogs from Mexico need a certificate from a SENASICA-approved vet (USDA import alert updated 9 July 2025, copy of 23 October 2026).
- Fetchapet's UK to Canada prices are from a page last changed in May 2024.
- `favicon.svg`, `favicon.ico` and `apple-touch-icon.png` redraw the logo mark in white and coral on teal. Give a changed image a new file name, because browsers keep the old one (`img/noevapet-logo.png`).
- Fonts are stored in `fonts/` (SIL Open Font License).
- `legal.html` and `privacy.html` are written. Update both before partners, analytics or a sending form are added.
- `./release.sh <folder>` builds the public version. It uploads nothing.
- Quote requests are copied by the visitor. Sending them to movers needs a partner, consent and a privacy review.

Updating the live site
- Compare the live files with the last release first (Hostinger file list and file reader). On 30 December 2026 the live site was changed outside this repository after the 09:09 UTC deployment: three guides, planner fields, confirmations, an offer comparison. Those changes were rebuilt here the same day.
- `./release.sh <folder>` builds the public version. Pack its contents as a .tar.gz, upload that to the site folder and run the Hostinger static archive deploy for noevapet.com. It replaces everything there and removes the archive. Clear the site cache afterwards.
- noevapet.com is no longer deployed from the `production` branch; that automatic deployment was removed on 29 December 2026 so that a push cannot overwrite the planner. noevapet.de still deploys from `production-de`.
- To bring back the older German site on noevapet.com, deploy the `production` branch there again. Hostinger also keeps backups of the account.
