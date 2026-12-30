const test = require('node:test'), assert = require('node:assert');
const P = require('../plan.js'), D = require('../data.js');
const T = '2026-12-29';
const base = { from: 'DE', to: 'GB', species: 'dog', pets: 1, age: 'adult', chip: true, rabies: true, rabiesDate: '2026-05-04', passport: true, driving: true, canDrive: true, arrival: '2027-03-01', size: 'hold' };
const s = o => Object.assign({}, base, o);

test('21 full days: a first vaccination today allows arrival on day 22', () => {
  assert.equal(P.dates(s({ rabies: false }), T).earliest, '2027-01-20');
  assert.equal(P.addDays('2026-10-01', 31), '2026-11-01');
});
test('a vaccination given before the chip, or without a date, does not count', () => {
  assert.equal(P.facts(s({ chip: false }), T).rabiesOk, false);
  assert.equal(P.facts(s({ rabiesDate: '' }), T).rabiesOk, false);
  assert.equal(P.facts(s({ rabiesDate: '2027-01-05' }), T).rabiesOk, false);
});
test('Sri Lanka from zero: 30 days, then 3 months', () => {
  assert.equal(P.dates(s({ from: 'LK', to: 'GB', rabies: false }), T).earliest, '2027-04-29');
});
test('Sri Lanka: a blood sample taken too early must be repeated', () => {
  const early = s({ from: 'LK', to: 'GB', rabiesDate: '2026-11-01', blood: true, bloodDate: '2026-11-20' });
  assert.equal(P.facts(early, T).bloodOk, false);
  const ok = s({ from: 'LK', to: 'GB', rabiesDate: '2026-10-01', blood: true, bloodDate: '2026-11-05' });
  assert.equal(P.dates(ok, T).earliest, '2027-02-06');
});
test('latest sample date always leaves 3 months, including month ends', () => {
  for (const a of ['2027-02-28', '2027-03-01', '2027-05-31', '2028-02-29']) {
    const d = P.latestSample(a);
    assert.ok(P.addMonths(d, 3) < a && P.addDays(d, 90) < a, a); const n = P.addDays(d, 1); assert.ok(P.addMonths(n, 3) >= a || P.addDays(n, 90) >= a, a);
  }
});
test('arrival before the earliest date is not feasible', () => {
  assert.equal(P.dates(s({ rabies: false, arrival: '2027-01-19' }), T).feasible, false);
  assert.equal(P.dates(s({ rabies: false, arrival: '2027-01-20' }), T).feasible, true);
  assert.equal(P.dates(s({ arrival: '' }), T).feasible, false);
});
test('missing prices are listed, never counted as zero or guessed', () => {
  const c = P.costs(s({ from: 'LK', to: 'GB' }), T, 'GBP');
  assert.deepEqual([c.pro.known, c.pro.missing.length], [0, 1]);
  assert.ok(c.diy.missing.includes('UK customs agent')); assert.equal(c.diy.max, null);
});
test('Heathrow charge: collection once, extra pets at 55', () => {
  const r = P.costs(s({ from: 'LK', to: 'GB', pets: 3 }), T, 'GBP').rows.find(x => x.id === 'harc');
  assert.equal(Math.round(r.min), 427); assert.equal(Math.round(r.max), 507);
});
test('own quote replaces the published price, zero included', () => {
  const c = P.costs(s({}), T, 'EUR', { mover: 800, petfare: 0 });
  assert.equal(c.pro.min, 800); assert.equal(c.pro.max, 800); assert.equal(c.rows.find(x => x.id === 'petfare').max, 0);
});
test('cats need no tapeworm treatment', () => {
  const cat = s({ species: 'cat' });
  assert.ok(!P.steps(cat, T).some(x => /Tapeworm/.test(x.title))); assert.ok(!P.costs(cat, T, 'EUR').rows.some(x => x.id === 'worm'));
});
test('short-nosed dogs get cargo, not an Air Canada hold price', () => {
  const ids = P.costs(s({ from: 'GB', to: 'CA', snub: true }), T, 'CAD').rows.map(x => x.id);
  assert.ok(ids.includes('cargo') && !ids.includes('hold'));
});
test('commercial or unsupported moves show no cost and no dates', () => {
  for (const o of [{ apart: true }, { ownership: true }, { age: 'young' }, { banned: true }]) {
    assert.equal(P.costs(s(o), T, 'EUR'), null); assert.equal(P.steps(s(o), T).length, 0); assert.equal(P.verdict(s(o), T).level, 'stop');
  }
});
test('every published price and step names a known source', () => {
  for (const [k, r] of Object.entries(D.routes)) {
    for (const size of ['cabin', 'hold', 'cargo']) for (const x of P.costs(s({ from: k.slice(0, 2).toUpperCase(), to: k.slice(3).toUpperCase(), size, chip: false, passport: false }), T, 'EUR').rows) { if (x.kind === 'published') assert.ok(x.sources.length, k + x.id); for (const y of x.sources) assert.ok(D.sources[y], k + x.id + y); }
    for (const x of P.steps(s({ from: k.slice(0, 2).toUpperCase(), to: k.slice(3).toUpperCase() }), T)) assert.ok(D.sources[x.source], x.title);
  }
});

