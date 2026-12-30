// Pure logic: dates, eligibility and costs. No page access, so it can be tested on its own.
(function (root, make) {
  if (typeof module === 'object') module.exports = make(require('./data.js')); else root.MovePlan = make(root.MOVE_DATA);
})(typeof self !== 'undefined' ? self : this, function (data) {
  const DAY = 864e5;
  const parse = d => { const t = /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? Date.parse(d + 'T00:00:00Z') : NaN; return isNaN(t) || new Date(t).toISOString().slice(0, 10) !== d ? null : t; };
  const iso = t => new Date(t).toISOString().slice(0, 10);
  const addDays = (d, n) => iso(parse(d) + n * DAY);
  // A missing day (30 February) rolls into the next month, which is the cautious direction.
  const addMonths = (d, n) => { const x = new Date(parse(d)); return iso(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + n, x.getUTCDate())); };
  // Last day that is still n full months before d.
  const monthsBefore = (d, n) => { let x = addMonths(d, -n); while (addMonths(x, n) > d) x = addDays(x, -1); return x; };
  const later = (a, b) => (a > b ? a : b);

  // Days and months both count: the EU asks for 90 days before the certificate, Great Britain and Your Europe for 3 months.
  const afterSample = d => later(addMonths(d, 3), addDays(d, 90));
  // The wait ends when the certificate is signed (EU, Switzerland) or the journey starts (Great Britain), so arrival is a day later at the earliest.
  const latestSample = arrival => { let d = addDays(arrival, -85); while (addDays(afterSample(d), 1) > arrival) d = addDays(d, -1); return d; };

  // The entry rule for a pair of countries, or null when we have not checked the destination.
  // doc: 'passport' means a pet passport is accepted from this origin; 'cert' means a health certificate is needed.
  function ruleFor(from, to, species) {
    const r = baseRule(from, to, species);
    return r && Object.assign({ rabies: true }, r);
  }
  function baseRule(from, to, species) {
    if (from === to) return null;
    const euFrom = data.eu.has(from), pass = euFrom || data.passport.has(from);
    if (to === 'GB') return { set: 'gb', doc: pass || data.euTerritory.has(from) || from === 'BL' ? 'passport' : 'cert', blood: !pass && !data.gbListed.has(from), worm: !data.wormFree.has(from) };
    if (data.eu.has(to)) return { set: 'eu', doc: pass ? 'passport' : 'cert', blood: !pass && !data.euListed.has(from), worm: ['FI', 'IE', 'MT'].includes(to) && !data.wormFree.has(from) };
    if (to === 'CH') { const p = pass || data.euTerritory.has(from); return { set: 'ch', doc: p ? 'passport' : 'cert', blood: !p && !data.euListed.has(from), worm: false }; }
    if (to === 'AU' || to === 'NZ') {
      const groups = to === 'AU' ? data.auGroup : data.nzGroup, group = +Object.keys(groups).find(g => groups[g].has(from)) || 0, s = to.toLowerCase();
      if (to === 'AU' && (from === 'NF' || from === 'CC')) return null; // own rules, not read
      return { set: s, group, refused: !group, noCert: to === 'AU' && data.auNoCert.has(from), doc: 'cert', rabies: group === 3, blood: group === 3, worm: false };
    }
    if (to === 'LK') return { set: 'lk', unsure: true, doc: 'cert', blood: false, worm: false };
    if (to === 'CA') return { set: 'ca', doc: 'cert', blood: false, worm: false };
    if (to === 'US' && !data.usTerritory.has(from)) { const high = species !== 'cat' && data.usHigh.has(from); return { set: 'us', doc: 'form', rabies: high, blood: high, worm: false }; }
    return null;
  }
  const routeOf = (from, to) => { const k = (from + '-' + to).toLowerCase(); return data.routes[k] ? k : null; };
  const priced = (from, to) => !!(data.moverPrice(from, to) || data.flight(from, to));
  // full: rules, dates and prices checked. prices: rules and some prices. rules: rules only. unsure: official pages disagree.
  // refused: the destination takes no pets directly from there. open: rules not checked. same: no border.
  function coverage(from, to, species) {
    const r = ruleFor(from, to, species);
    return from === to ? 'same' : routeOf(from, to) ? 'full' : !r ? 'open' : r.refused ? 'refused' : r.unsure ? 'unsure' : priced(from, to) ? 'prices' : 'rules';
  }

  const south = r => !!r && (r.set === 'au' || r.set === 'nz');

  // Turns the form answers into facts the rules can use.
  function facts(input, today) {
    const f = Object.assign({}, input);
    f.route = routeOf(f.from, f.to); f.rule = ruleFor(f.from, f.to, f.species); f.cover = coverage(f.from, f.to, f.species);
    // A vaccination counts only if the chip was there first and the date is known and not in the future.
    f.rabiesOk = !!(f.chip && f.rabies && parse(f.rabiesDate) !== null && f.rabiesDate <= today);
    f.bloodOk = !!(f.rule && f.rule.blood && f.rabiesOk && f.blood && parse(f.bloodDate) !== null && f.bloodDate <= today && f.bloodDate >= addDays(f.rabiesDate, south(f.rule) ? 21 : 30));
    // Australia and New Zealand accept a sample for 12 months only.
    if (f.bloodOk && south(f.rule)) f.bloodOk = (parse(f.arrival) === null ? today : f.arrival) <= addMonths(f.bloodDate, 12);
    f.km = f.km || 800;
    f.pets = Math.min(5, Math.max(1, Math.round(+f.pets) || 1));
    return f;
  }

  // Form values, by field id, as the facts the rules use.
  function answers(v) {
    const dog = v.species === 'dog';
    return { from: v.from, to: v.to, pair: v.from + '-' + v.to, route: routeOf(v.from, v.to), species: v.species, pets: +v.pets, age: v.age, arrival: v.arrival, chip: v.chip === 'yes', rabies: v.rabies === 'yes', rabiesDate: v.rabiesDate,
      passport: v.passport === 'yes', driving: v.drive === 'anyway', canDrive: v.drive !== 'no', km: Math.min(9999, Math.max(1, Math.round(+v.km) || 800)), size: v.size, blood: v.blood === 'yes', bloodDate: v.bloodDate,
      apart: !!v.apart, ownership: !!v.ownership, lived: !!v.thirdCountry, snub: dog && !!v.snub, banned: dog && !!v.banned };
  }

  // Dates exist only where the authority states the waiting times.
  function dates(input, today) {
    const f = facts(input, today), r = f.rule, vacc = f.rabiesOk ? f.rabiesDate : today;
    const arrival = parse(f.arrival) === null ? null : f.arrival;
    // A saved journey keeps the day it was made, so notice periods do not start again every day. Overdue steps are flagged on their own.
    const start = parse(input.start) !== null && input.start < today ? input.start : today;
    if (!r || r.refused || r.unsure || r.noCert || f.lived) return { known: false, earliest: null, arrival, feasible: false };
    let earliest = today;
    if (['gb', 'eu', 'ch'].includes(r.set)) earliest = later(earliest, addDays(vacc, 22));
    if (south(r)) {
      // Both authorities ask for the permit about 8 weeks ahead.
      if (r.group > 1) earliest = addDays(start, 56);
      if (r.group === 2) earliest = later(earliest, r.set === 'au' ? addDays(start, 180) : addMonths(start, 6));
      if (r.group === 3 && r.set === 'au') earliest = later(earliest, addDays(f.bloodOk ? f.bloodDate : later(today, addDays(vacc, 21)), 180));
      if (r.group === 3 && r.set === 'nz') earliest = later(earliest, later(addMonths(vacc, 6), addMonths(f.bloodOk ? f.bloodDate : today, 6)));
    } else if (r.blood) earliest = later(earliest, (r.set === 'us' ? d => addDays(d, 28) : d => addDays(afterSample(d), 1))(f.bloodOk ? f.bloodDate : later(today, addDays(vacc, 30))));
    if (r.set === 'ch' && r.blood) earliest = later(earliest, addDays(start, 21)); // notice for the permit
    if (r.worm && f.species === 'dog') earliest = later(earliest, addDays(start, 1));
    return { known: true, earliest, arrival, feasible: arrival !== null && arrival >= earliest };
  }

  // Situations this planner must not price or schedule as an ordinary pet move.
  function blockers(input) {
    const out = [], r = ruleFor(input.from, input.to, input.species), under7 = input.age === 'm3' || input.age === 'm6';
    if (input.age === 'young') out.push('Your pet is under 3 months old. Young animals have separate rules that this planner does not cover yet.');
    if (input.ownership) out.push('Your pet is being sold, rehomed or adopted. That often counts as a commercial move, with different papers and checks.');
    if (input.apart && r && ['gb', 'eu', 'ch'].includes(r.set)) out.push('You travel more than 5 days before or after your pet. The destination then stops treating this as a private pet move.');
    if (input.banned) out.push('Your dog may be a restricted breed. Many countries and some regions ban certain types, so check with the authority before anything else.');
    if (r && r.refused) out.push((r.set === 'au' ? 'Australia' : 'New Zealand') + ' does not list the country you leave among those it accepts pets from. The usual way is to live with your pet in an approved country first, for at least six months.');
    if (south(r) && ((r.group === 3 && input.age !== 'adult') || (r.group === 2 && input.age === 'm3'))) out.push('Your pet is too young for the vaccination, test and waiting times that ' + (r.set === 'au' ? 'Australia' : 'New Zealand') + ' sets.');
    if (r && r.set === 'ch' && r.blood && under7) out.push('Switzerland does not admit dogs and cats under seven months old from countries with a high rabies risk.');
    if (r && r.set === 'us' && input.species !== 'cat' && input.age === 'm3') out.push('Dogs must be at least 6 months old to enter the USA.');
    return out;
  }

  function verdict(input, today) {
    const f = facts(input, today), dog = f.species === 'dog';
    if (f.cover === 'same') return { level: 'stop', title: 'Choose two different countries', text: 'This planner covers moves across a border.' };
    if (f.cover === 'refused') return { level: 'stop', title: 'Not directly from this country', text: 'We show no cost or dates, because this move is not possible in one step.' };
    if (blockers(f).length) return { level: 'stop', title: 'Get official advice first', text: 'Your answers fall outside an ordinary pet move, so we show no cost or dates.' };
    if (f.cover === 'open') return { level: 'open', title: 'We have not checked this country yet', text: 'We show no rules or dates for it, because a wrong rule can leave a pet refused or in quarantine. ' + (priced(f.from, f.to) ? 'We did find a published mover price. ' : '') + 'You can still use the quote brief and compare your own prices below.' };
    if (f.cover === 'unsure') return { level: 'part', title: 'Possible, but get the rules in writing', text: 'Sri Lanka changed its rules in 2026, and some official pages still show older ones. We show the main steps without a calendar. Get the current conditions from its animal health department before you book.' };
    if (f.rule.noCert) return { level: 'part', title: 'Ask Australia before you do anything', text: 'Australia approves the country you leave, but its page names no agreed health certificate for it. Without one, your pet cannot travel directly from there. We show no dates until the authority confirms.' };
    if (south(f.rule)) {
      const land = f.rule.set === 'au' ? 'Australia' : 'New Zealand';
      return f.rule.group === 1
        ? { level: 'part', title: 'Yes, and without quarantine', text: 'Pets that qualify travel between Australia and New Zealand without an import permit. You need treatments, an official certificate and a flight as cargo.' }
        : { level: 'part', title: 'Possible, but start more than six months ahead', text: land + ' asks for a permit, ' + (f.rule.group === 3 ? 'a rabies blood test, ' : '') + 'a check of your pet’s identity months in advance and quarantine on arrival. You can do the vet steps and the permit yourself. The flight is cargo, so get a mover’s quote for that part.' };
    }
    if (data.land(f.from, f.to)) return f.canDrive
      ? { level: 'yes', title: 'Yes, you can do this yourself', text: 'Your ' + f.species + ' travels in your own car, with no sea crossing and no pet ticket. Your vet handles the paperwork.' }
      : { level: 'part', title: 'Yes, but the journey needs planning', text: 'The rules are easy. Without a car, ask the railway or an airline for a pet place before you book, or use a road mover.' };
    if (data.road(f.from, f.to) && !f.route) return f.driving || f.canDrive
      ? { level: 'yes', title: 'Yes, you can do this yourself', text: 'Your ' + f.species + ' travels in your own car, through the tunnel or by ferry. Your vet handles most of the paperwork.' }
      : { level: 'part', title: 'Harder without a car', text: f.to === 'GB' ? 'Pets normally enter Great Britain by air only as cargo, so without a car a road mover is the simpler choice.' : 'Without a car you need an airline that takes pets out of the UK, or a road mover.' };
    if (data.flight(f.from, f.to) && !f.rule.blood) return { level: 'part', title: 'Often yes, if you travel together', text: 'Your vet can handle the main steps. ' + 'The airline is the hard part: it' + ' must confirm a place for your ' + f.species + ' on your flight.' + (data.moverPrice(f.from, f.to) ? '' : ' We found no published mover price for this route, so ask for quotes before you compare.') };
    if (f.cover === 'rules' || f.cover === 'prices') return { level: 'part', title: f.rule.blood ? 'Possible, but plan well ahead' : 'The entry rules are manageable', text: (f.rule.blood ? (f.rule.set === 'us' ? 'Dogs from this origin need a rabies blood test and a booked animal care facility at the airport of arrival. ' : 'Pets from this origin need a rabies blood test and a long wait. ') : f.rule.set === 'us' ? 'The national rules for this move are light. ' : 'Your vet can handle the main steps. ') + '' + (f.cover === 'prices' ? 'We found a mover’s price but no price for doing the transport yourself, so ask for that before you decide.' : 'We have checked the entry rules but not the transport prices, so we cannot say yet whether doing it yourself pays off.') + (f.to === 'GB' ? ' Pets on commercial flights into Great Britain normally travel as cargo.' : '') };
    if (f.route === 'de-gb') return f.driving || f.canDrive
      ? { level: 'yes', title: 'Yes, you can do this yourself', text: 'Your ' + f.species + ' travels in your own car, by ferry or through the tunnel. Your vet handles most of the paperwork.' }
      : { level: 'part', title: 'Not without a car', text: 'Pets normally enter Great Britain by air only as cargo, so without a car a road mover is the simpler choice.' };
    if (f.route === 'gb-ca') {
      if (f.size === 'cargo' || (f.size === 'hold' && f.snub && dog)) return { level: 'part', title: 'Partly, but you need air cargo', text: 'Air Canada’s hold does not take ' + (f.size === 'cargo' ? 'pets over 45 kg including the crate' : 'short-nosed dogs') + '. Compare a cargo quote with a mover.' };
      return { level: 'yes', title: 'Often yes, if you fly together', text: 'Canada’s rules are light for vaccinated pets from the UK. The airline is the hard part: it must confirm a place for your ' + f.species + ' on your flight.' };
    }
    return { level: 'part', title: 'You can do part of it yourself', text: 'You can manage the vet steps yourself. Pets must enter as air cargo at Heathrow and you must appoint a UK customs agent, so most owners will want a mover for the flight.' };
  }

  function steps(input, today) {
    const f = facts(input, today), r = f.rule, known = dates(f, today).known, a = parse(f.arrival) === null ? null : f.arrival;
    if (!r || (known && !a) || blockers(f).length) return [];
    const dog = f.species === 'dog', out = [], gb = r.set === 'gb', ca = r.set === 'ca', ch = r.set === 'ch', us = r.set === 'us';
    if (r.noCert) return [{ from: null, to: null, title: 'Ask the Australian authority about a certificate', text: 'Ask in writing whether a health certificate now exists for the country you leave. If not, the usual way is to live with your pet for at least 180 days in an approved country that has one, and to meet that country’s conditions.', source: 'auCert', done: false }];
    if (south(r)) return known ? southSteps(f, today, a) : [];
    if (r.set === 'lk') return lankaSteps(dog);
    const at = n => known ? addDays(a, n) : null;
    const add = (from, to, title, text, source, done) => out.push({ from, to, title, text, source, done: !!done });
    const lastSample = known && r.blood ? (us ? at(-28) : latestSample(a)) : null;
    // First day an official vet can sign the certificate: in the last 10 days, but not before the sample is old enough.
    const sign = known && r.blood && !us ? later(at(-10), afterSample(f.bloodOk ? f.bloodDate : lastSample)) : at(-10), signTo = r.blood ? at(-1) : at(0);
    const main = us ? 'usHigh' : gb ? 'gbRabies' : ca ? 'cfia' : ch ? 'chRules' : 'euTravel';
    if (r.rabies) add(null, f.rabiesOk ? f.rabiesDate : !known ? null : r.blood ? addDays(lastSample, -30) : at(ca ? -4 : -22), 'Microchip, then rabies vaccination',
      f.rabiesOk ? 'Done. Keep boosters up to date: a gap means starting again.'
        : ca ? 'Have the certificate written in English or French. The Canadian policy names no waiting time, but do not leave it this late.'
        : 'The chip goes in first or on the same visit. ' + (r.blood ? 'The blood test can follow after 30 days.' : 'Then wait at least 21 full days. Some vaccines need longer, so ask your vet.'), main, f.rabiesOk);
    if (r.blood) add(null, f.bloodOk ? f.bloodDate : lastSample, 'Rabies blood test',
      f.bloodOk ? 'Done. Keep the laboratory report.' : us ? 'Sample at least 30 days after the first valid vaccination and at least 28 days before entry, sent to a CDC-approved laboratory. Without a valid result the dog must stay 28 days in quarantine.' : 'Sample at least 30 days after the vaccination, sent to an EU-approved laboratory. The result must be 0.5 IU/ml or more. Then wait ' + (gb ? '3 months from the sample date before you travel.' : ch ? 'at least 90 days, as Swiss law has said since 15 November 2026. The permit page still asks for 3 months, and the certificate form for 90 days before it is signed, so we count whichever is longest. The law waives the 90 days for a pet coming back, if its pet passport shows a passed test from before it left Switzerland, the EU, Iceland, Norway or Northern Ireland.' : 'at least 90 days: the health certificate cannot be signed earlier.') + ' This is the last possible day. Go a week or two earlier, because the laboratory, the signature, the official stamp and the journey take time.', us ? 'usHigh' : gb ? 'gbBlood' : ch ? 'chLaw' : 'euEntry', f.bloodOk);
    if (ch && r.blood) add(null, at(-21), 'Swiss import permit for direct flights', 'Pets from high-risk countries that fly straight to Switzerland with their owner need a permit from the veterinary office. Apply online at least 21 days ahead.', 'chPermit');
    if (f.route === 'lk-gb') add(null, at(-28), 'Export permit and cargo booking', 'Ask Sri Lanka’s animal health department (DAPH) for the current steps. Book cargo space, a crate and a UK customs agent.', 'daph');
    else if (f.route === 'gb-ca') add(null, at(-30), 'Ask the airline for a pet place', 'Do this before you pay for your own ticket. Ask about your aircraft, crate size and the season.', 'aircanada');
    if (!f.route && gb) add(null, at(-30), 'Book an approved way in', 'Only certain routes and companies may bring pets in, except from Ireland. Ask the carrier for a pet place before you book your own ticket.', 'gbRoutes');
    if (r.doc === 'passport') add(null, at(-22), 'Pet passport', f.passport ? 'You have one. Check that chip number and vaccination are entered.' : 'An authorised vet issues it and enters the chip and the vaccination.', gb ? 'gbDoc' : ch ? 'chRules' : 'euTravel', f.passport);
    if (gb) add(null, at(-14), 'Apply for transfer of residence relief', 'Pets moved for private reasons can qualify. Apply before your belongings leave. The general rule asks for 12 months lived outside the UK.', 'tor');
    if (gb && r.doc === 'cert') add(sign, signTo, 'Great Britain pet health certificate', 'An official vet signs it. Your pet must arrive within 10 days of the issue date.', 'gbCert');
    if (gb && f.from === 'AU' && !dog) add(null, at(-10), 'Hendra virus certificate', 'Cats from Australia need an official certificate that they had no exposure in the 60 days before leaving.', 'gbDoc');
    if (gb && f.from === 'MY') add(at(-10), at(0), 'Nipah virus test and certificate', 'Pets from Peninsular Malaysia need official proof of no contact with pigs for 60 days and a negative blood test no more than 10 days before departure.', 'gbDoc');
    if (r.set === 'eu' && r.doc === 'cert') add(sign, signTo, 'EU animal health certificate', 'An official vet in the country you leave signs it, no more than 10 days before the check on arrival.' + (r.blood ? ' The blood sample must be at least 90 days old on the day of the signature.' : ''), 'euEntry');
    if (ch && r.doc === 'cert') add(null, null, 'Health certificate for Switzerland', 'The authorities of the country you leave issue it. A pet that already has a valid Swiss or EU pet passport may not need one.', 'chRules');
    if (us) {
      if (dog && !r.blood) add(null, at(-3), 'Microchip and CDC dog form', 'The dog needs a microchip that a universal scanner can read. Fill in the free online form and keep the receipt. The receipt lasts 6 months. The CDC asks for no rabies proof from this origin, but your state or airline may.', 'usLow');
      if (r.blood) {
        add(null, at(-28), 'Reserve the animal care facility', 'The dog must fly to the US airport where a CDC-registered facility has confirmed a place. It is examined and vaccinated again there.', 'usHigh');
        add(at(-30), at(0), 'Vaccination certificate for the CDC', 'A vet fills in the Certification of Foreign Rabies Vaccination and Microchip and an official government vet endorses it, no more than 30 days before travel.', 'usHigh');
        add(null, at(-3), 'CDC dog form', 'Fill in the free online form for each dog. The airport must match your facility booking.', 'usHigh');
      }
      if (dog && data.screwworm.has(f.from)) add(at(-5), at(0), 'Screwworm check', 'Your country is on the US farm department’s list. An official vet must inspect the dog and certify it within 5 days before it leaves.', 'usWorm');
      if (dog && f.from === 'MX') add(at(-5), at(0), 'Screwworm certificate', 'A vet approved by Mexico’s animal health authority SENASICA must inspect the dog within 5 days before it leaves and sign a certificate that it is free of screwworm. Only approved vets count, so find one early.', 'usWormMx');
      if (dog && f.from === 'CL') add(at(-5), at(0), 'Screwworm check, only from Easter Island', 'The US list names Easter Island, not the rest of Chile. Dogs from there need an official vet’s inspection within 5 days before they leave.', 'usWorm');
      add(null, at(-14), 'Ask your state and airline', 'States and airlines can ask for a health certificate or rabies vaccination. Hawaii and Guam have their own quarantine rules, which this plan does not cover.', dog ? 'usCats' : 'usdaCats');
    }
    if (f.route === 'gb-ca') add(at(-3), at(0), 'Vet check before the flight', 'The UK export certificate asks for an examination within 72 hours of departure.', 'ehc');
    if (!f.route && ca) add(null, at(-14), 'Rabies certificate and export papers', 'A vet’s certificate in English or French must identify the pet and show that its rabies vaccination is valid. The country you leave may ask for its own export papers.', 'cfia');
    if (r.worm && dog) add(at(-5), at(-1), 'Tapeworm treatment', 'A vet gives it and records date and time, at least 24 hours and no more than 120 hours before arrival.', gb ? 'gbWorm' : 'euEntry');
    add(at(0), at(0), 'Arrival', f.route === 'de-gb' ? 'Arrive at the terminal at least 90 minutes early for the pet check. Carry a signed statement that you are not selling or giving away your pet.'
      : f.route === 'lk-gb' ? 'Pets are usually ready 2 to 4 hours after landing. Carry a signed statement that you are not selling or giving away your pet.'
      : gb ? 'Carry the papers and a signed statement that you are not selling or giving away your pet.'
      : ca ? 'Show the rabies certificate at the border.' + (f.from === 'US' ? '' : ' An inspection fee applies.')
      : ch ? (r.doc === 'passport' ? 'Carry the pet passport. Not every border crossing accepts pets.' : 'Direct flights must land in Zurich, Geneva or Basel, and pets sent as cargo only in Zurich or Geneva. Take your pet to the red customs exit.')
      : us ? 'Your pet is inspected and must look healthy.' + (r.blood ? ' The facility collects it before any onward travel.' : '')
      : r.doc === 'passport' ? 'Carry the pet passport.' + (data.eu.has(f.from) ? '' : ' Your pet is still checked at entry.') : 'Enter through a designated travellers’ point of entry and show the papers there.',
      f.route === 'de-gb' ? 'leshuttleRules' : f.route === 'lk-gb' ? 'harc' : gb ? 'gbCarrier' : ca ? 'cbsa' : ch ? 'chRules' : us ? (r.blood ? 'usHigh' : dog ? 'usLow' : 'usCats') : 'euEntry');
    if (ch && dog) {
      add(null, at(-30), 'Breed rules and docked dogs', 'Most cantons have their own rules for certain breeds, so ask the cantonal veterinary office. Dogs with docked tails or cropped ears may come only as part of your household move. Ask customs first.', 'chDocked');
      add(at(0), at(10), 'Swiss vet and dog register', 'Take the dog to a Swiss vet within 10 days of arrival. The vet registers it in the national AMICUS database.', 'chDogs');
    }
    return known ? byDate(out, a) : out;
  }

  const byDate = (out, a) => out.map((s, i) => Object.assign(s, { i })).sort((x, y) => (x.title === 'Rabies blood test' ? x.to : x.from || x.to || a).localeCompare(y.title === 'Rabies blood test' ? y.to : y.from || y.to || a) || x.i - y.i);

  function southSteps(f, today, a) {
    const r = f.rule, dog = f.species === 'dog', au = r.set === 'au', src = !au ? 'nzIhs' : r.group === 2 ? (dog ? 'au2Dog' : 'au2Cat') : 'au3', out = [];
    const at = n => addDays(a, n), add = (from, to, title, text, source, done) => out.push({ from, to, title, text, source: source || src, done: !!done });
    if (r.group === 1) {
      if (au) {
        add(at(-5), at(0), 'Parasite treatment, vet check and certificate', 'All within 5 days before export. Your pet must have lived only in New Zealand since birth or since arriving from Australia, or for at least 180 days.');
        add(null, at(-3), 'Tell the Australian authority', 'Give notice at least 3 days before arrival. Your pet flies as manifest cargo.');
      } else {
        add(null, at(-7), 'Tell the New Zealand authority', 'Give at least 5 working days’ notice with the application for a veterinary inspection. Your pet flies as manifest cargo to Auckland or Christchurch.');
        if (dog) add(at(-30), at(0), 'Tests for dogs', 'Within 30 days before the flight. Which tests apply depends on the country’s disease status, so go through the official standard with your vet.');
        add(at(-16), at(0), 'Flea and tick treatment', 'The last one within 16 days before the flight.' + (dog ? ' Dogs need two, the first at least 14 days before the babesia sample.' : ''));
        add(at(-30), at(0), 'Two worm treatments', 'The first within 30 days before the flight, the second at least 14 days later and within the last 5 days.');
        add(at(-2), at(0), 'Vet check and certificate', 'A vet examines your pet within 2 days before the flight, and an official vet signs the certificate.');
      }
      add(at(0), at(0), 'Arrival', 'An officer checks your pet and its papers. No quarantine if everything is in order.');
      return byDate(out, a);
    }
    if (r.group === 3) {
      const last = au ? at(-180) : monthsBefore(a, 3);
      add(null, f.rabiesOk ? f.rabiesDate : au ? addDays(last, -21) : monthsBefore(a, 6), 'Microchip, then rabies vaccination', (f.rabiesOk ? 'Done. Keep boosters up to date: a gap means starting again.' : 'The chip goes in first or on the same visit. Your pet must be at least 12 weeks old.') + (au ? '' : ' The first vaccination must be at least 6 months before the flight.'), src, f.rabiesOk);
      if (au && !f.bloodOk && at(-181) >= today) add(null, at(-181), 'Official identity check, to shorten quarantine', 'Optional. An official vet confirms the chip at least 180 days before export and before the blood sample, on a separate visit. It cuts quarantine from 30 days to 10.');
      if (!au && !f.bloodOk) add(null, monthsBefore(a, 6), 'Vet scans the microchip', 'At least 6 months before the flight, and again before the blood sample.');
      add(f.bloodOk ? null : later(today, monthsBefore(a, 12)), f.bloodOk ? f.bloodDate : last, 'Rabies blood test', f.bloodOk ? 'Done. Keep the laboratory report.' + (au ? ' Without an official identity check before the sample, quarantine is 30 days.' : ' The chip must have been scanned before the sample. With an extra scan 6 months before the flight, New Zealand accepts a sample from 3 months.')
        : 'Usually 3 to 4 weeks after the vaccination. The result must be 0.5 IU/ml or more. ' + (au ? 'Export at least 180 days after the sample reaches the laboratory, and no more than 12 months after it was taken. Add the days for the courier.' : 'The sample must be 3 to 12 months old at the flight.'), src, f.bloodOk);
    } else add(null, au ? at(-180) : monthsBefore(a, 6), 'Official identity check', 'An official vet scans the microchip at least ' + (au ? '180 days' : '6 months') + ' before export. No rabies vaccination is asked for.' + (au ? '' : ' Your pet must have lived in the approved country since birth or for 6 months.'));
    add(null, at(-56), 'Import permit and quarantine place', au ? 'Apply online. The authority usually needs 20 to 40 working days and can take up to 123, so apply early' + (r.group === 3 ? ', as soon as you have the blood result' : '') + '. Then book quarantine at Mickleham and a direct flight to Melbourne as manifest cargo.' : 'Apply at least 8 weeks ahead and book a place in an approved quarantine facility.');
    if (au) {
      add(null, at(dog ? -30 : -21), 'Start flea and tick treatment', 'It must protect without a gap until the flight.');
      if (dog) add(at(-45), at(0), 'Disease tests for dogs', 'Within 45 days before export: leishmania, leptospira unless vaccinated, and brucella if the dog is not neutered.' + (['US', 'KR', 'SG'].includes(f.from) ? ' Dogs from your country also need a dog flu vaccination, finished at least 14 days before export.' : f.from === 'CA' ? ' Dogs from Canada also need a dog flu vaccination, or 10 days apart from other dogs and a negative test.' : ''));
      add(at(-45), at(0), 'Two worm treatments', 'Both within 45 days before export, at least 14 days apart, the second within the last 5 days.');
      add(at(-5), at(0), 'Vet check and official health certificate', 'Within 5 days before export. An official vet endorses the certificate.');
    }
    if (!au) {
      if (dog) add(at(-30), at(0), 'Disease tests for dogs', 'Babesia gibsoni, heartworm from 7 months of age, leishmania, leptospira and brucella, within 30 days before the flight. Some do not apply to countries free of the disease or to neutered dogs.');
      add(at(-16), at(0), 'Flea and tick treatment', 'The last one within 16 days before the flight, with protection until then.' + (dog ? ' Dogs need two, the first at least 14 days before the babesia sample.' : ''));
      add(at(-30), at(0), 'Two worm treatments', 'The first within 30 days before the flight, the second at least 14 days later and within the last 5 days.');
      add(at(-2), at(0), 'Vet check and certificate', 'A vet examines your pet within 2 days before the flight, and an official vet signs the certificate.');
    }
    add(at(0), at(0), 'Arrival and quarantine', au ? (r.group === 3 ? '30 days at Mickleham, or 10 with the early identity check.' : '10 days at Mickleham.') : 'At least 10 days in the facility you booked. An inspection fee applies.', au ? src : 'nzFee');
    return byDate(out, a);
  }

  function lankaSteps(dog) {
    const src = dog ? 'lkDog' : 'lkCat', step = (title, text, source, done) => ({ from: null, to: null, title, text, source: source || src, done: !!done });
    return [
      step('Ask for written permission', 'Sri Lanka’s animal health department issues approval letters for dogs and cats before they travel. Apply through its import page and wait for the written answer before you book.', 'lkClear'),
      step('Microchip and vaccinations', 'An ISO microchip, and valid vaccinations against rabies and the usual ' + (dog ? 'dog' : 'cat') + ' diseases.'),
      ...(dog ? [step('Blood tests for dogs', 'Negative results for leishmania and heartworm within one month before departure. British notes also ask for a Babesia test. Ask which apply to you.')] : []),
      step('Parasite treatment', 'Against ticks, fleas and worms within 14 days before departure.' + (dog ? ' British notes ask for it within 7 days, so the last week suits both.' : '')),
      step('Health certificate', 'An official vet issues it within 10 days before export.'),
      step('Arrival', 'Tell the quarantine office before you travel. Sri Lankan law sets at least 30 days of quarantine for every imported animal. ' + (dog ? 'Ask whether your dog can spend it at home.' : 'The conditions for cats from Australia allow it at home. Ask whether yours can too.'), 'lkQuar')
    ];
  }

  // Without one of these prices a total would look far too low, so the page shows none.
  const KEY = ['transport', 'cargo', 'mover'];
  const convert = (n, from, to) => n / data.rates[from] * data.rates[to];

  // quotes: { itemId: number in display currency }. A person's own figure always replaces the published one.
  function costs(input, today, display, quotes) {
    const f = facts(input, today), q = quotes || {};
    if (f.cover === 'same' || blockers(f).length) return null;
    const rows = (f.route ? data.routes[f.route].items : data.general).filter(i => !i.when || i.when(f)).map(i => {
      const p = typeof i.price === 'function' ? i.price(f) : i.price;
      const row = { id: i.id, part: i.part, label: typeof i.label === 'function' ? i.label(f) : i.label, note: typeof i.note === 'function' ? i.note(f) : i.note, sources: [i.source, i.source2].map(x => typeof x === 'function' ? x(f) : x).filter(Boolean), min: null, max: null, kind: 'missing', depends: !!(typeof i.depends === 'function' ? i.depends(f) : i.depends) };
      const own = q[i.id];
      if (typeof own === 'number' && isFinite(own) && own >= 0) return Object.assign(row, { min: own, max: own, kind: 'own' });
      if (!p) return row;
      const n = (typeof i.per === 'function' ? i.per(f) : i.per) === 'pet' ? f.pets : 1, x = typeof i.extra === 'function' ? i.extra(f) : i.extra, more = x ? f.pets - 1 : 0;
      row.kind = 'published';
      row.min = convert(p.min * n + more * (x ? x.min : 0), p.cur, display);
      row.max = p.max === null ? null : convert(p.max * n + more * (x ? x.max : 0), p.cur, display);
      return row;
    });
    const sum = part => {
      const r = rows.filter(x => x.part === part), known = r.filter(x => x.kind !== 'missing');
      return { min: known.reduce((t, x) => t + x.min, 0), max: known.some(x => x.max === null) ? null : known.reduce((t, x) => t + x.max, 0), known: known.length, missing: r.filter(x => x.kind === 'missing').map(x => x.label) };
    };
    const both = sum('both'), diy = sum('diy'), pro = sum('pro');
    // What a person pays in all: the shared costs belong to both options.
    // need: required, but without a price. may: does not arise on every move. own: prices the visitor typed in.
    const open = (part, depends) => rows.filter(r => r.kind === 'missing' && r.depends === depends && (r.part === 'both' || r.part === part)).map(r => r.label), own = part => rows.filter(r => r.kind === 'own' && (r.part === 'both' || r.part === part)).length;
    const total = x => ({ min: both.min + x.min, max: both.max === null || x.max === null ? null : both.max + x.max, known: x.known, missing: both.missing.concat(x.missing), key: (rows.find(r => r.kind === 'missing' && KEY.includes(r.id) && x.parts.includes(r.id)) || {}).label || null });
    return { rows, both, diy, pro, total: { diy: Object.assign(total(Object.assign(diy, { parts: ['transport', 'cargo'] })), { need: open('diy', false), may: open('diy', true), own: own('diy') }), pro: Object.assign(total(Object.assign(pro, { parts: ['mover'] })), { need: open('pro', false), may: open('pro', true), own: own('pro') }) } };
  }

  return { answers, parse, monthsBefore, ruleFor, routeOf, coverage, facts, dates, blockers, verdict, steps, costs, convert, addDays, addMonths, latestSample };
});
