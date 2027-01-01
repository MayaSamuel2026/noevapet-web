const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const S = require('../store.js'), P = require('../plan.js'), D = require('../data.js');
const T = '2026-12-29';
const v = o => Object.assign({ from: 'LK', to: 'GB', species: 'dog', pets: '1', age: 'adult', chip: 'yes', rabies: 'no', rabiesDate: '', passport: 'no', drive: 'no', size: 'hold', blood: 'no', bloodDate: '', arrival: '2027-07-01', cur: 'GBP' }, o);
const pet = o => S.cleanPet(Object.assign({ id: 'pet1', name: 'Bailey', species: 'dog', chip: 'yes', rabiesDate: '2026-10-01', dob: '2022-05-01' }, o));
const jour = (o, x) => S.cleanJourney(Object.assign({ id: 'jour1', v: v(o), pets: ['pet1'], made: T }, x));

test('a saved pet fills the plan; lapsed or too early vaccinations do not count', () => {
  assert.equal(S.formOf(pet(), T, '2027-07-01').rabies, 'yes');
  assert.equal(S.formOf(pet({ rabiesUntil: '2026-12-28' }), T, '').rabies, 'no');
  assert.equal(S.formOf(pet({ chip: 'after' }), T, '').rabies, 'no');
  assert.equal(S.formOf(pet({ chipDate: '2026-10-02' }), T, '').rabies, 'no');
  assert.equal(S.formOf(pet({ blood: 'yes' }), T, '').blood, 'no');
});
test('age on arrival from the date of birth', () => {
  for (const [on, a] of [['2026-03-31', 'young'], ['2026-04-01', 'm3'], ['2026-07-01', 'm6'], ['2026-08-01', 'm7'], ['2026-09-01', 'adult']]) assert.equal(S.ageOn('2026-01-01', on), a);
  assert.equal(S.ageOn('', '2026-01-01'), null);
});
test('journey: progress, next step and overdue steps', () => {
  const j = jour(), a = S.view(j, [pet()], T);
  assert.equal(a.done, 1); assert.equal(a.next.title, 'Rabies blood test'); assert.equal(a.late.length, 0);
  const b = S.view(j, [pet()], '2027-04-15');
  assert.ok(b.late.some(s => s.title === 'Rabies blood test') || b.blocks[0].steps.length === 0);
  j.done['pet1|Export permit and cargo booking'] = true;
  assert.equal(S.view(j, [pet()], T).done, 2);
  j.done['pet1|Rabies blood test'] = true; // decided by the record, not by a tick
  assert.equal(S.view(j, [pet()], T).done, 2);
});
test('notice periods count from the day the journey was made', () => {
  const j = jour({ from: 'SG', to: 'AU', arrival: '2027-08-01' });
  assert.ok(S.view(j, [pet()], '2027-05-01').blocks[0].steps.length > 5);
  assert.equal(P.dates(P.answers(j.v), '2027-05-01').feasible, false);
});
test('several pets each get their own steps; own steps count too', () => {
  const j = jour({}, { pets: ['pet1', 'cat1'], own: [{ id: 'own1', t: 'Book hotel', d: '2027-06-01', done: true }] }), w = S.view(j, [pet(), pet({ id: 'cat1', species: 'cat', name: 'Luna' })], T);
  assert.equal(w.blocks.length, 2);
  assert.ok(w.all.some(s => s.title === 'Bailey: Tapeworm treatment') && !w.all.some(s => s.title === 'Luna: Tapeworm treatment'));
  assert.ok(w.all.some(s => s.title === 'Book hotel' && s.done));
});
test('step titles are unique within a plan, because ticks are stored by title', () => {
  for (const to of ['GB', 'DE', 'FI', 'CH', 'CA', 'US', 'AU', 'NZ', 'LK']) for (const from of D.countries) for (const species of ['dog', 'cat']) {
    const t = P.steps(P.answers(v({ from, to, species, arrival: '2028-06-01', rabies: 'no' })), T).map(s => s.title);
    assert.equal(new Set(t).size, t.length, from + to);
  }
});
test('a backup file cannot bring in markup, unknown fields or broken values', () => {
  const d = S.clean({ pets: [{ id: '"><img>', name: 5, species: 'cow', evil: 1, dob: '2026-99-99' }, null, 'x'], journeys: [{ v: { from: 'XX', to: 'GB' } }, { v: v({ cur: '<b>', arrival: 'x' }), pets: ['nope'] }] });
  assert.equal(d.pets.length, 1); assert.match(d.pets[0].id, /^[a-z0-9]+$/); assert.equal(d.pets[0].species, 'dog'); assert.equal(d.pets[0].dob, ''); assert.ok(!('evil' in d.pets[0]));
  assert.equal(d.journeys.length, 1); assert.deepEqual(d.journeys[0].pets, []); assert.equal(d.journeys[0].v.cur, 'EUR'); assert.equal(d.journeys[0].v.arrival, '');
  assert.deepEqual(S.clean(JSON.parse(JSON.stringify(d))), d);
});
test('calendar file: open dated steps only, escaped and folded', () => {
  const j = jour({}, { own: [{ id: 'own1', t: 'Ring vet; ask, twice ' + 'é'.repeat(60), d: '2027-06-01', done: false }] }), f = S.ics(j, S.view(j, [pet()], T), T);
  assert.ok(f.includes('Ring vet\\; ask\\, twice')); assert.ok(!f.includes('Microchip')); assert.ok(f.includes('DTSTART;VALUE=DATE:20270601'));
  for (const l of f.split('\r\n')) assert.ok(Buffer.byteLength(l) <= 75);
  assert.equal(S.ics(jour({ to: 'BR' }), S.view(jour({ to: 'BR' }), [], T), T), null);
});
test('guide pages match the rules and prices in the planner', () => {
  const { out, guides } = require('../build.cjs');
  for (const f in out) assert.equal(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), out[f], f + ': run node build.cjs');
  for (const g of guides) assert.ok(!/undefined|null|NaN/.test(out[g.file + '.html']), g.file);
});
test('offers are kept with the journey; journeys saved before offers existed still load', () => {
  const old = { v: 1, pets: [], journeys: [{ id: 'old1', v: v(), q: { mover: '900' }, pets: [], done: { '|Pet passport': true }, own: [], made: T }] }, o = S.clean(old).journeys[0];
  assert.deepEqual([o.offers, o.q, o.done, o.made], [[], { mover: '900' }, { '|Pet passport': true }, T]);
  const a = { name: 'Mover A', price: '1200,50', scope: 'Door to door', all: true }, j = jour({}, { offers: [a, { name: '', price: '' }, { name: '<b>', price: 5, scope: 'evil', all: 'x', more: 1 }, a] });
  assert.deepEqual(j.offers, [a, { name: '<b>', price: '', scope: '', all: false }]); assert.deepEqual(S.cleanJourney(JSON.parse(JSON.stringify(j))), j);
});
test('every source shows its status in the same words', () => {
  const V = require('../view.js'), t = Object.keys(D.sources).map(V.status);
  for (const x of t) assert.match(x, /^(read \d+ \w+ \d{4}|page updated \d+ \w+ \d{4}|read as a copy without a date)$/);
  const c = P.costs(P.answers(v({ from: 'DE' })), T, 'EUR'); for (const r of c.rows) for (const k of r.sources) assert.ok(V.lines(c, 'EUR').includes(V.cite(k)), r.id);
});
test('the disclaimer stands on every guide, the plan, My journeys, the legal notice and in the calendar file', () => {
  const { out, guides } = require('../build.cjs'), has = (f, k) => assert.equal(out[f].split('data-rely="' + k + '"').length, 2, f);
  for (const g of guides) has(g.file + '.html', 'guide');
  has('plan.html', 'plan'); has('my-journeys.html', 'journey'); assert.match(out['legal.html'], /id="rely"/);
  for (const f in out) if (f.endsWith('.html')) assert.match(out[f], /<footer>[\s\S]*not official, veterinary or legal advice/, f);
  const j = jour({}, {}); assert.match(S.ics(j, S.view(j, [pet()], T), T).replace(/\r\n /g, ''), /not official advice/);
});

test('paid links are marked, offer an unpaid link and cannot be released without the real link', () => {
  const { out } = require('../build.cjs');
  for (const [f, k] of [['pet-travel-crate.html', 'zooplus'], ['plan.html', 'sirelo']]) {
    const box = out[f].match(/<aside class="paid"[\s\S]*?<\/aside>/g); assert.equal(box.length, 1); assert.ok(box[0].includes('data-paid="' + k + '"'));
    assert.match(box[0], /Advertisement, paid link/); assert.match(box[0], /without tracking<\/a>/); assert.match(box[0], /privacy\.html#paid-links/);
    assert.ok(/ data-pending/.test(box[0]) || /rel="sponsored noopener" href="https:/.test(box[0]));
  }
  for (const f of ['legal.html', 'privacy.html']) assert.match(out[f], /id="paid-links"/);
});