test('origins are grouped by each destination', () => {
  const r = (a, b) => P.ruleFor(a, b, 'dog');
  assert.deepEqual([r('IN', 'FR').blood, r('US', 'FR').blood, r('GB', 'FR').doc, r('CH', 'FR').doc, r('DE', 'FR').doc], [true, false, 'cert', 'passport', 'passport']);
  assert.deepEqual([r('IN', 'GB').blood, r('AU', 'GB').blood, r('RS', 'GB').blood, r('RS', 'DE').blood], [true, false, true, false]);
  assert.deepEqual([r('IN', 'CH').blood, r('GB', 'CH').blood, r('IN', 'CA').blood], [true, false, false]);
  assert.equal(r('DE', 'JP'), null);
});
test('tapeworm: Ireland, Finland, Malta and Great Britain only, not between exempt countries', () => {
  assert.equal(P.ruleFor('DE', 'IE').worm, true); assert.equal(P.ruleFor('FI', 'IE').worm, false);
  assert.equal(P.ruleFor('IE', 'GB').worm, false); assert.equal(P.ruleFor('DE', 'FR').worm, false);
});
test('unchecked destination: no rules, no dates, no published price', () => {
  const o = s({ from: 'DE', to: 'TH' });
  assert.equal(P.coverage('DE', 'TH'), 'open'); assert.equal(P.dates(o, T).known, false); assert.equal(P.steps(o, T).length, 0);
  const c = P.costs(o, T, 'EUR'); assert.ok(['transport', 'mover'].every(k => c.rows.find(x => x.id === k).kind === 'missing') && c.total.diy.key && c.total.pro.key);
});
test('Switzerland from a high-risk country: 30 days, then 3 months, no pets under 7 months', () => {
  const o = s({ from: 'LK', to: 'CH', rabies: false });
  assert.equal(P.dates(o, T).earliest, '2027-04-29');
  const st = P.steps(Object.assign({}, o, { arrival: '2027-09-01' }), T);
  assert.equal(st.find(x => /^Swiss import permit/.test(x.title)).to, '2027-08-11'); assert.equal(st[st.length - 1].to, '2027-09-11');
  assert.equal(P.verdict(Object.assign({}, o, { age: 'm6' }), T).level, 'stop');
});
test('EU from an unlisted country: 30 days, then 90 days and 3 months', () => {
  const e = P.dates(s({ from: 'IN', to: 'DE', rabies: false }), T).earliest;
  assert.equal(e, '2027-04-29'); assert.ok(e > P.addDays('2027-01-28', 90));
});
test('every pair of countries works and only names known sources', () => {
  for (const from of D.countries) for (const to of D.countries) for (const species of ['dog', 'cat']) {
    const o = s({ from, to, species, rabies: false, passport: false, arrival: '2027-09-01' }), k = P.coverage(from, to, species);
    P.verdict(o, T); const c = P.costs(o, T, 'EUR'), st = P.steps(o, T);
    assert.equal(c === null, k === 'same' || k === 'refused');
    if (c) for (const r of c.rows) { for (const x of r.sources) assert.ok(D.sources[x], from + to + r.id); if (r.kind === 'published') assert.ok(r.sources.length && r.min >= 0 && (r.max === null || r.max >= r.min), from + to + r.id); assert.equal(typeof r.label + typeof r.note, 'stringstring'); } assert.equal(st.length > 0, ['full', 'prices', 'rules', 'unsure'].includes(k), from + to);
    for (const x of st) assert.ok(D.sources[x.source]);
    if (P.dates(o, T).known) for (const x of st) if (!['Health certificate for Switzerland', 'Swiss vet and dog register'].includes(x.title)) assert.ok(x.to && x.to >= T && x.to <= '2027-09-01', from + to + x.title);
  }
});
test('every country in a rule list can be chosen', () => {
  const all = new Set(D.countries);
  for (const l of [D.usHigh, D.eu, D.passport, D.gbListed, D.euListed]) for (const c of l) if (!['GG', 'IM', 'JE'].includes(c)) assert.ok(all.has(c), c);
});

