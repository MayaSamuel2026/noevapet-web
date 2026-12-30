// My pets and My journeys. Reads and writes only this browser's storage, through store.js.
{
  const S = window.PetStore, P = window.MovePlan, D = window.MOVE_DATA, $ = id => document.getElementById(id), { esc, day, nameOf } = S, now = S.today();
  let data = S.load(), note = '';
  const petName = p => p.name || 'Unnamed ' + p.species;
  const keep = () => { const ok = S.save(data); $('msg').textContent = ok ? '' : 'This browser does not allow saving. Your last change is not stored.'; return ok; };
  const link = id => D.sources[id] ? '<a href="' + esc(D.sources[id].url) + '">' + esc(D.sources[id].name) + '</a>' : '';
  // A second press confirms, because browser dialogs do not work everywhere.
  const sure = (b, text, act) => { if (b.dataset.sure) return act(); const old = b.textContent; b.dataset.sure = 1; b.textContent = text; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = old; } }, 5000); };

  function drawPets() {
    const box = $('pets'); if (!box) return;
    const row = (t, v) => v ? '<div><dt>' + t + '</dt><dd>' + esc(v) + '</dd></div>' : '', d = x => x ? day(x) : '';
    box.innerHTML = data.pets.map(p => '<article class="pet"><div class="top"><h2>' + esc(petName(p)) + '</h2><span>' + esc([p.species === 'dog' ? 'Dog' : 'Cat', p.breed, p.weight].filter(Boolean).join(', ')) + '</span></div>' +
      '<div class="profile-status"><strong>Records</strong><span>' + (p.chip === 'yes' ? 'Microchip recorded' : 'Microchip: check') + '</span><span>' + (p.rabiesDate && p.rabiesUntil >= now && p.chip === 'yes' ? 'Rabies vaccination current' : 'Rabies vaccination: check') + '</span><span>' + (p.passport === 'yes' ? 'Passport recorded' : 'Passport or certificate: check') + '</span></div>' + S.warnings(p, now, '').map(w => '<p class="warn">' + esc(w) + '</p>').join('') +
      '<dl>' + row('Born', d(p.dob)) + row('Crate size', p.crate) + row('Microchip', p.chip === 'no' ? 'Not yet' : (p.chipNo || 'Fitted') + (p.chipDate ? ', ' + day(p.chipDate) : '')) + row('First rabies vaccination', d(p.rabiesDate) || 'Not entered') + row('Rabies valid until', d(p.rabiesUntil)) + row('Rabies blood test', p.blood === 'yes' ? p.bloodDate ? 'Passed, sample of ' + day(p.bloodDate) : 'Passed, add the sample date' : '') + row('Pet passport', p.passport === 'yes' ? 'Yes' : 'No') + row('Vet', p.vet) + row('Notes', p.notes) + '</dl>' +
      '<div class="acts"><a class="btn" href="plan.html#pet-' + p.id + '">Plan a move</a><button type="button" class="second" data-edit="' + p.id + '">Change</button><button type="button" class="plain" data-del="' + p.id + '" style="margin-top:12px">Delete</button></div></article>').join('') ||
      '<div class="empty pic"><div><h2>Add your first pet</h2><p>Have the pet passport or vaccination card ready. You can leave a field empty until you know it.</p><ul class="facts"><li>The planner fills in chip, vaccination and test dates for you.</li><li>You see a warning before a rabies vaccination runs out.</li><li>Each journey gets its own checklist with deadlines.</li></ul></div><img src="img/photo.jpg" alt=""></div>';
  }
  if ($('pets')) {
    const F = $('petform'), all = [...F.querySelectorAll('input,select')]; let editing = '';
    const hints = () => { F.querySelectorAll('[data-w]').forEach(e => { const v = $(e.dataset.w).value; e.textContent = v ? 'That is ' + day(v) : ''; }); F.querySelector('[data-dog]').hidden = $('species').value !== 'dog'; };
    const open = p => { editing = p ? p.id : ''; F.reset(); if (p) all.forEach(e => { e.type === 'checkbox' ? e.checked = p[e.id] : e.value = p[e.id]; }); $('pf').textContent = p ? 'Change ' + petName(p) : 'Add a pet'; $('perr').textContent = ''; F.hidden = false; $('add').hidden = true; hints(); F.scrollIntoView(); $('name').focus({ preventScroll: true }); };
    const shut = () => { F.hidden = true; $('add').hidden = false; };
    $('add').onclick = () => open(); $('cancel').onclick = shut; F.addEventListener('change', hints);
    F.addEventListener('submit', e => {
      e.preventDefault();
      const v = Object.fromEntries(all.map(x => [x.id, x.type === 'checkbox' ? x.checked : x.value.trim()]));
      const err = ['dob', 'chipDate', 'rabiesDate', 'bloodDate'].some(k => v[k] > now) ? 'A date of birth, chip, vaccination or blood sample cannot be in the future.' : v.rabiesUntil && v.rabiesDate && v.rabiesUntil <= v.rabiesDate ? 'The rabies vaccination must run out after it was given.' : v.dob && [v.chipDate, v.rabiesDate, v.bloodDate].some(x => x && x < v.dob) ? 'One of the dates is before the date of birth.' : v.blood === 'yes' && !v.bloodDate ? 'Add the date of the blood sample. The plan cannot count the test without it.' : '';
      $('perr').textContent = err; if (err) return;
      if (v.chip === 'no' && (v.chipNo || v.chipDate)) { $('perr').textContent = 'You entered chip details. Please choose when the microchip was fitted.'; return; }
      if (v.chip === 'no' && (v.chipNo || v.chipDate)) { $('perr').textContent = 'You entered chip details. Choose above when the chip was fitted.'; return; }
      const p = S.cleanPet(Object.assign(v, { id: editing || S.newId() })), n = data.pets.findIndex(x => x.id === editing);
      if (n < 0) data.pets.push(p); else data.pets[n] = p;
      if (keep()) shut(); else $('perr').textContent = 'This browser does not allow saving, so this was not stored.';
      drawPets();
    });
    $('pets').addEventListener('click', e => {
      const b = e.target, ed = b.dataset.edit, del = b.dataset.del;
      if (ed) open(data.pets.find(p => p.id === ed));
      if (del) sure(b, 'Press again to delete', () => { data.pets = data.pets.filter(p => p.id !== del); data.journeys.forEach(j => { j.pets = j.pets.filter(x => x !== del); }); keep(); shut(); drawPets(); });
    });
  }

  function drawJourneys() {
    const box = $('journeys'); if (!box) return;
    const shown = new Set([...box.querySelectorAll('details[open]')].map(x => x.id));
    box.innerHTML = data.journeys.map(j => {
      const v = S.view(j, data.pets, now), a = j.v.arrival, left = a ? Math.round((P.parse(a) - P.parse(now)) / 864e5) : null, pct = v.total ? Math.round(v.done / v.total * 100) : 0;
      const when = s => s.done ? 'Done' : s.late ? 'Was due by ' + day(s.to) : !s.to ? 'Date to confirm' : s.from && s.from !== s.to ? day(s.from) + ' to ' + day(s.to) : s.from ? day(s.to) : 'By ' + day(s.to);
      const tick = (attr, on, name) => '<input type="checkbox" ' + attr + (on ? ' checked' : '') + ' aria-label="Done: ' + esc(name) + '">';
      const blocks = v.blocks.map(b => {
        const name = b.pet ? petName(b.pet) : '', back = b.pet ? '<a href="my-pets.html">Update ' + esc(name) + '’s record</a>' : '<a href="plan.html#journey-' + j.id + '">Update your answers</a>';
        const why = b.stop.length ? b.stop : j.v.thirdCountry ? ['This pet has lived in another country, so we show no dates. Ask the authority of ' + nameOf(j.v.to) + ' which rules apply.'] : b.steps.length ? [] : b.cover === 'open' ? ['We have not checked the rules of ' + nameOf(j.v.to) + ' yet. Ask its animal health authority, then add your own steps below.'] : !a ? ['Choose an arrival date in the planner to see the deadlines.'] : b.dates.known && a < now ? ['The planned arrival has passed.'] : b.dates.known ? ['The planned arrival is too early for the rules. With what is recorded now, the earliest is ' + day(b.dates.earliest) + '.'] : [];
        return (name ? '<h3 style="margin-top:26px">' + esc(name) + '</h3>' : '') + b.warn.concat(why).map(t => '<p class="warn">' + esc(t) + '</p>').join('') +
          (b.steps.length ? '<ol class="steps">' + b.steps.map(s => '<li class="tick">' + (s.record ? '<span aria-hidden="true">' + (s.done ? '✓' : '') + '</span>' : tick('data-j="' + j.id + '" data-k="' + esc(s.key) + '"', s.done, s.title)) + '<span class="d' + (s.done ? ' done' : s.late ? ' late' : '') + '">' + when(s) + '</span><div><h3>' + esc(s.title) + '</h3>' + (s.done ? '' : '<p>' + esc(s.text) + '</p>') + '<p class="small">' + window.MoveView.cite(s.source) + (s.record ? ' ' + back : '') + '</p></div></li>').join('') + '</ol>' : '');
      }).join('');
      const own = j.own.length ? '<h3 style="margin-top:26px">Your own steps</h3><ol class="steps">' + j.own.map(t => { const late = !t.done && t.d && t.d < now; return '<li class="tick">' + tick('data-j="' + j.id + '" data-o="' + t.id + '"', t.done, t.t) + '<span class="d' + (late ? ' late' : '') + '">' + (t.done ? 'Done' : t.d ? (late ? 'Was due by ' : 'By ') + day(t.d) : 'No date') + '</span><div><h3>' + esc(t.t) + '</h3><button type="button" class="plain" data-j="' + j.id + '" data-x="' + t.id + '">Remove</button></div></li>'; }).join('') + '</ol>' : '';
      return '<article class="pet"><div class="top"><h2>' + esc(nameOf(j.v.from) + ' to ' + nameOf(j.v.to)) + '</h2><span>' + (a ? 'Arrival ' + day(a) + (left > 1 ? ', in ' + left + ' days' : left === 1 ? ', tomorrow' : left === 0 ? ', today' : '') : 'No arrival date yet') + '</span></div>' +
        (!j.v.petConfirmed || !j.v.tripConfirmed ? '<p class="warn">Check the answers of this journey before you rely on its dates. <a href="plan.html#journey-' + j.id + '">Confirm them</a></p>' : '') +
        (v.total ? '<div class="prog" role="img" aria-label="' + pct + ' percent of the steps done"><i style="width:' + pct + '%"></i></div><p class="small">' + v.done + ' of ' + v.total + ' steps done</p>' : '') +
        (v.late.length ? '<p class="warn">Overdue: ' + esc(v.late.map(s => s.title).join('; ')) + '. Tick what is done. Otherwise ask your vet or the authority whether the arrival date still works.</p>' : '') +
        (v.next ? '<div class="next"><span>Next step</span><b>' + esc(v.next.title) + '</b><p>' + (v.next.to ? (v.next.to < now ? 'Was due by ' : v.next.from === v.next.to ? 'On ' : 'By ') + day(v.next.to) : 'Date to confirm') + '</p></div>' : v.total ? '<div class="next"><b>All steps done</b><p>Carry the original papers with you.</p></div>' : '') +
        (data.pets.length ? '<fieldset class="checks"><legend>Pets on this journey</legend>' + data.pets.map(p => '<label><input type="checkbox" data-j="' + j.id + '" data-p="' + p.id + '"' + (j.pets.includes(p.id) ? ' checked' : '') + '>' + esc(petName(p)) + '</label>').join('') + '</fieldset>' : '<p class="small" style="margin-top:14px">These steps use your planner answers. <a href="my-pets.html">Save your pet</a> to use its own dates.</p>') +
        (j.v.transit && v.total ? '<p class="warn">Countries on the way: ' + esc(j.v.transit) + '. We do not check their rules. Ask the carrier and the authority there before you book.</p>' : '') +
        blocks + own + (j.offers.length ? '<h3 style="margin-top:26px">Offers you saved</h3><ul class="lines">' + j.offers.map(o => '<li><span>' + esc((o.name || 'Company without a name') + (o.scope ? ', ' + (o.scope === 'other' ? 'other services' : o.scope.toLowerCase()) : '')) + '</span><b>' + esc(o.price ? o.price + ' ' + j.v.cur : 'No price') + '</b></li>').join('') + '</ul>' : '') +
        '<details id="n-' + j.id + '"' + (shown.has('n-' + j.id) ? ' open' : '') + '><summary>Add your own step</summary><form class="f" data-add="' + j.id + '"><label class="x">What<input maxlength="120" name="t" required></label><label class="x">By when<input type="date" name="d"></label><div><button style="margin-top:29px">Add</button></div></form></details>' +
        '<div class="acts"><a class="btn" href="plan.html#journey-' + j.id + '">Costs and answers</a>' + (v.all.some(s => !s.done && s.to) ? '<button type="button" class="second" data-ics="' + j.id + '">Add dates to my calendar</button>' : '') + '<button type="button" class="plain" style="margin-top:12px" data-del="' + j.id + '">Delete</button></div></article>';
    }).join('') || '<div class="empty pic"><div><h2>No journey saved yet</h2><p>Choose your countries in the planner, then press “Save to My journeys”. Here you then find:</p><ul class="facts"><li>every step with its deadline, to tick off</li><li>the next thing to do and what is overdue</li><li>your own steps, such as a hotel booking</li><li>all dates as a file for your calendar</li></ul><a class="btn" href="plan.html">Plan a move</a></div><img src="img/laptop.jpg" alt=""></div>';
  }
  if ($('journeys')) {
    const J = id => data.journeys.find(j => j.id === id);
    $('journeys').addEventListener('change', e => {
      const x = e.target.dataset, j = x.j && J(x.j); if (!j) return;
      if (x.k) { if (e.target.checked) j.done[x.k] = true; else delete j.done[x.k]; }
      if (x.o) j.own.find(t => t.id === x.o).done = e.target.checked;
      if (x.p) { j.pets = e.target.checked ? [...j.pets, x.p] : j.pets.filter(p => p !== x.p); if (j.pets.length > 5) { j.pets.pop(); note = 'A journey holds up to five pets.'; } }
      const sel = ['k', 'o', 'p'].filter(k => x[k]).map(k => '[data-j="' + x.j + '"][data-' + k + '="' + CSS.escape(x[k]) + '"]')[0];
      keep(); drawJourneys(); if (note) { $('msg').textContent = note; note = ''; } const f = document.querySelector(sel); if (f) f.focus({ preventScroll: true });
    });
    $('journeys').addEventListener('submit', e => { e.preventDefault(); const f = e.target, j = J(f.dataset.add), t = f.elements.t.value.trim(); if (!j || !t) return; j.own.push({ id: S.newId(), t, d: f.elements.d.value, done: false }); keep(); drawJourneys(); });
    $('journeys').addEventListener('click', e => {
      const b = e.target, x = b.dataset;
      if (x.x) { const j = J(x.j); j.own = j.own.filter(t => t.id !== x.x); keep(); drawJourneys(); }
      if (x.del) sure(b, 'Press again to delete', () => { data.journeys = data.journeys.filter(j => j.id !== x.del); keep(); drawJourneys(); });
      if (x.ics) { const j = J(x.ics); file('noevapet-' + (j.v.from + '-' + j.v.to).toLowerCase() + '.ics', S.ics(j, S.view(j, data.pets, now), now), 'text/calendar'); }
    });
  }

  // The private draft runs in a frame where only its own download function works; the website uses a normal download.
  const inFrame = window.claude && window.claude.use, saver = inFrame ? window.claude.use('downloads') : null;
  async function file(name, body, type) {
    try {
      if (inFrame) { const d = await saver; if (!d) throw 0; await d.save({ filename: name, data: new Blob([body], { type }) }); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
    } catch (_) { $('msg').textContent = 'The file was not saved.'; }
  }
  const draw = () => { drawPets(); drawJourneys(); };
  $('dl').onclick = () => file('noevapet-my-data.json', JSON.stringify(data, null, 2), 'application/json');
  $('up').onclick = () => $('file').click();
  $('file').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const raw = JSON.parse(await f.text()); if (!raw || !Array.isArray(raw.pets) || !Array.isArray(raw.journeys)) throw 0;
      const x = S.clean(raw), add = k => { x[k].forEach(n => { const i = data[k].findIndex(o => o.id === n.id); if (i < 0) data[k].push(n); else data[k][i] = n; }); };
      add('pets'); add('journeys'); if (keep()) $('msg').textContent = 'Restored ' + x.pets.length + (x.pets.length === 1 ? ' pet' : ' pets') + ' and ' + x.journeys.length + (x.journeys.length === 1 ? ' journey.' : ' journeys.'); draw();
    } catch (_) { $('msg').textContent = 'This file is not a NoevaPet copy. Nothing was changed.'; }
  };
  $('wipe').onclick = e => sure(e.target, 'Press again to delete everything', () => { const ok = S.clear(); if (ok) data = S.clean(null); delete e.target.dataset.sure; e.target.textContent = 'Delete everything'; draw(); $('msg').textContent = ok ? 'All pets and journeys are deleted from this browser.' : 'This browser did not delete the data. Clear this site’s data in the browser settings.'; });
  addEventListener('storage', () => { data = S.load(); draw(); });
  draw();
}
