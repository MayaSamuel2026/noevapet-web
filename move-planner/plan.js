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

  // Days and months both count: the EU asks for 90 days before the certificate, Great Britain and Your Europe for 3 months.
  const afterSample = d => later(addMonths(d, 3), addDays(d, 90));
  const latestSample = arrival => { let d = addDays(arrival, -85); while (afterSample(d) > arrival) d = addDays(d, -1); return d; };

  // The entry rule for a pair of countries, or null when we have not checked the destination.
  // doc: 'passport' means a pet passport is accepted from this origin; 'cert' means a health certificate is needed.
  function ruleFor(from, to, species) {
    const r = baseRule(from, to, species);
    return r && Object.assign({ rabies: true }, r);
  }
  function baseRule(from, to, species) {
    if (from === to) return null;
    const euFrom = data.eu.has(from), pass = euFrom || data.passport.has(from);
    if (to === 'GB') return { set: 'gb', doc: pass ? 'passport' : 'cert', blood: !pass && !data.gbListed.has(from), worm: !data.wormFree.has(from) };
    if (data.eu.has(to)) return { set: 'eu', doc: pass ? 'passport' : 'cert', blood: !pass && !data.euListed.has(from), worm: ['FI', 'IE', 'MT'].includes(to) && !data.wormFree.has(from) };
    if (to === 'CH') { const p = pass || data.euTerritory.has(from); return { set: 'ch', doc: p ? 'passport' : 'cert', blood: !p && !data.euListed.has(from), worm: false }; }
    if (to === 'CA') return { set: 'ca', doc: 'cert', blood: false, worm: false };
    if (to === 'US' && !data.usTerritory.has(from)) { const high = species !== 'cat' && data.usHigh.has(from); return { set: 'us', doc: 'form', rabies: high, blood: high, worm: false }; }
    return null;
  }
  const routeOf = (from, to) => { const k = (from + '-' + to).toLowerCase(); return data.routes[k] ? k : null; };
  // full: rules, dates and prices checked. rules: rules checked. open: nothing checked. same: no border.
  const coverage = (from, to) => from === to ? 'same' : routeOf(from, to) ? 'full' : ruleFor(from, to) ? 'rules' : 'open';

  // Turns the form answers into facts the rules can use.
  function facts(input, today) {
    const f = Object.assign({}, input);
    f.route = routeOf(f.from, f.to); f.rule = ruleFor(f.from, f.to, f.species); f.cover = coverage(f.from, f.to);
    // A vaccination counts only if the chip was there first and the date is known and not in the future.
    f.rabiesOk = !!(f.chip && f.rabies && parse(f.rabiesDate) !== null && f.rabiesDate <= today);
    f.bloodOk = !!(f.rule && f.rule.blood && f.rabiesOk && f.blood && parse(f.bloodDate) !== null && f.bloodDate <= today && f.bloodDate >= addDays(f.rabiesDate, 30));
    f.pets = Math.min(5, Math.max(1, Math.round(+f.pets) || 1));
    return f;
  }

  // Dates exist only where the authority states the waiting times.
  function dates(input, today) {
    const f = facts(input, today), r = f.rule, vacc = f.rabiesOk ? f.rabiesDate : today;
    const arrival = parse(f.arrival) === null ? null : f.arrival;
    if (!r || (r.set === 'ch' && r.blood)) return { known: false, earliest: null, arrival, feasible: false };
    let earliest = today;
    if (['gb', 'eu', 'ch'].includes(r.set)) earliest = later(earliest, addDays(vacc, 22));
    if (r.blood) earliest = later(earliest, (r.set === 'us' ? d => addDays(d, 28) : afterSample)(f.bloodOk ? f.bloodDate : later(today, addDays(vacc, 30))));
    if (r.worm && f.species === 'dog') earliest = later(earliest, addDays(today, 1));
    return { known: true, earliest, arrival, feasible: arrival !== null && arrival >= earliest };
  }

  // Situations this planner must not price or schedule as an ordinary pet move.
  function blockers(input) {
    const out = [], r = ruleFor(input.from, input.to, input.species), under7 = input.age === 'm3' || input.age === 'm6';
    if (input.age === 'young') out.push('Your pet is under 3 months old. Young animals have separate rules that this planner does not cover yet.');
    if (input.ownership) out.push('Your pet is being sold, rehomed or adopted. That often counts as a commercial move, with different papers and checks.');
    if (input.apart && r && ['gb', 'eu', 'ch'].includes(r.set)) out.push('You travel more than 5 days before or after your pet. The destination then stops treating this as a private pet move.');
    if (input.banned) out.push('Your dog may be a restricted breed. Many countries and some regions ban certain types, so check with the authority before anything else.');
    if (r && r.set === 'ch' && r.blood && under7) out.push('Switzerland does not admit dogs and cats under seven months old from countries with a high rabies risk.');
    if (r && r.set === 'us' && input.species !== 'cat' && input.age === 'm3') out.push('Dogs must be at least 6 months old to enter the USA.');
    return out;
  }

  function verdict(input, today) {
    const f = facts(input, today), dog = f.species === 'dog';
    if (f.cover === 'same') return { level: 'stop', title: 'Choose two different countries', text: 'This planner covers moves across a border.' };
    if (blockers(f).length) return { level: 'stop', title: 'Get official advice first', text: 'Your answers fall outside an ordinary pet move, so we show no cost or dates.' };
    if (f.cover === 'open') return { level: 'open', title: 'We have not checked this country yet', text: 'We show no rules, dates or prices for it, because a wrong rule can leave a pet refused or in quarantine. You can still use the quote brief and compare your own prices below.' };
    if (f.cover === 'rules') return { level: 'part', title: f.rule.blood ? 'Possible, but plan well ahead' : 'The entry rules are manageable', text: (f.rule.blood ? (f.rule.set === 'us' ? 'Dogs from this origin need a rabies blood test and a booked animal care facility at the airport of arrival. ' : 'Pets from this origin need a rabies blood test and a long wait. ') : f.rule.set === 'us' ? 'The national rules for this move are light. ' : 'Your vet can handle the main steps. ') + 'We have checked the entry rules but not the transport prices, so we cannot say yet whether doing it yourself pays off.' + (f.to === 'GB' ? ' Pets on commercial flights into Great Britain normally travel as cargo.' : '') };
    if (f.route === 'de-gb') return f.driving || f.canDrive
      ? { level: 'yes', title: 'Yes, you can do this yourself', text: 'Your ' + f.species + ' travels in your own car, by ferry or through the tunnel. Your vet handles most of the paperwork.' }
      : { level: 'part', title: 'Not without a car', text: 'Pets normally enter Great Britain by air only as cargo, so without a car a road mover is the simpler choice.' };
    if (f.route === 'gb-ca') {
      if (f.size === 'cargo' || (f.size === 'hold' && f.snub && dog)) return { level: 'part', title: 'Partly, but you need air cargo', text: 'Air Canada’s hold does not take ' + (f.size === 'cargo' ? 'pets over 45 kg including the crate' : 'short-nosed dogs') + '. Compare a cargo quote with a mover.' };
      return { level: 'yes', title: 'Often yes, if you fly together', text: 'Canada’s rules are light for vaccinated pets from the UK. The airline is the hard part: it must confirm a place for your ' + f.species + ' on your flight.' };
    }
    return { level: 'part', title: 'Only part of it', text: 'You can manage the vet steps yourself. Pets must enter as air cargo at Heathrow and you must appoint a UK customs agent, so most owners will want a mover for the flight.' };
  }

  function steps(input, today) {
    const f = facts(input, today), r = f.rule, known = dates(f, today).known, a = parse(f.arrival) === null ? null : f.arrival;
    if (!r || (known && !a) || blockers(f).length) return [];
    const dog = f.species === 'dog', out = [], gb = r.set === 'gb', ca = r.set === 'ca', ch = r.set === 'ch', us = r.set === 'us';
    const at = n => known ? addDays(a, n) : null;
    const add = (from, to, title, text, source, done) => out.push({ from, to, title, text, source, done: !!done });
    const lastSample = known && r.blood ? (us ? at(-28) : latestSample(a)) : null;
    const main = us ? 'usHigh' : gb ? 'gbRabies' : ca ? 'cfia' : ch ? 'chRules' : 'euTravel';
    if (r.rabies) add(null, f.rabiesOk ? f.rabiesDate : !known ? null : r.blood ? addDays(lastSample, -30) : at(ca ? -4 : -22), 'Microchip, then rabies vaccination',
      f.rabiesOk ? 'Done. Keep boosters up to date: a gap means starting again.'
        : ca ? 'Have the certificate written in English or French. The Canadian policy names no waiting time, but do not leave it this late.'
        : 'The chip goes in first or on the same visit. ' + (r.blood ? 'The blood test can follow after 30 days.' : 'Then wait at least 21 full days. Some vaccines need longer, so ask your vet.'), main, f.rabiesOk);
    if (r.blood) add(null, f.bloodOk ? f.bloodDate : lastSample, 'Rabies blood test',
      ch ? 'A designated laboratory must do it. The Swiss page says long waiting times apply but gives no number, so we show no dates. Ask the authority before you book.'
        : f.bloodOk ? 'Done. Keep the laboratory report.' : us ? 'Sample at least 30 days after the first valid vaccination and at least 28 days before entry, sent to a CDC-approved laboratory. Without a valid result the dog must stay 28 days in quarantine.' : 'Sample at least 30 days after the vaccination, sent to an EU-approved laboratory. The result must be 0.5 IU/ml or more. Then wait ' + (gb ? '3 months from the sample date.' : 'at least 90 days before the health certificate is issued.'), us ? 'usHigh' : gb ? 'gbBlood' : ch ? 'chRules' : 'euEntry', f.bloodOk);
    if (ch && r.blood) add(null, null, 'Swiss import permit for direct flights', 'Pets from high-risk countries that fly straight to Switzerland need a permit from the veterinary office.', 'chRules');
    if (f.route === 'lk-gb') add(null, at(-28), 'Export permit and cargo booking', 'Ask Sri Lanka’s animal health department (DAPH) for the current steps. Book cargo space, a crate and a UK customs agent.', 'daph');
    else if (f.route === 'gb-ca') add(null, at(-30), 'Ask the airline for a pet place', 'Do this before you pay for your own ticket. Ask about UK departures, your aircraft, crate size and the season.', 'aircanada');
    if (f.cover === 'rules' && gb) add(null, at(-30), 'Book an approved way in', 'Only certain routes and companies may bring pets in, except from Ireland. Ask the carrier for a pet place before you book your own ticket.', 'gbRoutes');
    if (r.doc === 'passport') add(null, at(-22), 'Pet passport', f.passport ? 'You have one. Check that chip number and vaccination are entered.' : 'An authorised vet issues it and enters the chip and the vaccination.', gb ? 'gbDoc' : ch ? 'chRules' : 'euTravel', f.passport);
    if (gb) add(null, at(-14), 'Apply for transfer of residence relief', 'Pets moved for private reasons can qualify. Apply before your belongings leave. The general rule asks for 12 months lived outside the UK.', 'tor');
    if (gb && r.doc === 'cert') add(at(-10), at(0), 'Great Britain pet health certificate', 'An official vet signs it. Your pet must arrive within 10 days of the issue date.', 'gbCert');
    if (gb && f.from === 'AU' && !dog) add(null, at(-10), 'Hendra virus certificate', 'Cats from Australia need an official certificate that they had no exposure in the 60 days before leaving.', 'gbDoc');
    if (gb && f.from === 'MY') add(at(-10), at(0), 'Nipah virus test and certificate', 'Pets from Peninsular Malaysia need official proof of no contact with pigs for 60 days and a negative blood test no more than 10 days before departure.', 'gbDoc');
    if (r.set === 'eu' && r.doc === 'cert') add(at(-10), at(0), 'EU animal health certificate', 'An official vet in the country you leave signs it, no more than 10 days before the check on arrival.', 'euEntry');
    if (ch && r.doc === 'cert') add(null, null, 'Health certificate for Switzerland', 'The authorities of the country you leave issue it. A pet that already has a valid Swiss or EU pet passport may not need one.', 'chRules');
    if (us) {
      if (dog && !r.blood) add(null, at(-3), 'Microchip and CDC dog form', 'The dog needs a microchip that a universal scanner can read. Fill in the free online form and keep the receipt. The receipt lasts 6 months. The CDC asks for no rabies proof from this origin, but your state or airline may.', 'usLow');
      if (r.blood) {
        add(null, at(-28), 'Reserve the animal care facility', 'The dog must fly to the US airport where a CDC-registered facility has confirmed a place. It is examined and vaccinated again there.', 'usHigh');
        add(at(-30), at(0), 'Vaccination certificate for the CDC', 'A vet fills in the Certification of Foreign Rabies Vaccination and Microchip and an official government vet endorses it, no more than 30 days before travel.', 'usHigh');
        add(null, at(-3), 'CDC dog form', 'Fill in the free online form for each dog. The airport must match your facility booking.', 'usHigh');
      }
      if (dog) add(at(-5), at(0), 'Screwworm check, if your country is affected', 'The US farm department wants an official vet to inspect dogs from affected countries within 5 days before they leave. Open its page to see whether yours is on the list. We have not checked each country.', 'usda');
      add(null, at(-14), 'Ask your state and airline', 'States and airlines can ask for a health certificate or rabies vaccination. Hawaii and Guam have their own quarantine rules, which this plan does not cover.', dog ? 'usCats' : 'usdaCats');
    }
    if (f.route === 'gb-ca') add(at(-3), at(0), 'Vet check before the flight', 'The UK export certificate asks for an examination within 72 hours of departure.', 'ehc');
    if (f.cover === 'rules' && ca) add(null, at(-14), 'Rabies certificate and export papers', 'A vet’s certificate in English or French must identify the pet and show that its rabies vaccination is valid. The country you leave may ask for its own export papers.', 'cfia');
    if (r.worm && dog) add(at(-5), at(-1), 'Tapeworm treatment', 'A vet gives it and records date and time, at least 24 hours and no more than 120 hours before arrival.', gb ? 'gbWorm' : 'euEntry');
    add(at(0), at(0), 'Arrival', f.route === 'de-gb' ? 'Arrive at the terminal at least 90 minutes early for the pet check. Carry a signed statement that you are not selling or giving away your pet.'
      : f.route === 'lk-gb' ? 'Pets are usually ready 2 to 4 hours after landing. Carry a signed statement that you are not selling or giving away your pet.'
      : gb ? 'Carry the papers and a signed statement that you are not selling or giving away your pet.'
      : ca ? 'Show the rabies certificate at the border.' + (f.from === 'US' ? '' : ' An inspection fee applies.')
      : ch ? (r.doc === 'passport' ? 'Carry the pet passport. Not every border crossing accepts pets, and dogs with docked ears or tails may not enter.' : 'Take your pet to the red customs exit. Dogs with docked ears or tails may not enter.')
      : us ? 'Your pet is inspected and must look healthy.' + (r.blood ? ' The facility collects it before any onward travel.' : '')
      : r.doc === 'passport' ? 'Carry the pet passport.' + (data.eu.has(f.from) ? '' : ' Your pet is still checked at entry.') : 'Enter through a designated travellers’ point of entry and show the papers there.',
      f.route === 'de-gb' ? 'leshuttleRules' : f.route === 'lk-gb' ? 'harc' : gb ? 'gbCarrier' : ca ? 'cbsa' : ch ? 'chRules' : us ? (r.blood ? 'usHigh' : dog ? 'usLow' : 'usCats') : 'euEntry');
    return known ? out.map((s, i) => Object.assign(s, { i })).sort((x, y) => (x.from || x.to || a).localeCompare(y.from || y.to || a) || x.i - y.i) : out;
  }

  const convert = (n, from, to) => n / data.rates[from] * data.rates[to];

  // quotes: { itemId: number in display currency }. A person's own figure always replaces the published one.
  function costs(input, today, display, quotes) {
    const f = facts(input, today), q = quotes || {};
    if (f.cover === 'same' || blockers(f).length) return null;
    const rows = (f.route ? data.routes[f.route].items : data.general).filter(i => !i.when || i.when(f)).map(i => {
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

  return { ruleFor, routeOf, coverage, facts, dates, blockers, verdict, steps, costs, convert, addDays, addMonths, latestSample };
});
