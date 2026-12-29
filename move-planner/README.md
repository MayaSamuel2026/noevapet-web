# NoevaPet move planner

Answers one question for people moving abroad with a dog or cat: what will it really cost, and can I do it myself?
Static page, no build step, no server, nothing stored or sent. Private draft: not deployed, `noindex` is set.
It is separate from the shop site on `production` / `production-de` and does not use NOEVA CORE.

- `data.js`: prices, rules' sources and exchange rates. Change a value only after reading its source, and update `read`.
- `plan.js`: dates, eligibility and cost logic. `app.js`: the page.
- Coverage: entry rules belong to the destination and sort every origin into groups (`ruleFor` in `plan.js`, country lists in `data.js`).
  Checked destinations: Great Britain, the 27 EU countries, Switzerland, Canada, the USA, Australia, New Zealand. Sri Lanka is `unsure`: main steps, no dates.
  Origins missing from Australia's or New Zealand's list are `refused`. `prices` routes have some transport prices (`flight` and `moverPrice` in `data.js`). `full` routes also have prices and dates: DE-GB, GB-CA, LK-GB.
  Every other destination is shown as not yet checked, with no rules, dates or prices. Add an `authorities` link only after opening the page.
- Tests: `node --test test/plan.test.cjs`

Rules: never guess a price or count a missing one as zero. Rules come from authorities only. Moves outside an ordinary pet move show no cost and no dates. Do not imply that a mover is a partner before one has agreed.

Before launch
- Read every source on the live page. The draft used stored page copies, some without a date. On 29 December 2026 the undated and older pages were read a second time.
- Air Canada's restriction table does not name the UK. Ask the airline to confirm UK departures all the same.
- Australia: recheck both approved-country lists, because an origin missing from them is refused. Norfolk Island and Cocos Islands to Australia are not covered.
- New Zealand: prices of the three approved quarantine facilities.
- Sri Lanka: read the DAPH health requirements for dogs and cats in force since 1 January 2026 (https://daph.gov.lk/files/uploads/pdf_document/0-1767258605.pdf and 0-1767258721.pdf). The site did not answer. Until then: main steps, no dates.
- SWISS and Lufthansa do not define their price zones on the pages read; Canada as "long-haul" is our reading.
- Switzerland from high-risk countries: 30 days, then 3 months after the sample, from the ordinance as of 16 September 2024 and the federal application page. A newer version of the ordinance is listed for November 2026; read it on Fedlex. USA: recheck the screwworm list, and Mexico in particular.
- Fetchapet's UK to Canada prices are from a page last changed in May 2024.
- Fonts are stored in `fonts/` (SIL Open Font License).
- `legal.html` and `privacy.html` are written. Update both before partners, analytics or a sending form are added.
- `./release.sh <folder>` builds the public version. It uploads nothing.

Publishing to noevapet.com (address and go-ahead are Frederick's decisions; checked read-only on 29 December 2026)
- noevapet.com holds the older German site behind Coming Soon. All file names and sizes in the site folder and `assets` match the `production` branch, which Hostinger deploys there on every push. noevapet.de is deployed the same way from `production-de` and has the same content.
- First switch off that automatic deployment for noevapet.com, or the next push to `production` overwrites the planner. Then deploy the release folder. Leave noevapet.de and both branches alone.
- To go back, deploy the `production` branch to noevapet.com again. Hostinger also keeps daily backups of the account.
- Quote requests are copied by the visitor. Sending them to movers needs a partner, consent and a privacy review.