test('USA: dogs from high-risk countries need 30 plus 28 days, others and cats do not wait', () => {
  assert.equal(P.dates(s({ from: 'IN', to: 'US', rabies: false }), T).earliest, '2027-02-25');
  assert.equal(P.dates(s({ from: 'DE', to: 'US', rabies: false }), T).earliest, T);
  assert.equal(P.dates(s({ from: 'IN', to: 'US', species: 'cat', rabies: false }), T).earliest, T);
  assert.equal(P.verdict(s({ from: 'DE', to: 'US', age: 'm3' }), T).level, 'stop');
  assert.ok(!P.steps(s({ from: 'IN', to: 'US', species: 'cat' }), T).some(x => /Screwworm/.test(x.title)));
  assert.equal(P.coverage('PR', 'US'), 'open');
  assert.equal(D.usHigh.size, 111);
});

test('Australia: 21 days, then 180 days after the blood sample', () => {
  const o = s({ from: 'DE', to: 'AU', rabies: false });
  assert.equal(P.dates(o, T).earliest, P.addDays(T, 201));
  const done = { from: 'CH', to: 'AU', rabiesDate: '2026-06-01', blood: true, bloodDate: '2026-07-01' };
  assert.equal(P.dates(s(done), T).earliest, P.addDays(T, 56)); // the permit takes longest here
  assert.equal(P.facts(s(Object.assign({}, done, { arrival: '2027-07-02' })), T).bloodOk, false); // sample older than 12 months
  assert.equal(P.verdict(s({ from: 'DE', to: 'AU', age: 'm7' }), T).level, 'stop');
});
test('New Zealand: 6 months after vaccination and chip scan', () => {
  assert.equal(P.dates(s({ from: 'DE', to: 'NZ', rabies: false }), T).earliest, '2027-06-29');
  assert.equal(P.dates(s({ from: 'SG', to: 'NZ', rabies: false }), T).earliest, '2027-06-29');
  assert.equal(P.dates(s({ from: 'DE', to: 'NZ', rabiesDate: '2026-12-01' }), T).earliest, '2027-06-29');
  assert.equal(P.monthsBefore('2027-08-31', 6), '2027-02-28');
});
test('Australia and New Zealand: groups, refused origins and unread guides', () => {
  assert.deepEqual([P.coverage('LK', 'AU'), P.coverage('IN', 'NZ'), P.coverage('NZ', 'AU'), P.coverage('AU', 'NZ')], ['refused', 'refused', 'rules', 'rules']);
  assert.deepEqual([P.coverage('JP', 'AU', 'dog'), P.coverage('JP', 'AU', 'cat')], ['rules', 'rules']);
  assert.equal(P.verdict(s({ from: 'LK', to: 'AU' }), T).title, 'Not directly from this country'); assert.equal(P.costs(s({ from: 'LK', to: 'AU' }), T, 'AUD'), null);
  for (const g of [D.auGroup, D.nzGroup]) { const all = [1, 2, 3].flatMap(n => [...g[n]]); assert.equal(new Set(all).size, all.length); for (const c of all) assert.ok(D.countries.includes(c) || ['PN', 'CC', 'CX', 'NF'].includes(c), c); }
});
test('Sri Lanka: main steps, no dates while official pages disagree', () => {
  const o = s({ from: 'DE', to: 'LK' });
  assert.equal(P.coverage('DE', 'LK'), 'unsure'); assert.equal(P.dates(o, T).known, false); assert.ok(P.steps(o, T).every(x => !x.from && !x.to));
});
test('Switzerland and Canada prices', () => {
  const row = (o, cur, id) => P.costs(s(o), T, cur).rows.find(x => x.id === id);
  let r = row({ from: 'CH', to: 'GB' }, 'GBP', 'mover'); assert.deepEqual([r.min, r.max].map(Math.round), [350, 1500]);
  r = row({ from: 'CH', to: 'FR', driving: false, canDrive: false }, 'CHF', 'hold'); assert.deepEqual([r.min, r.max].map(Math.round), [115, 230]);
  assert.equal(row({ from: 'CH', to: 'CA' }, 'CAD', 'mover').kind, 'missing');
  r = row({ from: 'CA', to: 'DE', pets: 2 }, 'CAD', 'mover'); assert.deepEqual([r.min, r.max].map(Math.round), [8000, 17000]);
  r = row({ from: 'DE', to: 'CA', pets: 2 }, 'CAD', 'inspection'); assert.equal(+r.min.toFixed(2), 43.11);
  assert.equal(row({ from: 'DE', to: 'CA', snub: true }, 'CAD', 'hold'), undefined);
  assert.equal(row({ from: 'CA', to: 'AU' }, 'AUD', 'quarantineDiy').part, 'diy'); assert.equal(row({ from: 'DE', to: 'AU' }, 'AUD', 'quarantine').part, 'both');
});

