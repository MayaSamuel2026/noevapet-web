{
  const D = window.MOVE_DATA, P = window.MovePlan, $ = id => document.getElementById(id);
  const S = window.PetStore, { esc, day, nameOf } = S, today = S.today();
  const V = window.MoveView, { money, range, link } = V, showCountries = window.countryFields(['from', 'to'], ['DE', 'GB']);
  const fields = [...document.querySelectorAll('#form input:not([role]),#form select:not(#saved)'), $('cur')];
  const val = e => e.type === 'checkbox' ? e.checked : e.value;
  let quotes = {}, lastPair = 'DE-GB'; // own quotes, kept per pair: { 'DE-GB': { id: text } }
  let step = 1, seen = new Set(), petId = '', journeyId = ''; // steps answered, saved pet in use, journey being changed
  const form = () => Object.fromEntries(fields.map(e => [e.id, val(e)]));
  const read = () => P.answers(form());
  const number = t => { const n = String(t).trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(n) ? +n : undefined; };
  const own = r => Object.fromEntries(Object.entries(quotes[r] || {}).map(([k, v]) => [k, number(v)]));

  const quoteField = (i, cur) => x => '<input inputmode="decimal" id="q-' + x.id + '" data-q="' + x.id + '" placeholder="Your quote" aria-label="Your own quote for ' + esc(x.label) + ', in ' + cur + '" value="' + esc((quotes[i.pair] || {})[x.id] || '') + '">';

  function brief(i, f) {
    const L = ['Pet move quote request', '', 'Route: ' + nameOf(i.from) + ' to ' + nameOf(i.to), 'Pickup town: ' + $('pickup').value, 'Delivery town: ' + $('delivery').value, 'Planned arrival: ' + (i.arrival ? day(i.arrival) : 'open'),
      'Pets: ' + i.pets + ' ' + i.species + (i.pets > 1 ? 's' : '') + ', ' + $('age').selectedOptions[0].textContent.toLowerCase() + ' on arrival' + (i.snub ? ', short-nosed breed' : ''), 'Breed: ' + $('breed').value, 'Weight (kg): ' + $('weight').value, 'Crate (cm): ' + $('crate').value, 'Transit: ' + $('transit').value, 'Preferred transport: ' + ($('preference').value || 'open'), 'Travel dates: ' + $('flexibility').value.toLowerCase(),
      'Microchip: ' + (i.chip ? 'yes' : 'not yet'), 'Rabies vaccination: ' + (f.rabiesOk ? 'valid, first given ' + day(i.rabiesDate) : 'still needed')];
    if (f.rule && f.rule.blood) L.push('Rabies blood test: ' + (f.bloodOk ? 'passed, sample taken ' + day(i.bloodDate) : 'still needed'));
    L.push('', 'Please give one written price and say whether it includes:', '- pickup and delivery', '- crate', '- ' + (D.road(i.from, i.to) ? 'crossing ticket' : 'flight, ferry or road transport, with handling'), '- export and import papers', '- customs clearance' + (i.route === 'lk-gb' ? ' and Heathrow Animal Reception Centre fees' : ''), '- taxes', 'Please also list what is not included, your cancellation terms, and your licence and insurance.');
    $('brief').value = L.join('\n');
  }

  // Says which answers are still ours, so that nobody takes the example for their own plan.
  function assumed(i, show) {
    const pick = k => $(k).selectedOptions[0].textContent.toLowerCase(), out = [];
    if (!$('petConfirmed').checked) out.push(i.pets + ' ' + i.species + (i.pets > 1 ? 's' : '') + ', ' + pick('age') + ', ' + (i.chip ? 'microchipped' : 'no microchip') + (i.rabies && i.chip && i.rabiesDate ? ', first rabies vaccination on ' + day(i.rabiesDate) : ', no valid rabies vaccination') + (show.pass ? i.passport ? ', with a pet passport' : ', no pet passport' : '') + (show.bloodq ? i.blood ? ', blood test passed' : ', no blood test yet' : ''));
    if (!$('tripConfirmed').checked) out.push((i.arrival ? 'arrival on ' + day(i.arrival) : 'no arrival date') + (show.road ? ', ' + (i.canDrive ? 'by car, ' + ($('km').value ? '' : 'an example distance of ') + i.km.toLocaleString('en-GB') + ' km' + (i.driving ? ' one way' : ' each way') : 'without a car') : ''));
    $('assumed').hidden = !out.length;
    $('assumed').innerHTML = out.length ? 'Not confirmed yet: ' + esc(out.join('; ')) + '. <button type="button" class="plain" id="mine">Enter your own</button>' : '';
  }

  function draw(keepInputs) {
    const i = read(), f = P.facts(i, today), cur = $('cur').value, stop = P.blockers(i), v = P.verdict(i, today), d = P.dates(i, today);
    const rule = f.rule, needsTest = !!rule && rule.blood;
    const show = { vacc: i.chip && i.rabies, bloodq: needsTest, blood: needsTest && i.blood, pass: !!rule && rule.doc === 'passport', 'to-gb': !rule || ['gb', 'eu', 'ch'].includes(rule.set), road: D.road(i.from, i.to) || D.land(i.from, i.to), km: (D.road(i.from, i.to) || D.land(i.from, i.to)) && i.canDrive, size: !((D.road(i.from, i.to) || D.land(i.from, i.to)) && i.canDrive), dog: i.species === 'dog' };
    document.querySelectorAll('[data-if]').forEach(e => { const k = e.dataset.if; e.hidden = !(k in show ? show[k] : k === i.route); });
    const south = !!rule && ['au', 'nz'].includes(rule.set), same = f.cover === 'same', au = D.authorities[i.to];
    $('cover').textContent = { full: 'Rules, dates and prices checked', prices: 'Entry rules and prices checked', rules: 'Entry rules checked', unsure: 'Main steps checked, conditions to confirm', refused: 'Entry rules checked', open: 'Not checked yet', same: '' }[f.cover]; $('cover').className = 'cover ' + f.cover;
    const confirmed = $('petConfirmed').checked && $('tripConfirmed').checked, transit = !!$('transit').value.trim();
    const preparing = d.known && (!d.feasible || (!!rule && rule.rabies && !f.rabiesOk) || (needsTest && !f.bloodOk) || (show.pass && !i.passport));
    const status = !confirmed ? ['example', 'Not your own plan yet', 'Until you confirm your pet and your trip, anything you have not entered counts as not done.']
      : stop.length || same || f.cover === 'refused' ? ['restricted', 'Possible restriction', 'Check with the authority before you arrange anything.']
      : !d.known || transit || i.pets > 1 || !d.arrival ? ['confirm', 'Something to confirm', 'Read the notes below and ask the authority about the open points.']
      : preparing ? ['prepare', 'Preparation needed', 'Finish the open steps and check their dates before you book.']
      : ['review', 'Your plan is ready to check', 'It is a working plan, not an official clearance. Confirm it with the authority, your vet and the carrier.'];
    $('readiness').className = 'readiness ' + status[0]; $('readiness').innerHTML = '<strong>' + status[1] + '</strong><p>' + status[2] + '</p>';
    $('vt').textContent = v.title; $('vx').textContent = v.text;
    $('save').disabled = $('save-offers').disabled = $('copy').disabled = $('download-brief').disabled = !confirmed; $('quote-jump').hidden = !confirmed; $('unlock').hidden = $('unlock2').hidden = confirmed;
    const warn = same ? [] : stop.slice(), eu = !!rule && rule.set === 'eu';
    if (i.lived && !same && !stop.length) warn.push(eu ? ['Your pet has lived in another country. If that country is not on the EU’s list, your pet needs the rabies blood test even when you travel from a listed one. So we show no dates' + (rule.blood ? '.' : ', and the cost does not include that test.'), 'euReg'] : rule && rule.set === 'us' && i.species === 'dog' ? ['The USA looks at every country your dog was in during the past 6 months. One with a high rabies risk brings stricter rules, so we show no dates.', 'usLow'] : 'Your pet has lived in another country. The authority may apply that country’s rules or ask for a minimum stay, so we show no dates. Ask it in writing before you book.');
    if (transit && !same && !stop.length) warn.push(eu ? ['Transit: the rules do not change if your pet stays in the vehicle or inside the international zone of the airport or port, and you sign a declaration that it had no contact with other animals. This matters for countries that are not on the EU’s list. We do not check the countries on the way themselves. Each can ask for its own papers, so ask the carrier and the authority there.', 'euReg'] : 'Transit: we do not check the countries on the way. Each can ask for its own papers, even for a change of plane. Ask the carrier and the authority there.');
    if (i.pets > 1 && !stop.length && !same) warn.push('Several pets: these dates hold only if all of them have the same chip, vaccination and test dates. Otherwise the pet that is ready last decides. Save each one under My pets, and My journeys then gives every pet its own steps.');
    if (!stop.length && !same && rule) {
      if (rule.set === 'us' && i.species === 'dog' && !rule.blood) warn.push('This applies only if your dog has not been in a country with a high rabies risk in the past 6 months. Stricter rules apply otherwise.');
      if (rule.rabies && i.rabies && !i.chip) warn.push('A rabies vaccination given before the chip may not count, so this plan includes a new one.');
      if (rule.rabies && i.rabies && i.chip && !f.rabiesOk) warn.push('Add a past date for the first rabies vaccination. Until then this plan assumes a new one.');
      if (needsTest && i.blood && !f.bloodOk) warn.push((south ? 'The blood sample must be at least 3 weeks after the vaccination and no more than 12 months before the flight.' : 'The blood sample must be at least 30 days after the first vaccination.') + ' Check both dates. Until then this plan assumes a new test.');
      const fl = D.flight(i.from, i.to);
      if (i.route === 'gb-ca' || (fl && /Air Canada/.test(fl.airline))) {
        const md = (i.arrival || '').slice(5), winter = md >= '11-01' || (md && md <= '03-31');
        if (i.size === 'hold' && !i.snub && (md >= '12-18' || (md && md <= '01-04'))) warn.push('Air Canada takes no pets in the hold from 18 December to 4 January. Choose another date.');
        else if (i.size === 'hold' && !i.snub && winter) warn.push('From November to March Air Canada does not take pets under 4.5 kg in the hold, and some of its aircraft take none.');
        if (i.size === 'hold' && !i.snub && ['GR', 'IT'].some(c => c === i.from || c === i.to) && md >= '07-01' && md <= '08-31') warn.push('Air Canada takes no pets in the hold to or from ' + nameOf(i.from === 'CA' ? i.to : i.from) + ' in July and August.');
      }
      if (south && rule.group === 1) warn.push('This applies only to pets that have lived there long enough. Other rules apply if yours arrived recently from another country.');
      if (south && rule.group === 3) warn.push('With all waiting times your pet will be about 9 months old or more on arrival.');
      if (south && i.from === 'US') warn.push('Hawaii belongs to another group with its own rules. This plan is for the rest of the USA.');
      if (rule.set === 'au' && i.species === 'cat') warn.push('Australia does not admit Savannah, Safari, Chausie and Bengal cats.');
      if (rule.set === 'nz' && rule.group > 1) warn.push(i.arrival && i.arrival < '2027-04-01' ? ['Until 31 March 2027 New Zealand accepts pets prepared under its older rules of 2021 or the new ones of 2026. This plan counts by the new ones. If your pet was prepared under the older rules, an earlier arrival may be possible, so ask the authority.', 'nzChange'] : ['Every pet that arrives from 1 April 2027 must meet New Zealand’s new rules, including the early identity check. This plan follows them.', 'nzChange']);
      if (rule.set === 'ch' && D.flight(i.from, i.to) && (i.species === 'cat' || i.snub)) warn.push('SWISS takes short-nosed ' + i.species + 's only in the cabin.');
      if (rule.set === 'ca' && i.age !== 'adult') warn.push('Dogs under 8 months that travel without their owner need an extra vet certificate for Canada.');
      if (i.snub && i.route !== 'gb-ca') warn.push('Many carriers limit short-nosed breeds, and flying is riskier for them. Ask your vet and the carrier first.');
    }
    $('vb').innerHTML = warn.map(t => '<p>' + (Array.isArray(t) ? esc(t[0]) + ' ' + V.cite(t[1]) + '.' : esc(t)) + '</p>').join('') + (f.cover !== 'open' && f.cover !== 'refused' ? '' : au ? '<p>Start with the official page: <a href="' + esc(au[1]) + '">' + esc(au[0]) + '</a>. ' + esc(au[2]) + '</p>' : '<p>We have no confirmed official page for this country yet. Ask its embassy or its animal health authority for the import rules in writing.</p>');
    ['rabiesDate', 'bloodDate', 'arrival'].forEach(k => { $(k + '-w').textContent = $(k).value ? 'That is ' + day($(k).value) : ''; });
    assumed(i, show);
    const off = same || !!stop.length;
    $('sum').hidden = off; $('plan').hidden = off; $('savebox').hidden = off; $('when').hidden = off || !rule; $('datesec').hidden = !rule || (!d.known && !P.steps(i, today).length);
    $('related').innerHTML = window.relatedGuides(i.from, i.to, i.species).map(g => '<a class="gc" href="' + g[0] + '.html"><h3>' + esc(g[1]) + '</h3><p>' + esc(g[2]) + '</p></a>').join('');
    if (off) return;
    const use = d.known ? '<button type="button" class="plain use" data-d="' + d.earliest + '">Show the steps for this date</button>' : '', w = $('when'); w.className = 'when' + (d.feasible || d.arrival === null ? '' : ' bad');
    if (!d.known) { w.className = 'when'; w.innerHTML = '<span>Earliest arrival</span><b>Ask the authority</b><p>' + (i.lived ? 'It depends on where your pet has lived.' : rule.noCert ? 'Australia names no agreed health certificate for this country.' : 'The official pages do not agree, so we calculate no date.') + '</p>'; }
    else w.innerHTML = '<span>' + (confirmed || f.rabiesOk ? 'Earliest arrival by the rules' : 'Earliest arrival if you start from zero today') + '</span><b>' + day(d.earliest) + '</b><p>' + (d.arrival === null ? 'Vet and booking times come on top. ' + use : d.feasible ? 'Your planned date, ' + day(d.arrival) + ', works on paper. Vet and booking times come on top.' : 'Your planned date, ' + day(d.arrival) + ', is too early for ' + (rule.set === 'nz' && d.arrival < '2027-04-01' ? 'the new rules.' : 'the rules.')) + '</p>';
    const c = P.costs(i, today, cur, own(i.pair));
    $('cmp').textContent = V.compare(c, cur); $('cards').innerHTML = V.cards(c, i, cur);
    ['diy', 'pro'].forEach(k => { const t = c.total[k]; $('s-' + k).textContent = t.key ? 'Ask for a price' : range(t, cur); $('o-' + k).textContent = V.plus(t); });
    $('fill').hidden = !c.rows.some(x => x.kind === 'missing');
    if (!keepInputs) $('items').innerHTML = V.lines(c, cur, quoteField(i, cur));
    else c.rows.forEach(x => { const a = $('a-' + x.id); if (a) { a.textContent = x.kind === 'missing' ? 'Ask' : range(x, cur); a.className = 'amt' + (x.kind === 'missing' ? ' none' : ''); } });
    $('fx').textContent = 'Converted at European Central Bank rates of ' + day(D.rates.date) + '. Type a price you received into a line, and the totals change. Enter the total for all pets.';
    $('dh').textContent = d.known ? 'Your dates' : 'Your steps';
    $('steps').innerHTML = d.feasible || !d.known ? P.steps(i, today).map(s => '<li' + (s.done ? ' class="done"' : '') + '><span class="d">' + (s.done ? 'Done' : !s.to ? 'Date to confirm' : s.from && s.from !== s.to ? day(s.from) + ' to ' + day(s.to) : s.from ? day(s.to) : s.to < today ? 'Now, already late' : 'By ' + day(s.to)) + '</span><div><h3>' + esc(s.title) + '</h3><p>' + esc(s.text) + '</p><p class="small">' + V.cite(s.source) + '</p></div></li>').join('')
      : '<li><span class="d">No plan yet</span><p>Choose an arrival on or after ' + day(d.earliest) + ' and the deadlines appear here. ' + use + '</p></li>';
    brief(i, f);
    const mp = D.moverPrice(i.from, i.to), movers = i.route ? D.routes[i.route].movers : mp ? mp.movers : [];
    $('mh').textContent = movers.length ? 'Movers we found' : 'Finding a mover';
    $('mt').textContent = movers.length ? 'These companies advertise this route. We have no agreement with them, earn nothing from them and have not checked their work.' : 'We have no mover to list for this route yet. Ask at least two companies and send each the same brief.';
    $('movers').innerHTML = movers.map(m => '<li><a href="' + esc(m[1]) + '">' + esc(m[0]) + '</a><br>' + esc(m[2]) + '</li>').join('');
  }

  $('srcn').textContent = 'All ' + Object.keys(D.sources).length + ' sources, with the date we read them';
  $('src').innerHTML = Object.keys(D.sources).map(k => '<li>' + link(k) + '<br><span class="small">' + (D.sources[k].official ? 'Official source, ' : 'Not an official source, ') + V.status(k) + '</span></li>').join('');

  // Written offers side by side. They are kept only when the visitor saves the journey.
  const offers = $('offer-rows');
  offers.innerHTML = [1, 2, 3].map(n => '<div class="offer"><label class="x">Company ' + n + '<input class="o-name" maxlength="70" autocomplete="off"></label><label class="x">Total price<input class="o-price" inputmode="decimal"></label><label class="x">What it covers<select class="o-scope"><option value="">Choose</option><option>Door to door</option><option>Transport only</option><option value="other">Something else</option></select></label><label class="offer-check"><input class="o-all" type="checkbox">Same services, all known charges included</label></div>').join('');
  function compareOffers() {
    const at = (e, c) => e.querySelector(c), a = [...offers.children].map(e => ({ name: at(e, '.o-name').value.trim(), n: number(at(e, '.o-price').value), scope: at(e, '.o-scope').value, all: at(e, '.o-all').checked })).filter(x => x.name && x.n !== undefined);
    const ok = a.every(x => x.scope && x.scope !== 'other' && x.scope === a[0].scope && x.all), low = a.reduce((x, y) => !x || y.n < x.n ? y : x, null);
    $('offer-summary').textContent = a.length < 2 ? 'Enter at least two written offers.' : !ok ? 'These offers cannot be compared yet. Check that they cover the same services and all charges.' : 'Lowest total: ' + low.name + ', ' + money(low.n, $('cur').value) + '. Look at the licence, insurance, experience and terms as well.';
  }
  const offerList = () => [...offers.children].map(e => ({ name: e.querySelector('.o-name').value.trim(), price: e.querySelector('.o-price').value.trim(), scope: e.querySelector('.o-scope').value, all: e.querySelector('.o-all').checked }));
  const putOffers = a => { [...offers.children].forEach((e, n) => { const o = a[n] || { name: '', price: '', scope: '', all: false }; e.querySelector('.o-name').value = o.name; e.querySelector('.o-price').value = o.price; e.querySelector('.o-scope').value = o.scope; e.querySelector('.o-all').checked = o.all; }); compareOffers(); };
  const clearOffers = all => { offers.querySelectorAll(all ? 'input,select' : '.o-price').forEach(x => x.type === 'checkbox' ? x.checked = false : x.value = ''); compareOffers(); };
  offers.addEventListener('input', compareOffers); offers.addEventListener('change', compareOffers); compareOffers();
  $('download-brief').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([$('brief').value], { type: 'text/plain;charset=utf-8' })); a.download = 'noevapet-quote-request.txt'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); });

  fields.forEach(e => e.addEventListener('change', () => {
    // A changed answer has to be confirmed again.
    if (e.id === 'species' || (e.closest('#s2') && e.id !== 'petConfirmed')) $('petConfirmed').checked = false;
    if (e.closest('#s1') || (e.closest('#s3') && e.id !== 'tripConfirmed')) $('tripConfirmed').checked = false;
    if (e.id === 'cur') { const typed = offerList().some(o => o.price) || Object.values(quotes[lastPair] || {}).some(Boolean); quotes = {}; clearOffers(); $('offer-msg').textContent = $('cur-msg').textContent = typed ? 'Your own prices were cleared, because they were in another currency.' + (journeyId ? ' The saved journey keeps them until you save again.' : '') : ''; } // figures typed in another currency would be wrong
    if (['species', 'chip', 'rabies', 'rabiesDate', 'blood', 'bloodDate', 'passport', 'snub', 'banned'].includes(e.id) && petId) { petId = ''; $('saved').value = ''; } // no longer what the record says
    const pair = $('from').value + '-' + $('to').value;
    if (pair !== lastPair) { lastPair = pair; $('petConfirmed').checked = false; clearOffers(true); if ($('cur').value !== currency()) { $('cur').value = currency(); quotes = {}; } }
    draw();
  }));
  $('items').addEventListener('input', e => { const k = e.target.dataset.q; if (!k) return; const r = lastPair; (quotes[r] = quotes[r] || {})[k] = e.target.value; e.target.setAttribute('aria-invalid', !!e.target.value.trim() && number(e.target.value) === undefined); draw(true); });
  $('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('brief').value); $('said').textContent = 'Copied.'; } catch (_) { $('brief').select(); $('said').textContent = 'Select the text and copy it.'; } });

  const goTo = (n, focus) => {
    step = n; if (n > 1) seen.add(n);
    [1, 2, 3].forEach(k => { $('s' + k).hidden = k !== n; });
    document.querySelectorAll('#tabs button').forEach(b => +b.dataset.step === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    if (focus) { const e = [...$('s' + n).querySelectorAll('input,select')].find(x => x.offsetParent); if (e) e.focus({ preventScroll: true }); $('tabs').scrollIntoView({ block: 'nearest' }); }
    draw();
  };
  const put = v => { fields.forEach(e => { if (e.id in v) e.type === 'checkbox' ? e.checked = v[e.id] === true : e.value = v[e.id]; }); showCountries(); lastPair = $('from').value + '-' + $('to').value; };
  const currency = () => { const f = $('from').value, to = $('to').value, k = P.routeOf(f, to); return k ? D.routes[k].currency : ({ GB: 'GBP', CA: 'CAD', US: 'USD', CH: 'CHF', AU: 'AUD', NZ: 'NZD' })[to] || 'EUR'; };
  $('tabs').addEventListener('click', e => { const n = +e.target.dataset.step; if (n) goTo(n); });
  $('form').addEventListener('submit', e => { e.preventDefault(); if (step < 3) goTo(step + 1, true); else $('result').scrollIntoView(); });
  $('assumed').addEventListener('click', e => { if (e.target.id === 'mine') goTo($('petConfirmed').checked ? 3 : 2, true); });
  ['unlock', 'unlock2'].forEach(k => $(k).addEventListener('click', () => goTo($('petConfirmed').checked ? 3 : 2, true)));
  $('result').parentNode.addEventListener('click', e => { if (!e.target.matches('.use')) return; $('arrival').value = e.target.dataset.d; $('tripConfirmed').checked = false; draw(); });

  // Saved pets and journeys live in this browser only, see store.js.
  const store = S.load(), petName = p => p.name || 'Unnamed ' + p.species;
  $('savedbox').hidden = !store.pets.length;
  $('saved').innerHTML = '<option value="">No, enter it here</option>' + store.pets.map(p => '<option value="' + p.id + '">' + esc(petName(p)) + '</option>').join('');
  const usePet = id => { const p = store.pets.find(x => x.id === id); petId = p ? id : ''; $('saved').value = petId; if (p) put(Object.assign(S.formOf(p, today, $('arrival').value), { pets: '1', breed: p.breed, weight: /^\d+(\.\d+)?$/.test(p.weight) ? p.weight : '', crate: p.crate, petConfirmed: false })); };
  $('saved').addEventListener('change', e => { usePet(e.target.value); draw(); });
  const say = html => { $('saved-msg').innerHTML = $('offer-msg').innerHTML = html; };
  const saveJourney = () => {
    const d = S.load(), old = d.journeys.find(j => j.id === journeyId), id = old ? old.id : S.newId(), v = form(), moved = old && (old.v.from !== v.from || old.v.to !== v.to);
    const j = S.cleanJourney({ id, v, q: quotes[lastPair], offers: offerList(), pets: old && old.pets.length > 1 ? [...new Set([...old.pets, petId].filter(Boolean))].slice(0, 5) : petId ? [petId] : [], done: moved ? {} : old && old.done, own: old && old.own, made: old && !moved && old.v.arrival === v.arrival ? old.made : today });
    if (old) d.journeys[d.journeys.indexOf(old)] = j; else d.journeys.push(j);
    if (S.save(d)) { journeyId = id; $('save').textContent = 'Save changes'; say('Saved in this browser. <a href="my-journeys.html">Open My journeys</a>'); }
    else say('This browser does not allow saving, so nothing was kept.');
  };
  ['save', 'save-offers'].forEach(k => $(k).addEventListener('click', saveJourney));
  $('fill').addEventListener('click', () => { const d = document.querySelector('#costs details'); d.open = true; const e = $('items').querySelector('.amt.none + input'); if (e) { e.scrollIntoView({ block: 'center' }); e.focus({ preventScroll: true }); } });
  // Links from guides (#de-gb-dog), saved pets (#pet-id) and journeys (#journey-id).
  let toMover = false;
  function arrive() {
    const h = decodeURIComponent(location.hash.slice(1)), m = /^([a-z]{2})-([a-z]{2})(?:-(dog|cat))?(-mover)?$/.exec(h), k = /^(pet|journey)-([a-z0-9]+)$/.exec(h);
    if (k && k[1] === 'pet' && store.pets.some(p => p.id === k[2])) { usePet(k[2]); seen.add(2); }
    else if (k && k[1] === 'journey') {
      const j = store.journeys.find(x => x.id === k[2]); if (!j) return;
      put(j.v); quotes = { [lastPair]: Object.assign({}, j.q) }; putOffers(j.offers); journeyId = j.id; seen = new Set([2, 3]); $('save').textContent = 'Save changes';
      if (j.pets.length === 1) usePet(j.pets[0]); else if (j.pets.length) $('pets').value = String(j.pets.length);
    } else if (m && [m[1], m[2]].every(c => D.countries.includes(c.toUpperCase()))) { put({ from: m[1].toUpperCase(), to: m[2].toUpperCase(), species: m[3] || 'dog', petConfirmed: false, tripConfirmed: false }); toMover = !!m[4]; $('cur').value = currency(); quotes = {}; putOffers([]); }
  }
  addEventListener('hashchange', () => { arrive(); draw(); jump(); });

  // Keeps answers when a new draft version loads in an open page.
  const hot = window.claude && window.claude.hot;
  const start = s => { if (s && s.v) { put(s.v); quotes = s.q || {}; putOffers(s.offers || []); seen = new Set(s.seen || []); petId = s.pet || ''; $('saved').value = petId; journeyId = s.journey || ''; goTo(s.step || 1); } else draw(); };
  const jump = () => { if (toMover && !$('plan').hidden) $('quotes').scrollIntoView(); toMover = false; };
  arrive(); goTo(1); jump();
  if (hot) { hot.snapshot(() => ({ v: form(), q: quotes, offers: offerList(), step, seen: [...seen], pet: petId, journey: journeyId })); hot.ready ? hot.ready(start) : start(hot.data); }
}
