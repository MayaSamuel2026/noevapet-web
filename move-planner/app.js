{
  const D = window.MOVE_DATA, P = window.MovePlan, $ = id => document.getElementById(id);
  const S = window.PetStore, { esc, day, nameOf } = S, today = S.today();
  const sorted = D.countries.map(c => [c, nameOf(c)]).sort((a, b) => a[1].localeCompare(b[1]));
  $('from').innerHTML = $('to').innerHTML = sorted.map(c => '<option value="' + c[0] + '">' + esc(c[1]) + '</option>').join(''); $('from').value = 'DE'; $('to').value = 'GB';
  const fields = [...document.querySelectorAll('#form input:not([role]),#form select:not(#saved)'), $('cur')];
  const val = e => e.type === 'checkbox' ? e.checked : e.value;
  let quotes = {}, lastPair = 'DE-GB'; // own quotes, kept per pair: { 'DE-GB': { id: text } }
  let step = 1, seen = new Set(), petId = '', journeyId = ''; // steps answered, saved pet in use, journey being changed
  const form = () => Object.fromEntries(fields.map(e => [e.id, val(e)]));
  const read = () => P.answers(form());
  const money = (n, c) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(n).replace('$', { CAD: 'CA$', AUD: 'A$', NZD: 'NZ$' }[c] || '$');
  const range = (x, c) => x.max === null ? 'from ' + money(x.min, c) : money(x.min, c) === money(x.max, c) ? money(x.min, c) : money(x.min, c) + ' to ' + money(x.max, c);
  const link = id => '<a href="' + esc(D.sources[id].url) + '">' + esc(D.sources[id].name) + '</a>';
  const number = t => { const n = String(t).trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(n) ? +n : undefined; };
  const own = r => Object.fromEntries(Object.entries(quotes[r] || {}).map(([k, v]) => [k, number(v)]));

  function bars(c, i, cur) {
    const noDiy = D.road(i.from, i.to) && !i.canDrive;
    const top = Math.max(1, ...[c.diy, c.pro].map(s => s.max === null ? s.min * 2 : s.max));
    const one = (s, name, cls) => {
      const w = n => n / top * 100, end = s.max === null ? 100 : w(s.max);
      const amount = s.known ? (s.missing.length ? '<em class="partial">Partial</em>' : '') + range(s, cur) : 'No published price';
      return '<div class="bar"><h3>' + name + '<span>' + amount + '</span></h3><div class="track">' + (s.known ? '<i class="' + cls + (s.max === null ? ' open' : '') + '" style="left:' + Math.min(99, w(s.min)) + '%;width:' + (end - w(s.min)) + '%"></i>' : '') + '</div>' +
        (s.missing.length ? '<p class="small">Still to ask: ' + esc(s.missing.join(', ')) + '.</p>' : '') + '</div>';
    };
    $('bars').innerHTML = (c.both.missing.length || c.diy.missing.length || c.pro.missing.length ? '<p><strong>This is a partial estimate.</strong> Some costs have no published price and are not in the totals. Get those quotes before you compare.</p>' : '') + (noDiy ? '' : one(c.diy, 'Doing it yourself', 'diy')) + one(c.pro, 'Using a pet mover', 'pro') +
      '<p>' + (c.both.known || c.both.missing.length ? 'Not in these bars: costs you pay either way' + (c.both.known ? ', ' + range(c.both, cur) + (c.both.missing.length ? ' without the missing prices' : '') : '') + '. They are listed below.' : 'There are no other costs in our list.') + '</p>';
  }

  function items(c, i, cur) {
    const groups = [['both', 'You pay this either way'], ['diy', 'Only if you do it yourself'], ['pro', 'Only with a mover']];
    $('items').innerHTML = groups.filter(g => !(g[0] === 'diy' && D.road(i.from, i.to) && !i.canDrive)).map(([p, t]) => {
      const r = c.rows.filter(x => x.part === p); if (!r.length) return '';
      return '<h3>' + t + '</h3>' + r.map(x => '<div class="item"><div><strong>' + esc(x.label) + '</strong><span class="small">' + esc(x.note) + (x.sources.length ? ' Source: ' + x.sources.map(link).join(', ') + '.' : '') + '</span></div><div class="amt' + (x.kind === 'missing' ? ' none' : '') + '" id="a-' + x.id + '">' + (x.kind === 'missing' ? 'Ask for a price' : range(x, cur)) + '</div><input inputmode="decimal" id="q-' + x.id + '" data-q="' + x.id + '" placeholder="Your quote" aria-label="Your own quote for ' + esc(x.label) + ', in ' + cur + '" value="' + esc((quotes[i.pair] || {})[x.id] || '') + '"></div>').join('');
    }).join('');
  }

  function brief(i, f) {
    const L = ['Pet move quote request', '', 'Route: ' + nameOf(i.from) + ' to ' + nameOf(i.to), 'Pickup town: ', 'Delivery town: ', 'Planned arrival: ' + (i.arrival ? day(i.arrival) : 'open'),
      'Pets: ' + i.pets + ' ' + i.species + (i.pets > 1 ? 's' : '') + ', ' + $('age').selectedOptions[0].textContent.toLowerCase() + ' on arrival' + (i.snub ? ', short-nosed breed' : ''), 'Breed, weight and measurements: ',
      'Microchip: ' + (i.chip ? 'yes' : 'not yet'), 'Rabies vaccination: ' + (f.rabiesOk ? 'valid, first given ' + day(i.rabiesDate) : 'still needed')];
    if (f.rule && f.rule.blood) L.push('Rabies blood test: ' + (f.bloodOk ? 'passed, sample taken ' + day(i.bloodDate) : 'still needed'));
    L.push('', 'Please give one written price and say whether it includes:', '- pickup and delivery', '- crate', '- ' + (D.road(i.from, i.to) ? 'crossing ticket' : 'flight, ferry or road transport, with handling'), '- export and import papers', '- customs clearance' + (i.route === 'lk-gb' ? ' and Heathrow Animal Reception Centre fees' : ''), '- taxes', 'Please also list what is not included, your cancellation terms, and your licence and insurance.');
    $('brief').value = L.join('\n');
  }

  // Says which answers are still ours, so that nobody takes the example for their own plan.
  function assumed(i, show) {
    const pick = k => $(k).selectedOptions[0].textContent.toLowerCase(), out = [];
    if (!seen.has(2)) out.push(i.pets + ' ' + i.species + (i.pets > 1 ? 's' : '') + ', ' + pick('age') + ', ' + (i.chip ? 'microchipped' : 'no microchip') + (i.rabies && i.chip && i.rabiesDate ? ', first rabies vaccination on ' + day(i.rabiesDate) : ', no valid rabies vaccination') + (show.pass ? i.passport ? ', with a pet passport' : ', no pet passport' : '') + (show.bloodq ? i.blood ? ', blood test passed' : ', no blood test yet' : ''));
    if (!seen.has(3)) out.push((i.arrival ? 'arrival on ' + day(i.arrival) : 'no arrival date') + (show.road ? ', ' + (i.driving ? 'driving there anyway' : i.canDrive ? 'driving just for the pet' : 'without a car') : ''));
    $('assumed').hidden = !out.length;
    $('assumed').innerHTML = out.length ? 'Based on example answers: ' + esc(out.join('; ')) + '. <button type="button" class="plain" id="mine">Enter your own</button>' : '';
  }

  function draw(keepInputs) {
    const i = read(), f = P.facts(i, today), cur = $('cur').value, stop = P.blockers(i), v = P.verdict(i, today), d = P.dates(i, today);
    const rule = f.rule, needsTest = !!rule && rule.blood;
    const show = { vacc: i.chip && i.rabies, bloodq: needsTest, blood: needsTest && i.blood, pass: !!rule && rule.doc === 'passport', 'to-gb': !rule || ['gb', 'eu', 'ch'].includes(rule.set), road: D.road(i.from, i.to), size: i.route === 'gb-ca' || !!D.flight(i.from, i.to), dog: i.species === 'dog' };
    document.querySelectorAll('[data-if]').forEach(e => { const k = e.dataset.if; e.hidden = !(k in show ? show[k] : k === i.route); });
    const south = !!rule && ['au', 'nz'].includes(rule.set), same = f.cover === 'same', au = D.authorities[i.to];
    $('cover').textContent = { full: 'Rules, dates and prices checked', prices: 'Entry rules checked, some prices found', rules: 'Entry rules checked, transport prices not yet', unsure: 'Main steps checked, conditions to confirm', refused: 'Entry rules checked', open: 'Not checked yet', same: '' }[f.cover]; $('cover').className = 'cover ' + f.cover;
    $('vt').textContent = v.title; $('vx').textContent = v.text;
    const warn = same ? [] : stop.slice();
    if (!stop.length && !same && rule) {
      if (rule.set === 'us' && i.species === 'dog' && !rule.blood) warn.push('This applies only if your dog has not been in a country with a high rabies risk in the past 6 months. Stricter rules apply otherwise.');
      if (rule.rabies && i.rabies && !i.chip) warn.push('A rabies vaccination given before the chip may not count, so this plan includes a new one.');
      if (rule.rabies && i.rabies && i.chip && !f.rabiesOk) warn.push('Add a past date for the first rabies vaccination. Until then this plan assumes a new one.');
      if (needsTest && i.blood && !f.bloodOk) warn.push((south ? 'The blood sample must be at least 3 weeks after the vaccination and no more than 12 months before the flight.' : 'The blood sample must be at least 30 days after the first vaccination.') + ' Check both dates. Until then this plan assumes a new test.');
      const fl = D.flight(i.from, i.to);
      if (i.route === 'gb-ca' || (fl && /Air Canada/.test(fl.airline))) {
        const md = (i.arrival || '').slice(5), winter = md >= '11-01' || (md && md <= '03-31');
        if (i.size === 'hold' && !i.snub && (md >= '12-18' || (md && md <= '01-04'))) warn.push('Air Canada takes no pets in the hold from 18 December to 4 January. Choose another date.');
        else if (i.size === 'hold' && winter) warn.push('From November to March Air Canada does not take pets under 4.5 kg in the hold, and some of its aircraft take none.');
        if (i.size === 'hold' && ['GR', 'IT'].some(c => c === i.from || c === i.to) && md >= '07-01' && md <= '08-31') warn.push('Air Canada takes no pets in the hold to or from ' + nameOf(i.from === 'CA' ? i.to : i.from) + ' in July and August.');
      }
      if (south && rule.group === 1) warn.push('This applies only to pets that have lived there long enough. Other rules apply if yours arrived recently from another country.');
      if (south && rule.group === 3) warn.push('With all waiting times your pet will be about 9 months old or more on arrival.');
      if (south && i.from === 'US') warn.push('Hawaii belongs to another group with its own rules. This plan is for the rest of the USA.');
      if (rule.set === 'au' && i.species === 'cat') warn.push('Australia does not admit Savannah, Safari, Chausie and Bengal cats.');
      if (rule.set === 'nz' && rule.group > 1) warn.push('New Zealand’s new rules apply to all arrivals from 1 April 2027. This plan follows them.');
      if (rule.set === 'ch' && D.flight(i.from, i.to) && (i.species === 'cat' || i.snub)) warn.push('SWISS takes short-nosed ' + i.species + 's only in the cabin.');
      if (rule.set === 'ca' && i.age !== 'adult') warn.push('Dogs under 8 months that travel without their owner need an extra vet certificate for Canada.');
      if (i.snub && i.route !== 'gb-ca') warn.push('Many carriers limit short-nosed breeds, and flying is riskier for them. Ask your vet and the carrier first.');
    }
    $('vb').innerHTML = warn.map(t => '<p>' + esc(t) + '</p>').join('') + (f.cover !== 'open' && f.cover !== 'refused' ? '' : au ? '<p>Start with the official page: <a href="' + esc(au[1]) + '">' + esc(au[0]) + '</a>. ' + esc(au[2]) + '</p>' : '<p>We have no confirmed official page for this country yet. Ask its embassy or its animal health authority for the import rules in writing.</p>');
    ['rabiesDate', 'bloodDate', 'arrival'].forEach(k => { $(k + '-w').textContent = $(k).value ? 'That is ' + day($(k).value) : ''; });
    assumed(i, show);
    const off = same || !!stop.length;
    $('plan').hidden = off; $('savebox').hidden = off; $('when').hidden = off || !rule; $('datesec').hidden = !rule;
    if (off) return;
    const w = $('when'); w.className = 'when' + (d.feasible ? '' : ' bad');
    if (!d.known) { w.className = 'when'; w.innerHTML = '<span>Earliest arrival</span><b>Ask the authority</b><p>The official pages do not agree, so we calculate no date.</p>'; }
    else w.innerHTML = '<span>Earliest arrival if you start today</span><b>' + day(d.earliest) + '</b><p>' + (d.arrival === null ? 'Choose a planned arrival date to see your deadlines.' : d.feasible ? 'Your planned date, ' + day(d.arrival) + ', works on paper. Vet and booking times come on top.' : 'Your planned date, ' + day(d.arrival) + ', is too early for the rules.') + '</p>';
    const c = P.costs(i, today, cur, own(i.pair));
    bars(c, i, cur);
    if (!keepInputs) items(c, i, cur);
    else c.rows.forEach(x => { const a = $('a-' + x.id); if (a) { a.textContent = x.kind === 'missing' ? 'Ask for a price' : range(x, cur); a.className = 'amt' + (x.kind === 'missing' ? ' none' : ''); } });
    $('fx').textContent = 'Converted at European Central Bank rates of ' + day(D.rates.date) + '. Your own quote replaces our figure; enter the total for all pets.';
    $('dh').textContent = d.known ? 'Your dates' : 'Your steps';
    $('steps').innerHTML = d.feasible || !d.known ? P.steps(i, today).map(s => '<li' + (s.done ? ' class="done"' : '') + '><span class="d">' + (s.done ? 'Done' : !s.to ? 'Date to confirm' : s.from && s.from !== s.to ? day(s.from) + ' to ' + day(s.to) : s.from ? day(s.to) : s.to < today ? 'Now, already late' : 'By ' + day(s.to)) + '</span><div><h3>' + esc(s.title) + '</h3><p>' + esc(s.text) + '</p><p class="small">' + link(s.source) + '</p></div></li>').join('')
      : '<li><span class="d">No plan yet</span><p>Choose an arrival on or after ' + day(d.earliest) + ' and the deadlines appear here.</p></li>';
    brief(i, f);
    const mp = D.moverPrice(i.from, i.to), movers = i.route ? D.routes[i.route].movers : mp ? mp.movers : [];
    $('mh').textContent = movers.length ? 'Movers we found' : 'Finding a mover';
    $('mt').textContent = movers.length ? 'These companies advertise this route. We have no agreement with them, earn nothing from them and have not checked their work.' : 'We have no mover to list for this route yet. Ask at least two companies and send each the same brief.';
    $('movers').innerHTML = movers.map(m => '<li><a href="' + esc(m[1]) + '">' + esc(m[0]) + '</a><br>' + esc(m[2]) + '</li>').join('');
  }

  $('srcn').textContent = 'All ' + Object.keys(D.sources).length + ' sources, with the date we read them';
  $('src').innerHTML = Object.keys(D.sources).map(k => '<li>' + link(k) + '<br><span class="small">' + (D.sources[k].official ? 'Official. ' : '') + (D.sources[k].updated ? 'Page updated ' + day(D.sources[k].updated) : D.sources[k].read ? 'Page copy from ' + day(D.sources[k].read) : 'Page copy without a date') + '</span></li>').join('');
  $('arrival').value = P.addDays(today, 70); $('rabiesDate').value = P.addDays(today, -240);

  fields.forEach(e => e.addEventListener('change', () => {
    if (e.id === 'cur') quotes = {}; // figures typed in another currency would be wrong
    if (['species', 'chip', 'rabies', 'rabiesDate', 'blood', 'bloodDate', 'passport', 'snub', 'banned'].includes(e.id) && petId) { petId = ''; $('saved').value = ''; } // no longer what the record says
    const pair = $('from').value + '-' + $('to').value;
    if (pair !== lastPair) { lastPair = pair; if ($('cur').value !== currency()) { $('cur').value = currency(); quotes = {}; } }
    draw();
  }));
  $('items').addEventListener('input', e => { const k = e.target.dataset.q; if (!k) return; const r = lastPair; (quotes[r] = quotes[r] || {})[k] = e.target.value; e.target.setAttribute('aria-invalid', !!e.target.value.trim() && number(e.target.value) === undefined); draw(true); });
  $('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('brief').value); $('said').textContent = 'Copied.'; } catch (_) { $('brief').select(); $('said').textContent = 'Select the text and copy it.'; } });

  // Country fields: type to search. The hidden select stays the value the planner reads.
  const alias = { GB: 'uk great britain england scotland wales', US: 'usa america', AE: 'uae emirates dubai abu dhabi', NL: 'holland', CZ: 'czech republic', TR: 'turkey', KR: 'south korea', KP: 'north korea', CI: 'ivory coast', MM: 'burma', SZ: 'swaziland', CD: 'drc', CV: 'cabo verde', MK: 'macedonia', LK: 'ceylon colombo', DE: 'deutschland', CH: 'schweiz suisse', AT: 'oesterreich', ES: 'espana', VA: 'vatican' };
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const combos = ['from', 'to'].map(k => {
    const box = $(k + '-t'), ul = $(k + '-l'), sel = $(k); let hits = [], at = -1;
    const show = () => { box.value = nameOf(sel.value); };
    const close = () => { ul.hidden = true; box.setAttribute('aria-expanded', 'false'); box.removeAttribute('aria-activedescendant'); };
    const mark = n => { at = n; [...ul.children].forEach((l, i) => l.setAttribute('aria-selected', i === n)); const l = ul.children[n]; if (l && hits.length) { box.setAttribute('aria-activedescendant', l.id); l.scrollIntoView({ block: 'nearest' }); } };
    const open = q => {
      const t = plain(q.trim()), rank = c => { const n = plain(c[1]); return n.startsWith(t) && t.length > 2 || (alias[c[0]] || '').split(' ').includes(t) ? 0 : n.startsWith(t) ? 1 : (alias[c[0]] || '').split(' ').some(a => a.startsWith(t)) || (alias[c[0]] || '').startsWith(t) ? 2 : n.includes(t) ? 3 : 4; };
      hits = t ? sorted.map(c => [rank(c), c]).filter(x => x[0] < 4).sort((a, b) => a[0] - b[0]).map(x => x[1]) : sorted;
      ul.innerHTML = hits.map((c, i) => '<li role="option" id="' + k + '-o' + i + '" data-c="' + c[0] + '">' + esc(c[1]) + '</li>').join('') || '<li class="none">No country with that name</li>';
      ul.hidden = false; box.setAttribute('aria-expanded', 'true'); mark(hits.length ? Math.max(0, t ? 0 : hits.findIndex(c => c[0] === sel.value)) : -1);
    };
    const take = c => { sel.value = c; show(); close(); sel.dispatchEvent(new Event('change')); };
    box.addEventListener('focus', () => { box.select(); }); box.addEventListener('click', () => { if (ul.hidden) open(''); });
    box.addEventListener('input', () => open(box.value));
    box.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (ul.hidden) open(''); else if (hits.length) mark((at + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length); }
      else if (e.key === 'Enter' && !ul.hidden) { e.preventDefault(); if (hits[at]) take(hits[at][0]); }
      else if (e.key === 'Escape') { close(); show(); }
    });
    // Leaving the field takes a single or exact match; anything else goes back to the last choice.
    box.addEventListener('blur', () => { if (!ul.hidden) { const t = plain(box.value.trim()), x = t && hits.find((c, i) => plain(c[1]) === t || hits.length === 1); if (x && x[0] !== sel.value) return take(x[0]); } close(); show(); });
    ul.addEventListener('mousedown', e => { e.preventDefault(); const l = e.target.closest('[data-c]'); if (l) take(l.dataset.c); });
    return show;
  });

  const goTo = (n, focus) => {
    step = n; if (n > 1) seen.add(n);
    [1, 2, 3].forEach(k => { $('s' + k).hidden = k !== n; });
    document.querySelectorAll('#tabs button').forEach(b => +b.dataset.step === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    if (focus) { const e = [...$('s' + n).querySelectorAll('input,select')].find(x => x.offsetParent); if (e) e.focus({ preventScroll: true }); $('tabs').scrollIntoView({ block: 'nearest' }); }
    draw();
  };
  const put = v => { fields.forEach(e => { if (e.id in v) e.type === 'checkbox' ? e.checked = v[e.id] === true : e.value = v[e.id]; }); combos.forEach(f => f()); lastPair = $('from').value + '-' + $('to').value; };
  const currency = () => { const f = $('from').value, to = $('to').value, k = P.routeOf(f, to); return k ? D.routes[k].currency : ({ GB: 'GBP', CA: 'CAD', US: 'USD', CH: 'CHF', AU: 'AUD', NZ: 'NZD' })[to] || 'EUR'; };
  $('tabs').addEventListener('click', e => { const n = +e.target.dataset.step; if (n) goTo(n); });
  $('form').addEventListener('submit', e => { e.preventDefault(); if (step < 3) goTo(step + 1, true); else $('result').scrollIntoView(); });
  $('assumed').addEventListener('click', e => { if (e.target.id === 'mine') goTo(seen.has(2) ? 3 : 2, true); });

  // Saved pets and journeys live in this browser only, see store.js.
  const store = S.load(), petName = p => p.name || 'Unnamed ' + p.species;
  $('savedbox').hidden = !store.pets.length;
  $('saved').innerHTML = '<option value="">No, enter it here</option>' + store.pets.map(p => '<option value="' + p.id + '">' + esc(petName(p)) + '</option>').join('');
  const usePet = id => { const p = store.pets.find(x => x.id === id); petId = p ? id : ''; $('saved').value = petId; if (p) put(Object.assign(S.formOf(p, today, $('arrival').value), { pets: '1' })); };
  $('saved').addEventListener('change', e => { usePet(e.target.value); draw(); });
  $('save').addEventListener('click', () => {
    const d = S.load(), old = d.journeys.find(j => j.id === journeyId), id = old ? old.id : S.newId(), v = form(), moved = old && (old.v.from !== v.from || old.v.to !== v.to);
    const j = S.cleanJourney({ id, v, q: quotes[lastPair], pets: old && old.pets.length > 1 ? [...new Set([...old.pets, petId].filter(Boolean))].slice(0, 5) : petId ? [petId] : [], done: moved ? {} : old && old.done, own: old && old.own, made: old && !moved && old.v.arrival === v.arrival ? old.made : today });
    if (old) d.journeys[d.journeys.indexOf(old)] = j; else d.journeys.push(j);
    if (S.save(d)) { journeyId = id; $('save').textContent = 'Save changes'; $('saved-msg').innerHTML = 'Saved in this browser. <a href="my-journeys.html">Open My journeys</a>'; }
    else $('saved-msg').textContent = 'This browser does not allow saving, so nothing was kept.';
  });
  // Links from guides (#de-gb-dog), saved pets (#pet-id) and journeys (#journey-id).
  function arrive() {
    const h = decodeURIComponent(location.hash.slice(1)), m = /^([a-z]{2})-([a-z]{2})(?:-(dog|cat))?$/.exec(h), k = /^(pet|journey)-([a-z0-9]+)$/.exec(h);
    if (k && k[1] === 'pet' && store.pets.some(p => p.id === k[2])) { usePet(k[2]); seen.add(2); }
    else if (k && k[1] === 'journey') {
      const j = store.journeys.find(x => x.id === k[2]); if (!j) return;
      put(j.v); quotes = { [lastPair]: Object.assign({}, j.q) }; journeyId = j.id; seen = new Set([2, 3]); $('save').textContent = 'Save changes';
      if (j.pets.length === 1) usePet(j.pets[0]); else if (j.pets.length) $('pets').value = String(j.pets.length);
    } else if (m && [m[1], m[2]].every(c => D.countries.includes(c.toUpperCase()))) { put({ from: m[1].toUpperCase(), to: m[2].toUpperCase(), species: m[3] || 'dog' }); $('cur').value = currency(); quotes = {}; }
  }
  addEventListener('hashchange', () => { arrive(); draw(); });

  // Keeps answers when a new draft version loads in an open page.
  const hot = window.claude && window.claude.hot;
  const start = s => { if (s && s.v) { put(s.v); quotes = s.q || {}; seen = new Set(s.seen || []); petId = s.pet || ''; $('saved').value = petId; journeyId = s.journey || ''; goTo(s.step || 1); } else draw(); };
  combos.forEach(f => f()); arrive(); goTo(1);
  if (hot) { hot.snapshot(() => ({ v: form(), q: quotes, step, seen: [...seen], pet: petId, journey: journeyId })); hot.ready ? hot.ready(start) : start(hot.data); }
}