test('USA: the screwworm step follows the official list', () => {
  const has = from => P.steps(s({ from, to: 'US' }), T).some(x => /^Screwworm/.test(x.title));
  assert.deepEqual(['CR', 'SG', 'MX', 'DE', 'JP'].map(has), [true, true, true, false, false]);
  for (const c of D.screwworm) assert.ok(D.countries.includes(c), c);
  assert.equal(D.screwworm.size, 90);
  const mx = P.steps(s({ from: 'MX', to: 'US' }), T).find(x => /^Screwworm/.test(x.title)); assert.match(mx.text, /SENASICA/); assert.equal(mx.source, 'usWormMx');
  assert.ok(!P.steps(s({ from: 'MX', to: 'US', species: 'cat' }), T).some(x => /^Screwworm/.test(x.title)));
});
test('Australia: approved countries without an agreed certificate get a question, no dates', () => {
  assert.equal(D.auNoCert.size, 20);
  for (const from of D.auNoCert) { assert.ok(D.auGroup[2].has(from) || D.auGroup[3].has(from), from); const o = s({ from, to: 'AU' }); assert.equal(P.dates(o, T).known, false, from); assert.equal(P.steps(o, T).length, 1, from); }
  assert.equal(P.verdict(s({ from: 'IS', to: 'AU' }), T).title, 'Ask Australia before you do anything');
  assert.equal(P.dates(s({ from: 'IS', to: 'NZ' }), T).known, true); assert.equal(P.dates(s({ from: 'JP', to: 'AU' }), T).known, true);
});
test('Australian official charges, and an extra pet with the Swiss road mover', () => {
  const row = (o, cur, id) => P.costs(s(o), T, cur).rows.find(x => x.id === id);
  assert.equal(Math.round(row({ from: 'DE', to: 'AU', pets: 2 }, 'AUD', 'permitAu').min), 925);
  assert.equal(Math.round(row({ from: 'JP', to: 'AU' }, 'AUD', 'quarantine').min), 1972);
  const r = row({ from: 'CH', to: 'GB', pets: 2 }, 'GBP', 'mover'); assert.deepEqual([r.min, r.max].map(Math.round), [400, 1650]);
});

