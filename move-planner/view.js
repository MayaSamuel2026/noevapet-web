// How prices and steps look, used by the planner and by the guide pages, so both always show the same.
(function (root, make) {
  if (typeof module === 'object') module.exports = make(require('./data.js'), require('./store.js')); else root.MoveView = make(root.MOVE_DATA, root.PetStore);
})(typeof self !== 'undefined' ? self : this, function (D, S) {
  const esc = S.esc;
  const money = (n, c) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(n).replace('$', { CAD: 'CA$', AUD: 'A$', NZD: 'NZ$' }[c] || '$');
  const range = (x, c) => x.max === null ? 'from ' + money(x.min, c) : money(x.min, c) === money(x.max, c) ? money(x.min, c) : money(x.min, c) + ' to ' + money(x.max, c);
  const link = id => '<a href="' + esc(D.sources[id].url) + '">' + esc(D.sources[id].name) + '</a>';
  // A rule with its source and the day we read it.
  const cite = id => link(id) + '<span class="read">' + (D.sources[id].updated ? ', updated ' + S.day(D.sources[id].updated) : D.sources[id].read ? ', read ' + S.day(D.sources[id].read) : ', copy without a date') + '</span>';
  const VET = ['chip', 'chipDe', 'rabies', 'rabiesDe', 'materials', 'worm', 'tablet', 'passport', 'papers', 'cert', 'lab', 'labUs', 'sample', 'tests'];
  const lower = t => /^(Vet|EU|UK|CDC|The|Air Canada|SWISS|KLM|New|Swiss|Australian|Canadian|Heathrow)\b/.test(t) ? t.replace(/^Vet: /, 'the vet’s ').replace(/^The /, 'the ') : t[0].toLowerCase() + t.slice(1);
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const about = n => Math.round(n / (n < 1000 ? 10 : 50)) * (n < 1000 ? 10 : 50);

  function compare(c, cur) {
    const d = c.total.diy, p = c.total.pro;
    if (p.key && d.key) return 'Nobody publishes a full price for this route. The quote request below gets you prices that you can compare.';
    if (p.key) return 'We found no published mover price for this route. Ask for quotes before you decide.';
    if (d.key) return 'We found no published price for the transport if you do it yourself. Ask for it before you decide.';
    if (p.missing.length || d.missing.length) return 'Some charges have no published price and are not in the totals. Ask for written, itemised quotes for the same service before you decide.';
    const gap = p.min - d.min;
    return gap > d.min * 0.12 ? 'At the lowest published prices, a mover costs about ' + money(about(gap), cur) + ' more than doing it yourself.'
      : gap < d.min * -0.12 ? 'At the lowest published prices, a mover is cheaper than doing it yourself. Check what its price leaves out.' : 'At the lowest published prices, both ways cost about the same.';
  }

  // Two cards with full totals. Shared costs are part of both.
  function cards(c, i, cur) {
    const both = c.rows.filter(r => r.part === 'both'), vet = both.filter(r => VET.includes(r.id)), sum = rows => rows.reduce((t, r) => ({ min: t.min + r.min, max: t.max === null || r.max === null ? null : t.max + r.max }), { min: 0, max: 0 });
    const known = rows => rows.filter(r => r.kind !== 'missing'), line = (l, x) => '<li><span>' + esc(l) + '</span><b>' + range(x, cur) + '</b></li>';
    const shared = (known(vet).length ? line('Vet, tests and papers', sum(known(vet))) : '') + known(both).filter(r => !VET.includes(r.id)).map(r => line(r.label, r)).join('');
    const car = (D.road(i.from, i.to) || D.land(i.from, i.to));
    const how = car && !i.canDrive ? 'You find a train, ferry or airline that takes your ' + i.species + '.' : car ? i.driving ? 'You drive one way. These costs carry you as well.' : 'You drive there and back.' : 'You book the flight and do the paperwork.';
    const card = (k, name, sub, t) => {
      const own = c.rows.filter(r => r.part === k), gaps = c.rows.filter(r => (r.part === k || r.part === 'both') && r.kind === 'missing').map(r => lower(r.label));
      return '<article class="opt ' + k + '"><h3>' + name + '</h3><p class="sub">' + sub + '</p>' +
        (t.key ? '<p class="tot ask">Ask for a price</p><p class="part">' + (k === 'pro' ? 'Movers quote this route on request.' : 'The transport has no published price.') + (known(own.concat(both)).length ? ' The other costs come to ' + range(t, cur) + '.' : '') + '</p>' : '<p class="tot">' + range(t, cur) + '</p>') +
        '<ul class="lines">' + known(own).map(r => line(r.label, r)).join('') + shared + '</ul>' + (gaps.length ? '<p class="gaps"><b>Not in the total:</b> ' + esc(list(gaps)) + '.</p>' : '') + '</article>';
    };
    return '<div class="opts">' + card('diy', 'Doing it yourself', how, c.total.diy) + card('pro', 'With a pet mover', 'The company transports your ' + i.species + '. The vet steps stay with you.', c.total.pro) + '</div>';
  }

  // Every line with its source. quote: draws the field for the visitor's own price.
  function lines(c, cur, quote) {
    return [['both', 'You pay this either way'], ['diy', 'Only if you do it yourself'], ['pro', 'Only with a mover']].map(([p, t]) => {
      const r = c.rows.filter(x => x.part === p); if (!r.length) return '';
      return '<h3>' + t + '</h3>' + r.map(x => '<div class="item' + (quote ? '' : ' two') + '"><div><strong>' + esc(x.label) + '</strong><span class="small">' + esc(x.note) + (x.sources.length ? ' Source: ' + x.sources.map(link).join(', ') + '.' : '') + '</span></div><div class="amt' + (x.kind === 'missing' ? ' none' : '') + '" id="a-' + x.id + '">' + (x.kind === 'missing' ? 'Ask' : range(x, cur)) + '</div>' + (quote ? quote(x) : '') + '</div>').join('');
    }).join('');
  }
  return { money, range, link, cite, cards, compare, lines, list };
});
