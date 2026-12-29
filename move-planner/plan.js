// Pure logic: dates, eligibility and costs. No page access, so it can be tested on its own.
(function (root, make) {
  if (typeof module === 'object') module.exports = make(require('./data.js')); else root.MovePlan = make(root.MOVE_DATA);
})(typeof self !== 'undefined' ? self : this, function (data) {
  const DAY = 864e5;
  const parse = d => { const t = /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? Date.parse(d + 'T00:00:00Z') : NaN; return isNaN(t) ? null : t; };
  const iso = t => new Date(t).toISOString().slice(0, 10);
  const addDays = (d, n) => iso(parse(d) + n * DAY);
  // A missing day (30 February) rolls into the next month, which is the cautious direction.
  const addMonths = (d, n) => { const x = new Date(parse(d)); return iso(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + n, x.getUTCDate())); };
  const later = (a, b) => (a > b ? a : b);
  const latestSample = arrival => { let d = addDays(arrival, -85); while (addMonths(d, 3) > arrival) d = addDays(d, -1); return d; };

  // Turns the form answers into facts the rules can use.
  function facts(input, today) {
    const f = Object.assign({}, input);
    // A vaccination counts only if the chip was there first and the date is known and not in the future.
    f.rabiesOk = !!(f.chip && f.rabies && parse(f.rabiesDate) !== null && f.rabiesDate <= today);
    f.bloodOk = !!(f.route === 'lk-gb' && f.rabiesOk && f.blood && parse(f.bloodDate) !== null && f.bloodDate <= today && f.bloodDate >= addDays(f.rabiesDate, 30));
    f.pets = Math.min(5, Math.max(1, Math.round(+f.pets) || 1));
    return f;
  }

  function dates(input, today) {
    const f = facts(input, today), vacc = f.rabiesOk ? f.rabiesDate : today;
    let earliest = today;
    if (f.route === 'de-gb') earliest = later(earliest, addDays(vacc, 22));
    if (f.route === 'lk-gb') earliest = later(earliest, addMonths(f.bloodOk ? f.bloodDate : later(today, addDays(vacc, 30)), 3));
    if (f.route !== 'gb-ca' && f.species === 'dog') earliest = later(earliest, addDays(today, 1));
    const arrival = parse(f.arrival) === null ? null : f.arrival;
    return { earliest, arrival, feasible: arrival !== null && arrival >= earliest };
  }

  // Situations this planner must not price or schedule as an ordinary pet move.
  function blockers(input) {
    const out = [];
    if (input.age === 'young') out.push('Your pet is under 3 months old. Young animals have separate rules that this planner does not cover yet.');
    if (input.ownership) out.push('Your pet is being sold, rehomed or adopted. That counts as a commercial move, with different papers and checks.');
    if (input.apart && input.route !== 'gb-ca') out.push('You travel more than 5 days before or after your pet. Great Britain then applies its commercial import rules.');
    if (input.banned) out.push('Your dog may be a restricted breed. Great Britain and some Canadian provinces ban certain types, so check with the authority before anything else.');
    return out;
  }

  function verdict(input, today) {
    const f = facts(input, today), dog = f.species === 'dog';
    if (blockers(f).length) return { level: 'stop', title: 'Get official advice first', text: 'Your answers fall outside an ordinary pet move, so we show no cost or dates.' };
    if (f.route === 'de-gb') return f.driving || f.canDrive
      ? { level: 'yes', title: 'Yes, you can do this yourself', text: 'Your ' + f.species + ' travels in your own car, by ferry or through the tunnel. Your vet handles most of the paperwork.' }
      : { level: 'part', title: 'Not without a car', text: 'Pets cannot fly into Great Britain in the cabin, so without a car a road mover is the simpler choice.' };
    if (f.route === 'gb-ca') {
      if (f.size === 'cargo' || (f.size === 'hold' && f.snub && dog)) return { level: 'part', title: 'Partly, but you need air cargo', text: 'Air Canada’s hold does not take ' + (f.size === 'cargo' ? 'pets over 45 kg including the crate' : 'short-nosed dogs') + '. Compare a cargo quote with a mover.' };
      return { level: 'yes', title: 'Often yes, if you fly together', text: 'Canada’s rules are light for vaccinated pets from the UK. The airline is the hard part: it must confirm a place for your ' + f.species + ' on your flight.' };
    }
    return { level: 'part', title: 'Only part of it', text: 'You can manage the vet steps yourself. Pets must enter as air cargo at Heathrow and you must appoint a UK customs agent, so most owners will want a mover for the flight.' };
  }

  function steps(input, today) {
    const f = facts(input, today), a = parse(f.arrival) === null ? null : f.arrival;
    if (!a || blockers(f).length) return [];
    const dog = f.species === 'dog', gb = f.route !== 'gb-ca', out = [];
    const add = (from, to, title, text, source, done) => out.push({ from, to, title, text, source, done: !!done });
    const lastSample = f.route === 'lk-gb' ? latestSample(a) : null;
    const lastRabies = f.route === 'lk-gb' ? addDays(lastSample, -30) : f.route === 'de-gb' ? addDays(a, -22) : addDays(a, -4);
    add(null, f.rabiesOk ? f.rabiesDate : lastRabies, 'Microchip, then rabies vaccination',
      f.rabiesOk ? 'Done. Keep boosters up to date: a gap means starting again.'
        : f.route === 'gb-ca' ? 'Have the certificate written in English or French. The Canadian policy names no waiting time, but do not leave it this late.'
        : 'The chip goes in first or on the same visit. ' + (f.route === 'de-gb' ? 'Then wait at least 21 full days. Some vaccines need longer, so ask your vet.' : 'The blood test can follow after 30 days.'),
      gb ? 'gbRabies' : 'cfia', f.rabiesOk);
    if (f.route === 'lk-gb') {
      add(null, f.bloodOk ? f.bloodDate : lastSample, 'Rabies blood sample', f.bloodOk ? 'Done. Keep the laboratory report.' : 'At least 30 days after the vaccination, sent to an EU-approved laboratory. The result must be 0.5 IU/ml or more. Then wait 3 months from the sample date.', 'gbBlood', f.bloodOk);
      add(null, addDays(a, -28), 'Export permit and cargo booking', 'Ask Sri Lanka’s animal health department (DAPH) for the current steps. Book cargo space, a crate and a UK customs agent.', 'daph');
    }
    if (f.route === 'de-gb') add(null, addDays(a, -22), 'EU pet passport', f.passport ? 'You have one. Check that chip number and vaccination are entered.' : 'Your vet issues it and enters the chip and the vaccination.', 'gbDoc', f.passport);
    if (f.route === 'gb-ca') add(null, addDays(a, -30), 'Ask the airline for a pet place', 'Do this before you pay for your own ticket. Ask about UK departures, your aircraft, crate size and the season.', 'aircanada');
    if (gb) add(null, addDays(a, -14), 'Apply for transfer of residence relief', 'Pets moved for private reasons can qualify. Apply before your belongings leave. The general rule asks for 12 months lived outside the UK.', 'tor');
    if (f.route === 'lk-gb') add(addDays(a, -10), a, 'Great Britain pet health certificate', 'An official vet signs it. Your pet must arrive within 10 days of the issue date.', 'gbCert');
    if (f.route === 'gb-ca') add(addDays(a, -3), a, 'Vet check before the flight', 'The UK export certificate asks for an examination within 72 hours of departure.', 'ehc');
    if (gb && dog) add(addDays(a, -5), addDays(a, -1), 'Tapeworm treatment', 'A vet gives it and records date and time, at least 24 hours and no more than 120 hours before arrival.', 'gbWorm');
    add(a, a, 'Arrival in ' + data.routes[f.route].to, f.route === 'de-gb' ? 'Arrive at the terminal at least 90 minutes early for the pet check. Carry a signed statement that you are not selling or giving away your pet.'
      : f.route === 'gb-ca' ? 'Show the rabies certificate and pay the inspection fee at the border.'
      : 'Pets are usually ready 2 to 4 hours after landing. Carry a signed statement that you are not selling or giving away your pet.', f.route === 'de-gb' ? 'leshuttleRules' : f.route === 'gb-ca' ? 'cbsa' : 'harc');
    return out.map((s, i) => Object.assign(s, { i })).sort((x, y) => (x.from || x.to).localeCompare(y.from || y.to) || x.i - y.i);
  }

  const convert = (n, from, to) => n / data.rates[from] * data.rates[to];

  // quotes: { itemId: number in display currency }. A person's own figure always replaces the published one.
  function costs(input, today, display, quotes) {
    const f = facts(input, today), q = quotes || {};
    if (blockers(f).length) return null;
    const rows = data.routes[f.route].items.filter(i => !i.when || i.when(f)).map(i => {
      const p = typeof i.price === 'function' ? i.price(f) : i.price;
      const row = { id: i.id, part: i.part, label: i.label, note: typeof i.note === 'function' ? i.note(f) : i.note, sources: [i.source, i.source2].filter(Boolean), min: null, max: null, kind: 'missing' };
      const own = q[i.id];
      if (typeof own === 'number' && isFinite(own) && own >= 0) return Object.assign(row, { min: own, max: own, kind: 'own' });
      if (!p) return row;
      const n = i.per === 'pet' ? f.pets : 1, more = i.extra ? f.pets - 1 : 0;
      row.kind = 'published';
      row.min = convert(p.min * n + more * (i.extra ? i.extra.min : 0), p.cur, display);
      row.max = p.max === null ? null : convert(p.max * n + more * (i.extra ? i.extra.max : 0), p.cur, display);
      return row;
    });
    const sum = part => {
      const r = rows.filter(x => x.part === part), known = r.filter(x => x.kind !== 'missing');
      return { min: known.reduce((t, x) => t + x.min, 0), max: known.some(x => x.max === null) ? null : known.reduce((t, x) => t + x.max, 0), known: known.length, missing: r.filter(x => x.kind === 'missing').map(x => x.label) };
    };
    return { rows, both: sum('both'), diy: sum('diy'), pro: sum('pro') };
  }

  return { facts, dates, blockers, verdict, steps, costs, convert, addDays, addMonths, latestSample };
});