test('totals include the shared costs, the car and the fuel; a missing key price shows no total', () => {
  const o = s({ from: 'DE', to: 'GB', driving: true, canDrive: true, km: 800 }), c = P.costs(o, T, 'EUR');
  assert.ok(Math.abs(c.total.diy.min - c.both.min - c.diy.min) < 1e-9); assert.ok(Math.abs(c.total.pro.min - c.both.min - c.pro.min) < 1e-9);
  const sum = c.rows.filter(r => r.part !== 'pro' && r.min).reduce((t, r) => t + r.min, 0); assert.ok(Math.abs(sum - c.total.diy.min) < 1e-9);
  const back = P.costs(Object.assign({}, o, { driving: false }), T, 'EUR'), f = (x, id) => x.rows.find(r => r.id === id).min;
  assert.equal(Math.round(f(back, 'fuel') / f(c, 'fuel')), 2); assert.equal(Math.round(f(back, 'car') / f(c, 'car')), 2);
  assert.ok(P.costs(s({ from: 'LK', to: 'GB' }), T, 'EUR').total.pro.key); assert.equal(c.total.pro.key, null);
});
test('inside the European mainland you simply drive', () => {
  const o = s({ from: 'DE', to: 'FR', driving: true, canDrive: true }), ids = P.costs(o, T, 'EUR').rows.map(r => r.id);
  assert.equal(P.verdict(o, T).level, 'yes'); assert.ok(ids.includes('fuel') && !ids.includes('petfare') && !ids.includes('crate'));
  assert.ok(!P.costs(Object.assign({}, o, { canDrive: false }), T, 'EUR').rows.some(r => r.id === 'fuel'));
});

test('the EU certificate is never signed before the blood sample is 90 days old', () => {
  const o = s({ from: 'LK', to: 'DE', rabiesDate: '2026-10-01', blood: true, bloodDate: '2026-11-05' }), cert = a => P.steps(Object.assign({}, o, { arrival: a }), T).find(x => /^EU animal/.test(x.title));
  assert.equal(P.dates(o, T).earliest, '2027-02-06'); assert.deepEqual([cert('2027-02-06').from, cert('2027-02-06').to], ['2027-02-05', '2027-02-05']);
  assert.deepEqual([cert('2027-02-10').from, cert('2027-02-10').to], ['2027-02-05', '2027-02-09']); assert.equal(cert('2027-06-20').from, '2027-06-10');
  for (const from of ['LK', 'IN']) for (const to of ['DE', 'IE', 'GB']) for (const arrival of ['2027-05-31', '2027-07-01', '2028-02-29']) {
    const st = P.steps(s({ from, to, rabies: false, passport: false, arrival }), T), c = st.find(x => /health certificate$/.test(x.title)), b = st.find(x => x.title === 'Rabies blood test');
    assert.ok(P.addDays(b.to, 90) <= c.from && c.from <= c.to && c.to < arrival, from + to + arrival);
  }
});
test('a pet that lived in another country gets no dates, on any route', () => {
  for (const [from, to] of [['DE', 'GB'], ['US', 'DE'], ['LK', 'CH'], ['GB', 'US'], ['GB', 'AU'], ['SG', 'NZ'], ['NZ', 'AU'], ['GB', 'CA'], ['DE', 'LK']]) {
    const o = s({ from, to, lived: true }); assert.equal(P.dates(o, T).known, false, from + to); assert.ok(P.steps(o, T).every(x => x.done || !x.to), from + to);
  }
  assert.equal(P.answers({ from: 'DE', to: 'GB', species: 'dog', thirdCountry: true }).lived, true);
});
test('a date that does not exist is no date', () => { assert.equal(P.parse('2027-02-30'), null); assert.ok(P.parse('2028-02-29')); });

