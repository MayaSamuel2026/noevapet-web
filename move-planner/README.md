# NoevaPet move planner

Answers one question for people moving abroad with a dog or cat: what will it really cost, and can I do it myself?
Static page, no build step, no server, nothing stored or sent. Private draft: not deployed, `noindex` is set.
It is separate from the shop site on `production` / `production-de` and does not use NOEVA CORE.

- `data.js`: prices, rules' sources and exchange rates. Change a value only after reading its source, and update `read`.
- `plan.js`: dates, eligibility and cost logic. `app.js`: the page.
- Coverage: entry rules belong to the destination and sort every origin into groups (`ruleFor` in `plan.js`, country lists in `data.js`).
  Checked destinations: Great Britain, the 27 EU countries, Switzerland, Canada, the USA. `full` routes also have prices and dates: DE-GB, GB-CA, LK-GB.
  Every other destination is shown as not yet checked, with no rules, dates or prices. Add an `authorities` link only after opening the page.
- Tests: `node --test test/plan.test.cjs`

Rules: never guess a price or count a missing one as zero. Rules come from authorities only. Moves outside an ordinary pet move show no cost and no dates. Do not imply that a mover is a partner before one has agreed.

Before launch
- Read every source on the live page. The draft used stored page copies, some without a date.
- Confirm with Air Canada that it takes pets in the hold on UK departures; its country list could not be read.
- Confirm the Canadian inspection fee: page copies showed CAD 34.46 and 35.98, a 2026 guide 36.95.
- Switzerland from high-risk countries: get the waiting time from the FSVO. USA: check the screwworm country list.
- Legal notice, privacy page, self-hosted fonts, remove the draft bar and `noindex`.
- Quote requests are copied by the visitor. Sending them to movers needs a partner, consent and a privacy review.
