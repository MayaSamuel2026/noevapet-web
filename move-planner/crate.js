// Smallest inside size of a crate, after the IATA formula.
{
  const $ = id => document.getElementById(id), n = id => { const x = parseFloat($(id).value.replace(',', '.')); return x > 0 && x < 250 ? x : null; };
  const draw = () => {
    const a = n('ca'), b = n('cb'), c = n('cc'), d = n('cd'), k = $('cs').checked ? 1.1 : 1;
    if ([a, b, c, d].includes(null)) { $('cr').innerHTML = '<p>Enter all four measurements.</p>'; return; }
    const l = Math.ceil((a + b / 2) * k), w = Math.ceil(c * 2 * k), h = Math.ceil(d * k);
    $('cr').innerHTML = '<p>Smallest inside size</p><b>' + l + ' x ' + w + ' x ' + h + ' cm</b><p>Length x width x height. Add the thickness of the bedding to the height.</p>' +
      (l > 122 || w > 81 || h > 89 ? '<p>This is larger than the biggest kennel KLM takes in the hold (122 x 81 x 89 cm outside). Your pet would travel as cargo.</p>' : '');
  };
  ['ca', 'cb', 'cc', 'cd', 'cs'].forEach(k => $(k).addEventListener('input', draw)); draw();
}
