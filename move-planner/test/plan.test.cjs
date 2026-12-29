const test = require('node:test'), assert = require('node:assert');
const P = require('../plan.js'), D = require('../data.js');
const T = '2026-12-29';
const base = { route: 'de-gb', species: 'dog', pets: 1, age: 'adult', chip: true, rabies: true, rabiesDate: '2026-05-04', passport: true, driving: true, canDrive: true, arrival: '2027-03-01', size: 'hold' };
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
  assert.equal(P.dates(s({ route: 'lk-gb', rabies: false }), T).earliest, '2027-04-28');
});
test('Sri Lanka: a blood sample taken too early must be repeated', () => {
  const early = s({ route: 'lk-gb', rabiesDate: '2026-11-01', blood: true, bloodDate: '2026-11-20' });
  assert.equal(P.facts(early, T).bloodOk, false);
  const ok = s({ route: 'lk-gb', rabiesDate: '2026-10-01', blood: true, bloodDate: '2026-11-05' });
  assert.equal(P.dates(ok, T).earliest, '2027-02-05');
});
test('latest sample date always leaves 3 months, including month ends', () => {
  for (const a of ['2027-02-28', '2027-03-01', '2027-05-31', '2028-02-29']) {
    const d = P.latestSample(a);
    assert.ok(P.addMonths(d, 3) <= a, a); assert.ok(P.addMonths(P.addDays(d, 1), 3) > a, a);
  }
});
test('arrival before the earliest date is not feasible', () => {
  assert.equal(P.dates(s({ rabies: false, arrival: '2027-01-19' }), T).feasible, false);
  assert.equal(P.dates(s({ rabies: false, arrival: '2027-01-20' }), T).feasible, true);
  assert.equal(P.dates(s({ arrival: '' }), T).feasible, false);
});
test('missing prices are listed, never counted as zero or guessed', () => {
  const c = P.costs(s({ route: 'lk-gb' }), T, 'GBP');
  assert.deepEqual([c.pro.known, c.pro.missing.length], [0, 1]);
  assert.ok(c.diy.missing.includes('UK customs agent')); assert.equal(c.diy.max, null);
});
test('Heathrow charge: collection once, extra pets at 55', () => {
  const r = P.costs(s({ route: 'lk-gb', pets: 3 }), T, 'GBP').rows.find(x => x.id === 'harc');
  assert.equal(Math.round(r.min), 427); assert.equal(Math.round(r.max), 507);
});
test('own quote replaces the published price, zero included', () => {
  const c = P.costs(s({}), T, 'EUR', { mover: 800, petfare: 0 });
  assert.equal(c.pro.min, 800); assert.equal(c.pro.max, 800); assert.equal(c.diy.min, 0);
});
test('cats need no tapeworm treatment', () => {
  const cat = s({ species: 'cat' });
  assert.ok(!P.steps(cat, T).some(x => /Tapeworm/.test(x.title))); assert.ok(!P.costs(cat, T, 'EUR').rows.some(x => x.id === 'worm'));
});
test('short-nosed dogs get cargo, not an Air Canada hold price', () => {
  const ids = P.costs(s({ route: 'gb-ca', snub: true }), T, 'CAD').rows.map(x => x.id);
  assert.ok(ids.includes('cargo') && !ids.includes('hold'));
});
test('commercial or unsupported moves show no cost and no dates', () => {
  for (const o of [{ apart: true }, { ownership: true }, { age: 'young' }, { banned: true }]) {
    assert.equal(P.costs(s(o), T, 'EUR'), null); assert.equal(P.steps(s(o), T).length, 0); assert.equal(P.verdict(s(o), T).level, 'stop');
  }
});
test('every published price and step names a known source', () => {
  for (const [k, r] of Object.entries(D.routes)) {
    for (const i of r.items) { if (i.price) assert.ok(D.sources[i.source], k + i.id); if (i.source2) assert.ok(D.sources[i.source2]); }
    for (const x of P.steps(s({ route: k }), T)) assert.ok(D.sources[x.source], x.title);
  }
});
