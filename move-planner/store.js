// Saved pets and journeys, kept only in the visitor's browser. The logic has no page access, so it can be tested on its own.
(function (root, make) {
  if (typeof module === 'object') module.exports = make(require('./plan.js'), require('./data.js'), null);
  else { let box = null; try { box = root.localStorage; } catch (_) {} root.PetStore = make(root.MovePlan, root.MOVE_DATA, box); }
})(typeof self !== 'undefined' ? self : this, function (P, D, box) {
  const KEY = 'noevapet';
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const names = new Intl.DisplayNames(['en'], { type: 'region' }), nameOf = c => c === 'GB' ? 'United Kingdom' : names.of(c);
  const day = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const today = () => { const n = new Date(); return [n.getFullYear(), n.getMonth() + 1, n.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  // Only known fields of the right kind pass, because a backup file can hold anything.
  const PET = { name: 40, breed: 60, weight: 20, chipNo: 30, vet: 200, notes: 600, crate: 80 };
  const PET_DATES = ['dob', 'chipDate', 'rabiesDate', 'rabiesUntil', 'bloodDate'];
  const FORM = { species: ['dog', 'cat'], pets: ['1', '2', '3', '4', '5'], age: ['adult', 'm7', 'm6', 'm3', 'young'], chip: ['yes', 'no'], rabies: ['yes', 'no'], passport: ['yes', 'no'], drive: ['anyway', 'for', 'no'], size: ['hold', 'cabin', 'cargo'], blood: ['no', 'yes'], cur: ['EUR', 'GBP', 'CAD', 'USD', 'CHF', 'AUD', 'NZD'] };
  const text = (x, n) => typeof x === 'string' ? x.slice(0, n) : '', date = x => P.parse(x) === null ? '' : x, pick = (x, l) => l.includes(x) ? x : l[0];
  const id = x => /^[a-z0-9]{4,24}$/.test(x) ? x : newId(), list = x => Array.isArray(x) ? x.filter(e => e && typeof e === 'object') : [];
  function cleanPet(p) {
    const o = { id: id(p.id), species: pick(p.species, ['dog', 'cat']), chip: pick(p.chip, ['no', 'yes', 'after']), passport: pick(p.passport, ['no', 'yes']), blood: pick(p.blood, ['no', 'yes']), snub: !!p.snub, banned: !!p.banned };
    for (const k in PET) o[k] = text(p[k], PET[k]);
    PET_DATES.forEach(k => { o[k] = date(p[k]); });
    return o;
  }
  function cleanJourney(j) {
    const v = {}, s = j.v && typeof j.v === 'object' ? j.v : {}, c = x => D.countries.includes(x) ? x : null;
    if (!c(s.from) || !c(s.to)) return null;
    v.from = s.from; v.to = s.to;
    for (const k in FORM) v[k] = pick(s[k], FORM[k]);
    v.km = /^\d{1,4}$/.test(s.km) ? s.km : '';
    ['arrival', 'rabiesDate', 'bloodDate'].forEach(k => { v[k] = date(s[k]); });
    ['snub', 'banned', 'apart', 'ownership', 'petConfirmed', 'tripConfirmed', 'thirdCountry'].forEach(k => { v[k] = s[k] === true; });
    for (const k of ['pickup', 'delivery', 'transit', 'breed', 'weight', 'crate', 'preference', 'flexibility']) v[k] = text(s[k], k === 'transit' ? 160 : 100);
    const pairs = (o, ok) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(e => ok(e[1])).slice(0, 200).map(e => [e[0].slice(0, 120), typeof e[1] === 'string' ? e[1].slice(0, 20) : true]));
    // Offers came later: journeys saved before have none.
    const offers = list(j.offers).slice(0, 3).map(o => ({ name: text(o.name, 70), price: text(o.price, 20), scope: pick(o.scope, ['', 'Door to door', 'Transport only', 'other']), all: o.all === true })).filter(o => o.name || o.price);
    return { id: id(j.id), v, offers, q: pairs(j.q, x => typeof x === 'string'), pets: (Array.isArray(j.pets) ? j.pets : []).filter(x => typeof x === 'string').slice(0, 5), done: pairs(j.done, x => x === true),
      own: list(j.own).slice(0, 50).map(t => ({ id: id(t.id), t: text(t.t, 120), d: date(t.d), done: t.done === true })).filter(t => t.t), made: date(j.made) || today() };
  }
  function clean(x) {
    const o = x && typeof x === 'object' ? x : {}, pets = list(o.pets).slice(0, 50).map(cleanPet), known = new Set(pets.map(p => p.id));
    const journeys = list(o.journeys).slice(0, 50).map(cleanJourney).filter(Boolean);
    journeys.forEach(j => { j.pets = j.pets.filter(p => known.has(p)); });
    return { v: 1, pets, journeys };
  }

  const load = () => { try { return clean(JSON.parse(box.getItem(KEY))); } catch (_) { return clean(null); } };
  const save = d => { try { box.setItem(KEY, JSON.stringify(d)); return true; } catch (_) { return false; } };
  const clear = () => { try { box.removeItem(KEY); return box.getItem(KEY) === null; } catch (_) { return false; } };

  const ageOn = (dob, on) => P.parse(dob) === null || P.parse(on) === null || dob > on ? null : [3, 6, 7, 8].reduce((a, m, i) => P.addMonths(dob, m) <= on ? ['m3', 'm6', 'm7', 'adult'][i] : a, 'young');
  // What the pet's record means for the planner form. A vaccination that has run out, or came before the chip, does not count.
  function formOf(p, now, arrival) {
    const lapsed = !!p.rabiesUntil && p.rabiesUntil < now, early = p.chip === 'after' || (!!p.chipDate && !!p.rabiesDate && p.chipDate > p.rabiesDate);
    const v = { species: p.species, chip: p.chip === 'no' ? 'no' : 'yes', rabies: p.rabiesDate && !lapsed && !early ? 'yes' : 'no', rabiesDate: p.rabiesDate, blood: p.blood === 'yes' && p.bloodDate ? 'yes' : 'no', bloodDate: p.bloodDate, passport: p.passport, snub: p.snub, banned: p.banned };
    const a = ageOn(p.dob, arrival); if (a) v.age = a;
    return v;
  }
  function warnings(p, now, arrival) {
    const out = [];
    if (p.chip === 'after' || (p.chipDate && p.rabiesDate && p.chipDate > p.rabiesDate)) out.push('The rabies vaccination came before the microchip, so it may not count. Plans include a new one.');
    if (p.rabiesUntil && p.rabiesUntil < now) out.push('The rabies vaccination ran out on ' + day(p.rabiesUntil) + '. After a gap the waiting times start again.');
    else if (p.rabiesUntil && arrival && p.rabiesUntil < arrival) out.push('The rabies vaccination runs out on ' + day(p.rabiesUntil) + ', before arrival. Get the booster before that day.');
    else if (p.rabiesUntil && p.rabiesUntil <= P.addDays(now, 60)) out.push('The rabies vaccination runs out on ' + day(p.rabiesUntil) + '. Get the booster before that day.');
    return out;
  }

  // Steps the pet's own record decides, so nobody can tick them off without the date the plan needs.
  const RECORD = ['Microchip, then rabies vaccination', 'Rabies blood test', 'Pet passport'];
  // One block per pet; a journey without a saved pet uses the answers it was saved with.
  function view(j, pets, now) {
    const linked = j.pets.map(k => pets.find(p => p.id === k)).filter(Boolean);
    const blocks = (linked.length ? linked : [null]).map(p => {
      const i = Object.assign(P.answers(Object.assign({}, j.v, p ? formOf(p, now, j.v.arrival) : {})), { pets: 1, start: j.made });
      const stop = P.blockers(i), d = P.dates(i, now);
      const steps = stop.length || (d.known && !d.feasible) ? [] : P.steps(i, now).map(s => {
        const key = (p ? p.id : '') + '|' + s.title, record = RECORD.includes(s.title), done = s.done || (!record && !!j.done[key]);
        return { key, title: s.title, text: s.text, source: s.source, from: s.from, to: s.to, record, done, late: !done && !!s.to && s.to < now };
      });
      return { pet: p, stop, dates: d, cover: P.coverage(i.from, i.to, i.species), steps, warn: p ? warnings(p, now, j.v.arrival) : [] };
    });
    const all = blocks.flatMap(b => b.steps.map(s => ({ title: (b.pet && blocks.length > 1 ? (b.pet.name || 'Pet') + ': ' : '') + s.title, text: s.text, to: s.to, from: s.from, done: s.done, late: s.late })))
      .concat(j.own.map(t => ({ title: t.t, text: '', to: t.d || null, from: null, done: t.done, late: !t.done && !!t.d && t.d < now })));
    const open = all.filter(s => !s.done), dated = open.filter(s => s.to).sort((a, b) => a.to.localeCompare(b.to));
    return { blocks, all, total: all.length, done: all.length - open.length, next: dated[0] || open[0] || null, late: open.filter(s => s.late) };
  }

  // Calendar file with one all-day entry per open deadline and a reminder a week before.
  function ics(j, v, stamp) {
    const t = s => s.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n'), d = x => x.replace(/-/g, ''), size = c => c.codePointAt(0) < 128 ? 1 : c.codePointAt(0) < 2048 ? 2 : c.codePointAt(0) < 65536 ? 3 : 4;
    const fold = l => { let out = '', n = 0; for (const c of l) { if (n + size(c) > 73) { out += '\r\n '; n = 1; } out += c; n += size(c); } return out; };
    const ev = v.all.filter(s => !s.done && s.to).flatMap((s, i) => ['BEGIN:VEVENT', 'UID:' + j.id + '-' + i + '@noevapet.com', 'DTSTAMP:' + d(stamp) + 'T000000Z', 'DTSTART;VALUE=DATE:' + d(s.to), 'DTEND;VALUE=DATE:' + d(P.addDays(s.to, 1)), 'SUMMARY:' + t(s.title),
      'DESCRIPTION:' + t(s.text + (s.text ? ' ' : '') + 'From NoevaPet, planning help and not official advice. Rules and dates can change: confirm this step with the authority, your vet or the carrier before you act.'), 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + t(s.title), 'TRIGGER:-P7D', 'END:VALARM', 'END:VEVENT']);
    return ev.length ? ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NoevaPet//Journey//EN', ...ev, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n' : null;
  }
  return { esc, nameOf, day, today, newId, clean, cleanPet, cleanJourney, load, save, clear, ageOn, formOf, warnings, view, ics, RECORD };
});
