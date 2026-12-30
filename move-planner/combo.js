// Country fields: type to search. The hidden select #id stays the value; #id-t is the text field and #id-l the list.
window.countryFields = (ids, first) => {
  const S = window.PetStore, D = window.MOVE_DATA, $ = id => document.getElementById(id), esc = S.esc, nameOf = S.nameOf;
  const sorted = D.countries.map(c => [c, nameOf(c)]).sort((a, b) => a[1].localeCompare(b[1]));
  const alias = { GB: 'uk great britain england scotland wales', US: 'usa america', AE: 'uae emirates dubai abu dhabi', NL: 'holland', CZ: 'czech republic', TR: 'turkey', KR: 'south korea', KP: 'north korea', CI: 'ivory coast', MM: 'burma', SZ: 'swaziland', CD: 'drc', CV: 'cabo verde', MK: 'macedonia', LK: 'ceylon colombo', DE: 'deutschland', CH: 'schweiz suisse', AT: 'oesterreich', ES: 'espana', VA: 'vatican' };
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const shows = ids.map((k, n) => {
    const box = $(k + '-t'), ul = $(k + '-l'), sel = $(k); let hits = [], at = -1;
    sel.innerHTML = sorted.map(c => '<option value="' + c[0] + '">' + esc(c[1]) + '</option>').join(''); sel.value = first[n];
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
  shows.forEach(f => f());
  return () => shows.forEach(f => f());
};
