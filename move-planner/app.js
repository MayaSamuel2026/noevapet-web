{
  const D = window.MOVE_DATA, P = window.MovePlan, $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const now = new Date(), today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const day = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const fields = [...document.querySelectorAll('#form input,#form select'), $('cur')];
  const val = e => e.type === 'checkbox' ? e.checked : e.value;
  let quotes = {}, lastRoute = 'de-gb'; // own quotes, kept per route: { 'de-gb': { id: text } }

  const read = () => {
    const g = id => val($(id)), dog = g('species') === 'dog';
    return { route: g('route'), species: g('species'), pets: +g('pets'), age: g('age'), arrival: g('arrival'), chip: g('chip') === 'yes', rabies: g('rabies') === 'yes', rabiesDate: g('rabiesDate'),
      passport: g('passport') === 'yes', driving: g('drive') === 'anyway', canDrive: g('drive') !== 'no', size: g('size'), blood: g('blood') === 'yes', bloodDate: g('bloodDate'),
      apart: g('apart'), ownership: g('ownership'), snub: dog && g('snub'), banned: dog && g('banned') };
  };
  const money = (n, c) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(n).replace('$', c === 'CAD' ? 'CA$' : '$');
  const range = (x, c) => x.max === null ? 'from ' + money(x.min, c) : money(x.min, c) === money(x.max, c) ? money(x.min, c) : money(x.min, c) + ' to ' + money(x.max, c);
  const link = id => '<a href="' + esc(D.sources[id].url) + '">' + esc(D.sources[id].name) + '</a>';
  const number = t => { const n = String(t).trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(n) ? +n : undefined; };
  const own = r => Object.fromEntries(Object.entries(quotes[r] || {}).map(([k, v]) => [k, number(v)]));

  function bars(c, i, cur) {
    const noDiy = i.route === 'de-gb' && !i.canDrive;
    const top = Math.max(1, ...[c.diy, c.pro].map(s => s.max === null ? s.min * 2 : s.max));
    const one = (s, name, cls) => {
      const w = n => n / top * 100, end = s.max === null ? 100 : w(s.max);
      const amount = s.known ? range(s, cur) + (s.missing.length ? ' so far' : '') : 'No published price';
      return '<div class="bar"><h3>' + name + '<span>' + amount + '</span></h3><div class="track">' + (s.known ? '<i class="' + cls + (s.max === null ? ' open' : '') + '" style="left:' + Math.min(99, w(s.min)) + '%;width:' + (end - w(s.min)) + '%"></i>' : '') + '</div>' +
        (s.missing.length ? '<p class="small">Still to ask: ' + esc(s.missing.join(', ')) + '.</p>' : '') + '</div>';
    };
    $('bars').innerHTML = (noDiy ? '' : one(c.diy, 'Doing it yourself', 'diy')) + one(c.pro, 'Using a pet mover', 'pro') +
      '<p>' + (c.both.known || c.both.missing.length ? 'Not in these bars: costs you pay either way' + (c.both.known ? ', ' + range(c.both, cur) + (c.both.missing.length ? ' so far' : '') : '') + '. They are listed below.' : 'There are no other costs in our list.') + '</p>';
  }

  function items(c, i, cur) {
    const groups = [['both', 'You pay this either way'], ['diy', 'Only if you do it yourself'], ['pro', 'Only with a mover']];
    $('items').innerHTML = groups.filter(g => !(g[0] === 'diy' && i.route === 'de-gb' && !i.canDrive)).map(([p, t]) => {
      const r = c.rows.filter(x => x.part === p); if (!r.length) return '';
      return '<h3>' + t + '</h3>' + r.map(x => '<div class="item"><div><strong>' + esc(x.label) + '</strong><span class="small">' + esc(x.note) + (x.sources.length ? ' Source: ' + x.sources.map(link).join(', ') + '.' : '') + '</span></div><div class="amt' + (x.kind === 'missing' ? ' none' : '') + '" id="a-' + x.id + '">' + (x.kind === 'missing' ? 'Ask for a price' : range(x, cur)) + '</div><input inputmode="decimal" id="q-' + x.id + '" data-q="' + x.id + '" placeholder="Your quote" aria-label="Your own quote for ' + esc(x.label) + ', in ' + cur + '" value="' + esc((quotes[i.route] || {})[x.id] || '') + '"></div>').join('');
    }).join('');
  }

  function brief(i, f) {
    const r = D.routes[i.route], L = ['Pet move quote request', '', 'Route: ' + r.from + ' to ' + r.to, 'Pickup town: ', 'Delivery town: ', 'Planned arrival: ' + (i.arrival ? day(i.arrival) : 'open'),
      'Pets: ' + i.pets + ' ' + i.species + (i.pets > 1 ? 's' : '') + ', ' + (i.age === 'adult' ? '8 months or older' : '3 to 8 months') + (i.snub ? ', short-nosed breed' : ''), 'Breed, weight and measurements: ',
      'Microchip: ' + (i.chip ? 'yes' : 'not yet'), 'Rabies vaccination: ' + (f.rabiesOk ? 'valid, first given ' + day(i.rabiesDate) : 'still needed')];
    if (i.route === 'lk-gb') L.push('Rabies blood test: ' + (f.bloodOk ? 'passed, sample taken ' + day(i.bloodDate) : 'still needed'));
    L.push('', 'Please give one written price and say whether it includes:', '- pickup and delivery', '- crate', '- ' + (i.route === 'de-gb' ? 'crossing ticket' : 'flight and airport handling'), '- export and import papers', '- customs clearance' + (i.route === 'lk-gb' ? ' and Heathrow Animal Reception Centre fees' : ''), '- taxes', 'Please also list what is not included, your cancellation terms, and your licence and insurance.');
    $('brief').value = L.join('\n');
  }

  function draw(keepInputs) {
    const i = read(), f = P.facts(i, today), cur = $('cur').value, stop = P.blockers(i), v = P.verdict(i, today), d = P.dates(i, today);
    const show = { vacc: i.chip && i.rabies, blood: i.route === 'lk-gb' && i.blood, 'to-gb': i.route !== 'gb-ca', dog: i.species === 'dog' };
    document.querySelectorAll('[data-if]').forEach(e => { const k = e.dataset.if; e.hidden = !(k in show ? show[k] : k === i.route); });
    $('vt').textContent = v.title; $('vx').textContent = v.text;
    const warn = stop.slice();
    if (!stop.length) {
      if (i.rabies && !i.chip) warn.push('A rabies vaccination given before the chip does not count for Great Britain, so this plan includes a new one.');
      if (i.rabies && i.chip && !f.rabiesOk) warn.push('Add a past date for the first rabies vaccination. Until then this plan assumes a new one.');
      if (i.route === 'lk-gb' && i.blood && !f.bloodOk) warn.push('The blood sample must be at least 30 days after the first vaccination. Check both dates. Until then this plan assumes a new test.');
      if (i.route === 'gb-ca') {
        const md = (i.arrival || '').slice(5), winter = md >= '11-01' || (md && md <= '03-31');
        if (i.size === 'hold' && !i.snub && (md >= '12-18' || (md && md <= '01-04'))) warn.push('Air Canada takes no pets in the hold from 18 December to 4 January. Choose another date.');
        else if (i.size === 'hold' && winter) warn.push('From November to March Air Canada does not take pets under 4.5 kg in the hold, and some of its aircraft take none.');
        warn.push('Air Canada’s page has a separate list of country restrictions that we could not read. Confirm a UK departure with the airline.');
      }
      if (i.snub && i.route !== 'gb-ca') warn.push('Many carriers limit short-nosed breeds, and flying is riskier for them. Ask your vet and the carrier first.');
    }
    $('vb').innerHTML = warn.map(t => '<p>' + esc(t) + '</p>').join('');
    $('plan').hidden = !!stop.length; $('when').hidden = !!stop.length;
    if (stop.length) return;
    const w = $('when'); w.className = 'when' + (d.feasible ? '' : ' bad');
    w.innerHTML = '<span>Earliest arrival if you start today</span><b>' + day(d.earliest) + '</b><p>' + (d.arrival === null ? 'Choose a planned arrival date to see your deadlines.' : d.feasible ? 'Your planned date, ' + day(d.arrival) + ', works on paper. Vet and booking times come on top.' : 'Your planned date, ' + day(d.arrival) + ', is too early for the rules.') + '</p>';
    const c = P.costs(i, today, cur, own(i.route));
    bars(c, i, cur);
    if (!keepInputs) items(c, i, cur);
    else c.rows.forEach(x => { const a = $('a-' + x.id); if (a) { a.textContent = x.kind === 'missing' ? 'Ask for a price' : range(x, cur); a.className = 'amt' + (x.kind === 'missing' ? ' none' : ''); } });
    $('fx').textContent = 'Converted at European Central Bank rates of ' + day(D.rates.date) + '. Your own quote replaces our figure; enter the total for all pets.';
    $('steps').innerHTML = d.feasible ? P.steps(i, today).map(s => '<li' + (s.done ? ' class="done"' : '') + '><span class="d">' + (s.done ? 'Done' : s.from && s.from !== s.to ? day(s.from) + ' to ' + day(s.to) : s.from ? day(s.to) : s.to < today ? 'Now, already late' : 'By ' + day(s.to)) + '</span><div><h3>' + esc(s.title) + '</h3><p>' + esc(s.text) + '</p><p class="small">' + link(s.source) + '</p></div></li>').join('')
      : '<li><span class="d">No plan yet</span><p>Choose an arrival on or after ' + day(d.earliest) + ' and the deadlines appear here.</p></li>';
    brief(i, f);
    $('movers').innerHTML = D.routes[i.route].movers.map(m => '<li><a href="' + esc(m[1]) + '">' + esc(m[0]) + '</a><br>' + esc(m[2]) + '</li>').join('');
  }

  $('src').innerHTML = Object.keys(D.sources).map(k => '<li>' + link(k) + '<br><span class="small">' + (D.sources[k].official ? 'Official. ' : '') + (D.sources[k].read ? 'Page copy from ' + day(D.sources[k].read) : 'Page copy without a date') + '</span></li>').join('');
  $('arrival').value = P.addDays(today, 70); $('rabiesDate').value = P.addDays(today, -240);

  $('form').addEventListener('submit', e => e.preventDefault());
  fields.forEach(e => e.addEventListener('change', () => {
    if (e.id === 'cur') quotes = {}; // figures typed in another currency would be wrong
    if (e.id === 'route' && e.value !== lastRoute) { lastRoute = e.value; const c = D.routes[e.value].currency; if ($('cur').value !== c) { $('cur').value = c; quotes = {}; } }
    draw();
  }));
  $('items').addEventListener('input', e => { const k = e.target.dataset.q; if (!k) return; const r = $('route').value; (quotes[r] = quotes[r] || {})[k] = e.target.value; e.target.setAttribute('aria-invalid', !!e.target.value.trim() && number(e.target.value) === undefined); draw(true); });
  $('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('brief').value); $('said').textContent = 'Copied.'; } catch (_) { $('brief').select(); $('said').textContent = 'Select the text and copy it.'; } });

  // Keeps answers when a new draft version loads in an open page.
  const hot = window.claude && window.claude.hot;
  const start = s => { if (s && s.v) { fields.forEach(e => { if (e.id in s.v) e.type === 'checkbox' ? e.checked = s.v[e.id] : e.value = s.v[e.id]; }); quotes = s.q || {}; lastRoute = $('route').value; } draw(); };
  draw();
  if (hot) { hot.snapshot(() => ({ v: Object.fromEntries(fields.map(e => [e.id, val(e)])), q: quotes })); hot.ready ? hot.ready(start) : start(hot.data); }
}
