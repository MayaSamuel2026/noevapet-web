// Home page: the route finder. Older links to a plan on the home page go on to the planner.
{
  if (/^#([a-z]{2}-[a-z]{2}|pet-|journey-)/.test(location.hash)) location.replace('plan.html' + location.hash);
  const $ = id => document.getElementById(id);
  window.countryFields(['from', 'to'], ['DE', 'GB']);
  const set = () => { $('go').href = 'plan.html#' + ($('from').value + '-' + $('to').value).toLowerCase() + '-' + $('species').value; $('gomover').href = $('go').href + '-mover'; };
  ['from', 'to', 'species'].forEach(k => $(k).addEventListener('change', set)); set();
}
