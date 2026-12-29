// Published prices, rules and sources. Change a value only after reading the source page, and update `read`.
// `read` is the date of the page copy the value was taken from; null means the copy carried no date.
(function (root, make) {
  if (typeof module === 'object') module.exports = make(); else root.MOVE_DATA = make();
})(typeof self !== 'undefined' ? self : this, function () {
  const gov = 'https://www.gov.uk/bring-pet-to-great-britain';
  const sources = {
    gbDoc: { name: 'GOV.UK: which travel document', url: gov + '/which-pet-travel-document', read: '2026-12-28', official: true },
    gbRabies: { name: 'GOV.UK: rabies vaccination and boosters', url: gov + '/rabies-vaccination-and-boosters', read: '2026-12-21', official: true },
    gbBlood: { name: 'GOV.UK: rabies blood tests', url: gov + '/rabies-blood-tests', read: '2026-12-26', official: true },
    gbWorm: { name: 'GOV.UK: tapeworm treatment', url: gov + '/tapeworm-treatment-dogs', read: '2026-12-29', official: true },
    gbCert: { name: 'GOV.UK: pet health certificate', url: gov + '/great-britain-pet-health-certificate', read: '2026-12-28', official: true },
    gbRoutes: { name: 'GOV.UK: travel routes for pets', url: gov + '/travel-routes-pets', read: '2026-12-29', official: true },
    gbCarrier: { name: 'GOV.UK: checks by transport carriers', url: 'https://www.gov.uk/government/publications/pet-travel-checks-on-pets-by-transport-carriers/pet-travel-checks-on-pets-by-transport-carriers', read: '2026-12-26', official: true },
    gbAir: { name: 'GOV.UK: approved air routes', url: 'https://www.gov.uk/government/publications/pet-travel-approved-air-sea-and-rail-carriers-and-routes/approved-air-routes-for-pet-travel', read: '2026-12-24', official: true },
    tor: { name: 'GOV.UK: transfer of residence', url: 'https://www.gov.uk/guidance/transfer-of-residence-to-great-britain', read: '2026-12-29', official: true },
    harc: { name: 'City of London: Heathrow Animal Reception Centre', url: 'https://www.cityoflondon.gov.uk/services/animal-health-welfare/heathrow-animal-reception-centre/importing-your-dog-cat-or-ferret', read: '2026-12-29', official: true },
    got: { name: 'German vet fee schedule (GOT)', url: 'https://www.gesetze-im-internet.de/got_2022/BJNR140100022.html', read: '2026-12-29', official: true },
    leshuttlePet: { name: 'LeShuttle: taking your pet abroad', url: 'https://www.leshuttle.com/uk-en/discover/traveller-guides/taking-your-pet-abroad', read: null },
    leshuttleCar: { name: 'LeShuttle: ticket fares', url: 'https://leshuttle.com/uk-en/new-ticket-fares', read: null },
    leshuttleRules: { name: 'LeShuttle: travelling with pets', url: 'https://www.leshuttle.com/uk-en/travelling-with-us/travelling-with-pets', read: null },
    dfds: { name: 'DFDS: pet travel Dover to France', url: 'https://www.dfds.com/en-gb/passenger-information/pet-travel-dover-france', read: '2026-12-29' },
    pptShared: { name: 'Pet and People Transport: cost breakdown', url: 'https://petandpeopletransport.co.uk/cost-of-pet-transport-europe-to-uk-breakdown/', read: '2026-12-29' },
    luxury: { name: 'Luxurious Pet Move Abroad: cost breakdown', url: 'https://luxuriouspetmoveabroad.com/pet-transport-cost-breakdown/', read: null },
    cfia: { name: 'CFIA: import policy reference', url: 'https://inspection.canada.ca/en/animal-health/terrestrial-animals/imports/import-policies/general/reference-document', read: '2026-12-28', official: true },
    cfiaTool: { name: 'CFIA: bringing pets to Canada', url: 'https://inspection.canada.ca/en/importing-food-plants-animals/pets', read: '2026-12-28', official: true },
    ehc: { name: 'UK government: notes for certificate 2923', url: 'https://assets.publishing.service.gov.uk/media/653f91c9e6c9680014aa9cfa/2923NFG.pdf', read: '2026-12-28', official: true },
    cbsa: { name: 'CBSA: inspections and fees', url: 'https://www.cbsa-asfc.gc.ca/services/fpa-apa/fees-droits-eng.html', read: null, official: true },
    relo: { name: 'ReloAdvisor: pet relocation costs 2026', url: 'https://blog.reloadvisor.org/en/guides/advice/international-pet-relocation-costs-guide', read: null },
    aircanada: { name: 'Air Canada: travelling with your pet', url: 'https://www.aircanada.com/ca/en/ado/home/plan/special-assistance/pets.html', read: null },
    fetchapet: { name: 'Fetchapet: pet travel to Canada', url: 'https://fetchapet.co.uk/pet-export/canada.html', read: null },
    ladyhaye: { name: 'Ladyhaye: international pet shipping costs', url: 'https://ladyhaye.co.uk/blog/international-pet-shipping-costs-uk/', read: null },
    ages: { name: 'AGES: rabies antibody testing', url: 'https://www.ages.at/en/animal/animal-health/animal-health-services/current-offers/rabies-antibody-testing-for-pets', read: '2026-12-29', official: true },
    afp: { name: 'All For Pets: flying pets from Sri Lanka', url: 'https://allforpets.lk/how-to-fly-pets-from-sri-lanka/', read: '2026-12-29' },
    daph: { name: 'Sri Lanka DAPH: export', url: 'https://daph.gov.lk/services/export', read: null, official: true },
    ecb: { name: 'European Central Bank reference rates', url: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html', read: '2026-12-28', official: true }
  };

  // Units of currency per euro, ECB reference rates of 28 December 2026.
  const rates = { date: '2026-12-28', EUR: 1, GBP: 0.83538, CAD: 1.5321, USD: 1.0677 };

  // German vets may charge one to three times the listed fee; VAT of 19% is added.
  const got = fee => ({ min: fee * 1.19, max: fee * 3 * 1.19, cur: 'EUR' });

  // part: 'both' is paid either way, 'diy' only when you do it yourself, 'pro' only with a mover.
  // No price object means no published price was found. max: null means "from".
  const needRabies = s => !s.rabiesOk, dog = s => s.species === 'dog', noChip = s => !s.chip;
  const routes = {
    'de-gb': {
      from: 'Germany', to: 'Great Britain', currency: 'EUR',
      items: [
        { id: 'chip', part: 'both', label: 'Vet: fitting the microchip', when: noChip, price: got(10.24), per: 'pet', source: 'got', note: 'Fee item 238, one to three times the listed rate, with VAT.' },
        { id: 'rabies', part: 'both', label: 'Vet: check-up and rabies injection', when: needRabies, price: got(23.62 + 11.50), per: 'pet', source: 'got', note: 'Fee items 16 and 221, one to three times the listed rate, with VAT.' },
        { id: 'worm', part: 'both', label: 'Vet: check-up and tapeworm treatment', when: dog, price: got(23.62 + 4.13), per: 'pet', source: 'got', note: 'Fee items 16 and 210, one to three times the listed rate, with VAT.' },
        { id: 'materials', part: 'both', label: 'Vet: vaccine, chip or tablet itself', when: s => dog(s) || needRabies(s) || noChip(s), note: 'Charged on top of the fees. Ask your vet.' },
        { id: 'passport', part: 'both', label: 'EU pet passport', when: s => !s.passport, note: 'Issued by your vet in Germany. Ask for the price with the vaccination.' },
        { id: 'petfare', part: 'diy', label: 'Pet ticket for the Channel crossing', price: { min: 15, max: 24, cur: 'GBP' }, per: 'pet', source: 'leshuttlePet', source2: 'dfds', note: 'DFDS Dover to France £15 in the vehicle, LeShuttle £24, each way.' },
        { id: 'car', part: 'diy', label: 'Car on the crossing', when: s => !s.driving, price: { min: 124, max: null, cur: 'GBP' }, source: 'leshuttleCar', note: 'LeShuttle Standard ticket, one way, "from" price. Dates and vehicle size change it.' },
        { id: 'fuel', part: 'diy', label: 'Fuel and tolls', when: s => !s.driving, note: 'Depends on your car and starting point.' },
        { id: 'mover', part: 'pro', label: 'Pet mover, door to door by road', price: { min: 350, max: 1200, cur: 'GBP' }, source: 'pptShared', source2: 'luxury', note: 'Shared van from Europe £350 to £650. Private Frankfurt to London £900 to £1,200, an estimated starting price. Published for one trip, so ask about extra pets.' }
      ],
      movers: [
        ['Exec Pets', 'https://www.execpets.co.uk/germany-to-uk', 'Germany to UK by road, price on request'],
        ['Pet and People Transport', 'https://petandpeopletransport.co.uk/cost-of-pet-transport-europe-to-uk-breakdown/', 'Private and shared road transport'],
        ['Luxurious Pet Move Abroad', 'https://luxuriouspetmoveabroad.com/pet-transport-cost-breakdown/', 'Private road transport']
      ]
    },
    'gb-ca': {
      from: 'United Kingdom', to: 'Canada', currency: 'GBP',
      items: [
        { id: 'chip', part: 'both', label: 'Vet: microchip', when: noChip, note: 'Not a Canadian rule, but the UK export certificate asks for one according to a UK mover.' },
        { id: 'rabies', part: 'both', label: 'Vet: rabies vaccination', when: needRabies, note: 'UK vets set their own prices.' },
        { id: 'cert', part: 'both', label: 'Vet: check-up and export papers', note: 'Ask whether you need export health certificate 2923 or a rabies certificate is enough for your airline. A mover may include this.' },
        { id: 'inspection', part: 'both', label: 'Canadian border inspection', price: { min: 35.98, max: 36.95, cur: 'CAD' }, extra: { min: 6.00, max: 6.16 }, source: 'cbsa', source2: 'relo', note: 'First pet, then a small amount for each extra pet, plus tax. Rises every 31 March; the higher figure comes from a 2026 cost guide.' },
        { id: 'cabin', part: 'diy', label: 'Air Canada, pet in the cabin', when: s => s.size === 'cabin', price: { min: 100, max: 120, cur: 'CAD' }, per: 'pet', source: 'aircanada', note: 'International, one way, on top of your own ticket.' },
        { id: 'hold', part: 'diy', label: 'Air Canada, pet in the hold', when: s => s.size === 'hold' && !(s.snub && dog(s)), price: { min: 270, max: 324, cur: 'CAD' }, per: 'pet', source: 'aircanada', note: 'International, one way, on top of your own ticket. 45 kg limit including the crate.' },
        { id: 'cargo', part: 'diy', label: 'Air cargo', when: s => s.size === 'cargo' || (s.size === 'hold' && s.snub && dog(s)), note: 'Your pet does not fit Air Canada’s hold rules, so you need a cargo quote.' },
        { id: 'crate', part: 'diy', label: 'Travel crate or carrier', note: 'Measure your pet first, then check the airline’s size limits.' },
        { id: 'mover', part: 'pro', label: 'Pet mover, UK to Canada', price: s => dog(s) ? { min: 1400, max: 4500, cur: 'GBP' } : { min: 1400, max: 1700, cur: 'GBP' }, per: 'pet', source: 'fetchapet', source2: 'ladyhaye', note: s => 'Fetchapet’s published range for ' + (dog(s) ? 'dogs. Ladyhaye gives £3,175 as an example for one mixed-breed dog.' : 'cats.') + ' Counted per pet; ask for a price for more than one.' }
      ],
      movers: [
        ['Fetchapet', 'https://fetchapet.co.uk/pet-export/canada.html', 'UK to Canada, price range published'],
        ['PetAir UK', 'https://www.petairuk.com/destinations/pet-travel-to-north-america/taking-pets-to-canada/', 'UK to Canada, price on request'],
        ['Ladyhaye', 'https://ladyhaye.co.uk/blog/international-pet-shipping-costs-uk/', 'Example prices published']
      ]
    },
    'lk-gb': {
      from: 'Sri Lanka', to: 'Great Britain', currency: 'GBP',
      items: [
        { id: 'chip', part: 'both', label: 'Vet: microchip', when: noChip, note: 'Must be fitted before the rabies vaccination, or at the same time.' },
        { id: 'rabies', part: 'both', label: 'Vet: rabies vaccination', when: needRabies, note: 'Ask your vet.' },
        { id: 'lab', part: 'both', label: 'Rabies blood test, laboratory', when: s => !s.bloodOk, price: { min: 81.05, max: 81.05, cur: 'EUR' }, per: 'pet', source: 'ages', note: 'The Austrian state laboratory, price for customers outside the EU without VAT. One example; confirm approval before you send a sample.' },
        { id: 'sample', part: 'both', label: 'Blood sample and courier to the laboratory', when: s => !s.bloodOk, note: 'Your vet takes and sends the sample.' },
        { id: 'papers', part: 'both', label: 'Health certificate and export permit', note: 'Official vet and Sri Lanka’s animal health department (DAPH). Its export page shows no fee.' },
        { id: 'worm', part: 'both', label: 'Vet: tapeworm treatment', when: dog, note: 'One to five days before arrival.' },
        { id: 'cargo', part: 'diy', label: 'Air cargo from Colombo', price: { min: 300, max: null, cur: 'USD' }, per: 'pet', source: 'afp', note: 'A Sri Lankan pet site estimates $300 to $2,000 or more. Not specific to London and not an airline price.' },
        { id: 'crate', part: 'diy', label: 'Airline-approved crate', note: 'Made or bought to your pet’s measurements.' },
        { id: 'harc', part: 'diy', label: 'Heathrow Animal Reception Centre', price: { min: 104 + 213, max: 104 + 293, cur: 'GBP' }, extra: { min: 55, max: 55 }, source: 'harc', note: '£104 collection plus £213 with papers checked in advance, or £293 without. £55 for each extra pet. A mover may include this.' },
        { id: 'agent', part: 'diy', label: 'UK customs agent', note: 'Heathrow says you must appoint one.' },
        { id: 'mover', part: 'pro', label: 'Pet mover, Sri Lanka to UK', note: 'We found no published price. The three movers below quote on request.' }
      ],
      movers: [
        ['Pet Air Travels', 'https://www.petairtravels.com/services/exporting-from-sri-lanka/united-kingdom', 'Sri Lanka to UK, price on request'],
        ['Pet Express', 'https://petexpress.lk/moving-pets-from-sri-lanka-to-united-kingdom/', 'Sri Lanka to UK, price on request'],
        ['Lanka Pet Relocations', 'https://www.lankapetrelocations.com/', 'To and from Colombo, price on request']
      ]
    }
  };
  return { checked: '2026-12-29', sources, rates, routes };
});