test('totals say which required costs have no price, and which only may apply', () => {
  const c = P.costs(s({ chip: false, rabies: false, passport: false }), T, 'EUR').total;
  assert.deepEqual([c.diy.need, c.diy.may, c.pro.need, c.pro.may], [['The vaccine and the chip themselves'], ['Tolls and overnight stays'], ['The vaccine and the chip themselves'], []]);
  const all = P.costs(s({ chip: false, rabies: false, passport: false }), T, 'EUR', { materials: 60 }).total; // a typed price closes the gap and counts in both
  assert.deepEqual([all.pro.need.length, all.pro.own, all.diy.own, Math.round(all.pro.min - c.pro.min)], [0, 1, 1, 60]);
  for (const from of D.countries) for (const to of D.countries) { const x = P.costs(s({ from, to, chip: false, rabies: false }), T, 'EUR'); if (x) for (const k of ['diy', 'pro']) assert.deepEqual(x.total[k].need.concat(x.total[k].may).sort(), x.total[k].missing.slice().sort(), from + to); }
});
test('from Germany the vaccine and the chip are named on every route, not only to Great Britain', () => {
  const name = o => (P.costs(s(Object.assign({ from: 'DE', to: 'CH' }, o)), T, 'EUR').rows.find(r => r.id === 'materials') || {}).label;
  assert.equal(name({ chip: false, rabies: false }), 'The vaccine and the chip themselves'); assert.equal(name({ rabies: false }), 'The vaccine itself'); assert.equal(name({}), undefined);
  assert.equal(name({ to: 'US', chip: false, rabies: false }), 'The chip itself'); // the CDC asks for no vaccination from Germany
});
test('complex moves: rules combine as the authorities state them', () => {
  const st = o => P.steps(s(Object.assign({ rabies: false, passport: false, arrival: '2027-12-01' }, o)), T).map(x => x.title), has = (o, t) => st(o).some(x => x.startsWith(t));
  // High-risk origin to a country that also asks for tapeworm treatment: all four together, for dogs only.
  for (const t of ['Microchip', 'Rabies blood test', 'EU animal health certificate', 'Tapeworm']) assert.ok(has({ from: 'LK', to: 'IE' }, t), t);
  assert.ok(!has({ from: 'LK', to: 'IE', species: 'cat' }, 'Tapeworm'));
  // Origin-specific certificates for Great Britain.
  assert.ok(has({ from: 'AU', to: 'GB', species: 'cat' }, 'Hendra') && !has({ from: 'AU', to: 'GB' }, 'Hendra')); assert.ok(has({ from: 'MY', to: 'GB' }, 'Nipah') && has({ from: 'MY', to: 'GB', species: 'cat' }, 'Nipah'));
  // The same origin can need a blood test for one destination and not for the next.
  assert.deepEqual([['MY', 'GB'], ['MY', 'DE'], ['BY', 'GB'], ['BY', 'DE'], ['LK', 'US'], ['LK', 'CA']].map(([a, b]) => P.ruleFor(a, b, 'dog').blood), [false, false, false, true, true, false]);
  // Too young for the wait, travelling apart, short-nosed in the hold.
  assert.equal(P.costs(s({ from: 'GB', to: 'NZ', age: 'm7' }), T, 'EUR'), null); assert.ok(P.blockers(s({ from: 'LK', to: 'DE', apart: true })).length && !P.blockers(s({ from: 'GB', to: 'US', apart: true })).length);
  assert.ok(P.costs(s({ from: 'US', to: 'DE', snub: true }), T, 'EUR').total.diy.key);
});
