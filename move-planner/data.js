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
    euEntry: { name: 'European Commission: bringing a pet into the EU', url: 'https://food.ec.europa.eu/animals/live-animal-movements/dogs-cats-and-ferrets/bringing-pet-eu-non-eu-country_en', read: '2026-12-29', official: true },
    euTravel: { name: 'Your Europe: travelling with pets', url: 'https://europa.eu/youreurope/citizens/travel/carry/pets-and-other-animals/index_en.htm', read: '2026-12-06', official: true },
    euList: { name: 'European Commission: listed countries', url: 'https://food.ec.europa.eu/animals/live-animal-movements/dogs-cats-and-ferrets/listing-territories-and-non-eu-countries_en', read: '2026-11-13', official: true },
    chRules: { name: 'Swiss food safety and veterinary office (FSVO)', url: 'https://www.blv.admin.ch/en/travelling-with-dogs-cats-and-ferrets', read: '2026-12-28', official: true },
    chList: { name: 'FSVO: rabies country groups', url: 'https://www.blv.admin.ch/dam/en/sd-web/rGF02-RRaF0f/liste-laender-tollwut-en.pdf', read: '2026-12-29', official: true },
    usLow: { name: 'CDC: dogs from rabies-free or low-risk countries', url: 'https://www.cdc.gov/importation/dogs/rabies-free-low-risk-countries.html', read: '2026-12-28', official: true },
    usHigh: { name: 'CDC: foreign-vaccinated dogs from high-risk countries', url: 'https://www.cdc.gov/importation/dogs/foreign-vaccinated-high-risk-countries.html', read: '2026-12-29', official: true },
    usList: { name: 'CDC: high-risk countries for dog rabies', url: 'https://www.cdc.gov/importation/dogs/high-risk-countries.html', read: '2026-12-28', official: true },
    usCats: { name: 'CDC: bringing an animal into the US', url: 'https://www.cdc.gov/importation/bringing-an-animal-into-the-us/', read: '2026-10-27', official: true },
    usda: { name: 'USDA: bringing a pet dog into the US', url: 'https://www.aphis.usda.gov/pet-travel/another-country-to-us-import/dogs', read: null, official: true },
    usdaCats: { name: 'USDA: bringing a pet cat into the US', url: 'https://www.aphis.usda.gov/pet-travel/another-country-to-us-import/cats', read: '2026-10-20', official: true },
    tor: { name: 'GOV.UK: transfer of residence', url: 'https://www.gov.uk/guidance/transfer-of-residence-to-great-britain', read: '2026-12-29', official: true },
    harc: { name: 'City of London: Heathrow Animal Reception Centre', url: 'https://www.cityoflondon.gov.uk/services/animal-health-welfare/heathrow-animal-reception-centre/importing-your-dog-cat-or-ferret', read: '2026-12-29', official: true },
    got: { name: 'German vet fee schedule (GOT)', url: 'https://www.gesetze-im-internet.de/got_2022/BJNR140100022.html', read: '2026-12-29', official: true },
    leshuttlePet: { name: 'LeShuttle: taking your pet abroad', url: 'https://www.leshuttle.com/uk-en/discover/traveller-guides/taking-your-pet-abroad', read: '2026-10-25' },
    leshuttleCar: { name: 'LeShuttle: ticket fares', url: 'https://leshuttle.com/uk-en/new-ticket-fares', read: null },
    leshuttleRules: { name: 'LeShuttle: travelling with pets', url: 'https://www.leshuttle.com/uk-en/travelling-with-us/travelling-with-pets', read: null },
    dfds: { name: 'DFDS: pet travel Dover to France', url: 'https://www.dfds.com/en-gb/passenger-information/pet-travel-dover-france', read: '2026-12-29' },
    pptShared: { name: 'Pet and People Transport: cost breakdown', url: 'https://petandpeopletransport.co.uk/cost-of-pet-transport-europe-to-uk-breakdown/', read: '2026-12-29' },
    luxury: { name: 'Luxurious Pet Move Abroad: cost breakdown', url: 'https://luxuriouspetmoveabroad.com/pet-transport-cost-breakdown/', read: null, updated: '2026-10-22' },
    cfia: { name: 'CFIA: import policy reference', url: 'https://inspection.canada.ca/en/animal-health/terrestrial-animals/imports/import-policies/general/reference-document', read: '2026-12-28', official: true },
    cfiaTool: { name: 'CFIA: bringing pets to Canada', url: 'https://inspection.canada.ca/en/importing-food-plants-animals/pets', read: '2026-12-28', official: true },
    ehc: { name: 'UK government: notes for certificate 2923', url: 'https://assets.publishing.service.gov.uk/media/653f91c9e6c9680014aa9cfa/2923NFG.pdf', read: '2026-12-28', official: true },
    cbsa: { name: 'CBSA: inspections and fees', url: 'https://www.cbsa-asfc.gc.ca/services/fpa-apa/fees-droits-eng.html', read: null, official: true },
    cfiaTool: { name: 'CFIA: bringing pets to Canada', url: 'https://inspection.canada.ca/en/importing-food-plants-animals/pets', read: '2026-12-29', official: true },
    cfiaFee: { name: 'CFIA: fees notice', url: 'https://inspection.canada.ca/en/about-cfia/acts-and-regulations/list-acts-and-regulations/cfia-fees-notice', read: '2026-12-29', official: true },
    pta: { name: 'Pet Travel Advisors: pet shipping costs from Canada', url: 'https://pettraveladvisors.ca/blog/how-much-does-pet-shipping-cost-canada/', read: '2026-12-29' },
    swiss: { name: 'SWISS: travelling with animals', url: 'https://www.swiss.com/ch/en/prepare/special-care/animals-travelling', read: '2026-12-29' },
    lhHold: { name: 'Lufthansa: animals in the hold', url: 'https://www.lufthansa.com/au/en/tiere-als-uebergepaeck', read: null },
    lhCabin: { name: 'Lufthansa: animals in the cabin', url: 'https://www.lufthansa.com/dk/en/tiere-als-handgepaeck', read: '2026-12-29' },
    clicktrans: { name: 'Clicktrans: what animal transport costs', url: 'https://clicktrans.de/info/was-kostet-ein-tiertransport', read: null },
    au3: { name: 'Australian Department of Agriculture: step-by-step guides', url: 'https://www.agriculture.gov.au/biosecurity-trade/cats-dogs/how-to-import/step-by-step-guides', read: null, official: true },
    auCert: { name: 'Australian Department of Agriculture: approved countries without a certificate', url: 'https://www.agriculture.gov.au/cats-dogs/step-by-step-guides', read: null, official: true },
    au2Dog: { name: 'Australian Department of Agriculture: dogs from Group 2 countries', url: 'https://www.agriculture.gov.au/biosecurity-trade/cats-dogs/step-by-step-guides/category-2-step-by-step-guide-for-dogs', read: null, updated: '2026-08-06', official: true },
    au2Cat: { name: 'Australian Department of Agriculture: cats from Group 2 countries', url: 'https://www.agriculture.gov.au/biosecurity-trade/cats-dogs/how-to-import/step-by-step-guides/category2-step-by-step-guide-for-cats', read: null, updated: '2026-07-23', official: true },
    auFees: { name: 'Australian Department of Agriculture: fees 2026-27', url: 'https://www.agriculture.gov.au/sites/default/files/documents/2026-27-fees-charges.pdf', read: null, updated: '2026-07-01', official: true },
    usWorm: { name: 'USDA: animal health status of regions', url: 'https://www.aphis.usda.gov/regionalization-evaluation-services/region-health-status', read: '2026-12-30', official: true },
    usWormMx: { name: 'USDA: import alert on screwworm in Mexico', url: 'https://www.aphis.usda.gov/sites/default/files/import-alert-nws-mexico.pdf', read: null, updated: '2025-07-09', official: true }, // copy of 23 October 2026
    chPermit: { name: 'Swiss federal eGovernment portal: entry permit for pets from rabies-risk countries', url: 'https://www.egov.swiss/en/import-export/application-dogs-cats-ferrets', read: '2026-12-30', official: true },
    chLaw: { name: 'Swiss pet import ordinance (SR 916.443.14), article 15 in force since 15 November 2026', url: 'https://www.fedlex.admin.ch/eli/cc/2014/755/de', read: '2026-12-30', official: true }, // text supplied by the owner on this date; the same as the copy on justement.ch
    chDogs: { name: 'Swiss foreign ministry: animals', url: 'https://www.eda.admin.ch/en/animals', read: '2026-12-18', official: true },
    chDocked: { name: 'FSVO: dogs with docked tails or cropped ears', url: 'https://www.blv.admin.ch/dam/en/sd-web/f5q4AHXO7rCo/fragen-antworten-rund-um-coupierte-hunde-db.pdf', read: '2026-12-14', official: true },
    lkLimit: { name: 'Sri Lanka Customs: import tariff guide 2026', url: 'https://www.customs.gov.lk/wp-content/uploads/2026/06/Preamble%20intergrated.pdf', read: '2026-12-30', official: true },
    ukLkDog: { name: 'UK government: notes for certificate 6310, dogs to Sri Lanka', url: 'https://assets.publishing.service.gov.uk/media/65ae42720ff90c000f955f32/6310NFG.pdf', read: '2026-12-09', official: true }, // revised 13 December 2023
    lkQuar: { name: 'Sri Lanka DAPH: quarantine', url: 'https://daph.gov.lk/services/Quar', read: null, official: true },
    lkClear: { name: 'Sri Lanka DAPH: veterinary regulatory affairs', url: 'https://daph.gov.lk/divisions/veterinary_regulatory_affair', read: null, official: true },
    nzSites: { name: 'New Zealand MPI: registered quarantine facilities', url: 'https://www.mpi.govt.nz/resources-and-forms/registers-and-lists/registered-quarantine-facilities', read: null, official: true },
    nzIhs: { name: 'New Zealand MPI: 2026 import health standard for cats and dogs', url: 'https://www.mpi.govt.nz/dmsdocument/71909-Cats-and-Dogs-2026-Import-Health-Standard', read: '2026-12-29', official: true },
    nzChange: { name: 'New Zealand MPI: when the new rules apply', url: 'https://www.mpi.govt.nz/bring-send-to-nz/pets-travelling-to-nz/bringing-cats-and-dogs-to-nz/', read: '2026-12-30', official: true },
    euReg: { name: 'EU Regulation 2026/131, articles 17 to 20', url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ%3AL_202600131', read: '2026-11-16', official: true },
    euFaq: { name: 'European Commission: questions on pet travel', url: 'https://food.ec.europa.eu/animals/live-animal-movements/dogs-cats-and-ferrets/faqs_en?prefLang=de', read: '2026-10-17', official: true },
    nzList: { name: 'New Zealand MPI: approved countries', url: 'https://www.mpi.govt.nz/dmsdocument/2040/direct', read: '2026-12-29', official: true },
    nzFee: { name: 'New Zealand MPI: fees for bringing pets', url: 'https://www.mpi.govt.nz/bring-send-to-nz/pets-travelling-to-nz/fees-and-charges-when-bringing-pets-to-nz', read: '2026-12-29', official: true },
    lkCat: { name: 'Australian government: cats to Sri Lanka', url: 'https://micor.agriculture.gov.au/live-animals/sri_lanka/cats', read: null, updated: '2026-01-22', official: true },
    lkDog: { name: 'Australian government: dogs to Sri Lanka', url: 'https://micor.agriculture.gov.au/live-animals/sri_lanka/dogs', read: null, updated: '2026-01-22', official: true },
    daphIn: { name: 'Sri Lanka DAPH: import', url: 'https://daph.gov.lk/services/imp1', read: null, official: true },
    relo: { name: 'ReloAdvisor: pet relocation costs 2026', url: 'https://blog.reloadvisor.org/en/guides/advice/international-pet-relocation-costs-guide', read: null },
    aircanada: { name: 'Air Canada: travelling with your pet', url: 'https://www.aircanada.com/de/en/ado/home/plan/special-assistance/pets.html', read: '2026-12-30' },
    fetchapet: { name: 'Fetchapet: pet travel to Canada', url: 'https://fetchapet.co.uk/pet-export/canada.html', read: null, updated: '2024-05-23' },
    ladyhaye: { name: 'Ladyhaye: international pet shipping costs', url: 'https://ladyhaye.co.uk/blog/international-pet-shipping-costs-uk/', read: null, updated: '2026-12-07' },
    ages: { name: 'AGES: rabies antibody testing', url: 'https://www.ages.at/en/animal/animal-health/animal-health-services/current-offers/rabies-antibody-testing-for-pets', read: '2026-12-29', official: true },
    afp: { name: 'All For Pets: flying pets from Sri Lanka', url: 'https://allforpets.lk/how-to-fly-pets-from-sri-lanka/', read: '2026-12-29' },
    daph: { name: 'Sri Lanka DAPH: export', url: 'https://daph.gov.lk/services/export', read: null, official: true },
    hanse: { name: 'HanseMerkur: vet costs for dogs 2026', url: 'https://www.hansemerkur.de/haustiere/tierarztkosten-hund', read: null },
    langford: { name: 'Langford Vets, Bristol: price list', url: 'https://www.langfordvets.co.uk/langford-vet-practice/price-list', read: null, updated: '2026-04-01' },
    livVet: { name: 'University of Liverpool vet practice: price list', url: 'https://www.liverpool.ac.uk/university-veterinary-practice/client-information/price-list', read: null, updated: '2026-09-01' },
    advance: { name: 'Advance Moves: moving pets abroad from the UK', url: 'https://blog.advancemoves.com/🐶-how-much-does-it-cost-to-move-pets-abroad-from-the-uk', read: null, updated: '2025-09-03' },
    connexion: { name: 'The Connexion: what UK pet certificates cost', url: 'https://www.connexionfrance.com/news/what-is-the-cost-of-uk-pet-certificates-for-travel-to-france/785046', read: '2026-12-30' },
    starPt: { name: 'Starwood Pet Travel: costs from the USA in detail', url: 'https://www.starwoodpet.com/blog/how-much-does-it-cost-to-relocate-a-pet-from-the-us-to-portugal', read: null, updated: '2026-12-28' },
    starwood: { name: 'Starwood Pet Travel: starting costs by country', url: 'https://www.starwoodpet.com/locations', read: null },
    movehub: { name: 'MoveHub: guide to pet relocation costs', url: 'https://movehub.com/?p=2832', read: null, updated: '2024-10-01' },
    fuel: { name: 'EU Weekly Oil Bulletin of 21 December 2026, via fuel-prices.eu', url: 'https://www.fuel-prices.eu/Germany/', read: '2026-12-29' },
    crates: { name: 'zooplus: crates for air travel', url: 'https://www.zooplus.co.uk/shop/dogs/dog_cages_carriers/airtravel_dog_crates', read: null },
    cabinBag: { name: 'zooplus Ireland: carriers for air travel', url: 'https://zooplus.ie/shop/dogs/dog_cages_carriers/airtravel_dog_crates', read: null },
    klm: { name: 'KLM: reservation for pets', url: 'https://www.klm.com/information/pets/reservation', read: null },
    ba: { name: 'British Airways: travelling with pets', url: 'https://www.britishairways.com/en-gb/information/travel-assistance/travelling-with-pets', read: '2026-12-29' },
    emirates: { name: 'Emirates: request to travel with pets', url: 'https://www.emirates.com/english/help/forms/pets-travel/', read: '2026-10-20' },
    iata: { name: 'IATA: pet container requirements', url: 'https://www.iata.org/contentassets/b0016da92c86449f850fe9560827bbea/pet-container-requirements.pdf', read: '2026-12-30' },
    iataTips: { name: 'IATA: travelling with pets', url: 'https://www.iata.org/en/youandiata/travelers/traveling-with-pets', read: '2026-10-25' },
    avmaSnub: { name: 'American Veterinary Medical Association: short-nosed dogs and air travel', url: 'https://www.avma.org/public/PetCare/Pages/Short-nosed-Dogs-and-Air-Travel-FAQs.aspx', read: null },
    avma: { name: 'American Veterinary Medical Association: travelling with your pet', url: 'https://ebusiness.avma.org/files/ProductDownloads/mcm-client-brochures-travel-with-pet-2023.pdf', read: null },
    ipata: { name: 'IPATA: pet scams', url: 'https://www.ipata.org/pet-scams', read: '2026-12-29' },
    ahc: { name: 'GOV.UK: getting an animal health certificate', url: 'https://www.gov.uk/taking-your-pet-abroad/getting-an-animal-health-certificate', read: '2026-12-25', official: true },
    gbAhc: { name: 'GOV.UK: returning with an animal health certificate', url: 'https://www.gov.uk/bring-pet-to-great-britain/animal-health-certificate-ahc', read: '2026-12-29', official: true },
    ukChip: { name: 'GOV.UK: get your dog or cat microchipped', url: 'https://www.gov.uk/get-your-dog-cat-microchipped', read: null, official: true },
    munich: { name: 'City of Munich: registering a dog', url: 'https://stadt.muenchen.de/service/en-GB/info/registering-a-dog/10413167/', read: null, official: true },
    chCustoms: { name: 'Swiss customs: dogs and cats', url: 'https://www.bazg.admin.ch/de/mit-hund-und-katze-in-die-schweiz', read: '2026-12-30', official: true },
    chTax: { name: 'ch.ch: dog tax', url: 'https://ch.ch/de/hundesteuer', read: null, official: true },
    ecb: { name: 'European Central Bank reference rates', url: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html', read: '2026-12-28', official: true }
  };

  // Units of currency per euro, ECB reference rates of 28 December 2026.
  const rates = { date: '2026-12-28', EUR: 1, GBP: 0.83538, CAD: 1.5321, USD: 1.0677, CHF: 0.9237, AUD: 1.6424, NZD: 1.9853 };

  // German vets may charge one to three times the listed fee; VAT of 19% is added.
  const got = fee => ({ min: fee * 1.19, max: fee * 3 * 1.19, cur: 'EUR' });

  // part: 'both' is paid either way, 'diy' only when you do it yourself, 'pro' only with a mover.
  // No price object means no published price was found. max: null means "from".
  // Without a price an item counts as required, unless `depends` says that it does not arise on every move.
  const materials = when => ({ id: 'materials', part: 'both', label: s => !noChip(s) ? 'The vaccine itself' : needRabies(s) && s.rule && s.rule.rabies ? 'The vaccine and the chip themselves' : 'The chip itself', when, note: 'Charged on top of the vet’s fee.' });
  const needRabies = s => !s.rabiesOk, dog = s => s.species === 'dog', noChip = s => !s.chip;
  const vetGB = { chip: { price: { min: 22, max: 26.25, cur: 'GBP' }, per: 'pet', source: 'langford', source2: 'livVet' }, rabies: { price: { min: 40, max: 80, cur: 'GBP' }, per: 'pet', source: 'advance' }, worm: { price: { min: 20, max: 50, cur: 'GBP' }, per: 'pet', source: 'advance' } };
  const vetUS = { chip: { price: { min: 45, max: 65, cur: 'USD' }, per: 'pet', source: 'starPt' }, rabies: { price: { min: 20, max: 50, cur: 'USD' }, per: 'pet', source: 'starPt' } };
  const vet = (k, note) => { const at = s => ({ GB: vetGB, US: vetUS })[s.from]?.[k]; return { price: s => at(s) && at(s).price, per: 'pet', source: s => at(s) && at(s).source, source2: s => at(s) && at(s).source2, note: s => at(s) ? 'Published examples from your country. Vets set their own prices.' : note }; };
  const crate = when => ({ id: 'crate', part: 'diy', label: 'Travel crate or carrier', when, per: 'pet',
    price: s => s.size === 'cabin' ? { min: 48.99, max: null, cur: 'EUR' } : s.size === 'cargo' ? null : s.from === 'US' ? { min: 80, max: 350, cur: 'USD' } : { min: 87.99, max: 150.99, cur: 'GBP' },
    source: s => s.size === 'cabin' ? 'cabinBag' : s.from === 'US' ? 'starPt' : 'crates',
    note: s => s.size === 'cabin' ? 'One shop example, 44 x 31 x 30 cm. Check your airline’s size limit before you buy.' : s.size === 'cargo' ? 'Very large crates are often built to measure.' : 'Shop prices for hard crates, from 72 cm to 104 cm long for the UK shop. Measure your pet first.' });
  // Travelling with your own car. Counted in full, because without it the comparison with a mover would flatter doing it yourself.
  // driving: one way, as part of your own move. Otherwise there and back.
  const legs = s => s.driving ? 1 : 2, FUEL = 1.904;
  const byCar = (car, crossing) => [
    { id: 'petfare', part: 'diy', label: 'Pet ticket for the Channel crossing', when: crossing, price: { min: 15, max: 24, cur: 'GBP' }, per: 'pet', source: 'leshuttlePet', source2: 'dfds', note: 'DFDS Dover to France £15 in the vehicle, LeShuttle £24, each way.' },
    { id: 'car', part: 'diy', label: s => 'Your car on the crossing, ' + (s.driving ? 'one way' : 'there and back'), when: crossing, price: s => ({ min: 124 * legs(s), max: null, cur: 'GBP' }), source: 'leshuttleCar', note: 'LeShuttle Standard ticket, “from” price. It covers you as well. Dates and vehicle size change it.' },
    { id: 'fuel', part: 'diy', label: s => 'Fuel for ' + (s.km * legs(s)).toLocaleString('en-GB') + ' km', when: car, price: s => ({ min: s.km * legs(s) * 0.06 * FUEL, max: s.km * legs(s) * 0.09 * FUEL, cur: 'EUR' }), source: 'fuel', note: 'Our calculation: 6 to 9 litres per 100 km at €1.90, the average petrol price in Germany. Enter your own distance under “Your trip”.' },
    { id: 'tolls', part: 'diy', label: 'Tolls and overnight stays', when: car, depends: true, note: 'Depends on your route.' }
  ];
  const routes = {
    'de-gb': {
      from: 'Germany', to: 'Great Britain', currency: 'EUR',
      items: [
        { id: 'chip', part: 'both', label: 'Vet: fitting the microchip', when: noChip, price: got(10.24), per: 'pet', source: 'got', note: 'Fee item 238, one to three times the listed rate, with VAT.' },
        { id: 'rabies', part: 'both', label: 'Vet: check-up and rabies injection', when: needRabies, price: got(23.62 + 11.50), per: 'pet', source: 'got', note: 'Fee items 16 and 221, one to three times the listed rate, with VAT.' },
        materials(s => needRabies(s) || noChip(s)),
        { id: 'worm', part: 'both', label: 'Vet: check-up and tapeworm treatment', when: dog, price: got(23.62 + 4.13), per: 'pet', source: 'got', note: 'Fee items 16 and 210, one to three times the listed rate, with VAT.' },
        { id: 'tablet', part: 'both', label: 'Tapeworm tablets', when: dog, price: { min: 3, max: 18, cur: 'EUR' }, per: 'pet', source: 'hanse', note: 'Depends on the weight of your dog and the product.' },
        { id: 'passport', part: 'both', label: 'EU pet passport', when: s => !s.passport, price: got(11.20), per: 'pet', source: 'hanse', note: 'The fee schedule sets €11.20 for the entry, one to three times, with VAT.' },
        ...byCar(() => true, () => true),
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
        { id: 'chip', part: 'both', label: 'Vet: microchip', when: noChip, ...vetGB.chip, note: 'Prices of two UK practices. Not a Canadian rule, but the UK export certificate asks for one according to a UK mover.' },
        { id: 'rabies', part: 'both', label: 'Vet: rabies vaccination', when: needRabies, ...vetGB.rabies, note: 'A UK removals company’s range from 2025. Vets set their own prices.' },
        { id: 'cert', part: 'both', label: 'Vet: check-up and export papers', note: 'Ask whether you need export health certificate 2923 or a rabies certificate is enough for your airline. A mover may include this.' },
        { id: 'inspection', part: 'both', label: 'Canadian border inspection', price: { min: 36.95, max: 36.95, cur: 'CAD' }, extra: { min: 6.16, max: 6.16 }, source: 'cfiaFee', note: 'First pet, then CA$6.16 for each extra pet, plus tax. Rate from 31 March 2026; it changes every year.' },
        { id: 'cabin', part: 'diy', label: 'Air Canada, pet in the cabin', when: s => s.size === 'cabin', price: { min: 100, max: 120, cur: 'CAD' }, per: 'pet', source: 'aircanada', note: 'International, one way, on top of your own ticket.' },
        { id: 'hold', part: 'diy', label: 'Air Canada, pet in the hold', when: s => s.size === 'hold' && !(s.snub && dog(s)), price: { min: 270, max: 324, cur: 'CAD' }, per: 'pet', source: 'aircanada', note: 'International, one way, on top of your own ticket. 45 kg limit including the crate.' },
        { id: 'cargo', part: 'diy', label: 'Air cargo', when: s => s.size === 'cargo' || (s.size === 'hold' && s.snub && dog(s)), note: 'Your pet does not fit Air Canada’s hold rules, so you need a cargo quote.' },
        crate(() => true),
        { id: 'mover', part: 'pro', label: 'Pet mover, UK to Canada', price: s => dog(s) ? { min: 1400, max: 4500, cur: 'GBP' } : { min: 1400, max: 1700, cur: 'GBP' }, per: 'pet', source: 'fetchapet', source2: 'ladyhaye', note: s => 'Fetchapet’s published range for ' + (dog(s) ? 'dogs, on a page last changed in May 2024. Ladyhaye gives £3,175 as an example for one mixed-breed dog.' : 'cats, on a page last changed in May 2024.') + ' Counted per pet; ask for a price for more than one.' }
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
        crate(() => true),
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

  // Published transport prices outside the three full routes. Each returns null when no price was found.
  const has = (t, c) => t.split(' ').includes(c);
  const EU = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE';
  // Pairs where driving with the pet is a real option: through the Channel tunnel or by ferry, or without a sea crossing.
  const channel = 'FR BE NL LU DE CH AT IT ES PT CZ PL DK HU SK SI', mainland = 'AT BE BG HR CZ DK EE FR DE GR HU IT LV LT LU NL PL PT RO SK SI ES SE CH LI NO AD MC SM';
  const road = (a, b) => (a === 'GB' && has(channel, b)) || (b === 'GB' && has(channel, a));
  const land = (a, b) => a !== b && has(mainland, a) && has(mainland, b);
  const inCad = (n, cur) => n / rates[cur] * rates.CAD;
  function flight(a, b) {
    const other = a === 'CH' ? b : b === 'CH' ? a : null;
    if (other && (has(EU, other) || has('NO IS', other))) return { airline: 'SWISS', cabin: { min: 90, max: 110, cur: 'CHF' }, hold: { min: 115, max: 230, cur: 'CHF' }, sources: ['swiss'], sources2: ['swiss'], note: 'One way within Europe, on top of your own ticket. Changing planes can add CHF 170.' };
    if (other === 'CA') return { airline: 'SWISS or Air Canada', cabin: { min: 100, max: inCad(160, 'CHF'), cur: 'CAD' }, hold: { min: 270, max: inCad(440, 'CHF'), cur: 'CAD' }, sources: ['swiss', 'aircanada'], sources2: ['swiss', 'aircanada'], note: 'One way, on top of your own ticket. Air Canada publishes CA$100 to CA$120 in the cabin and CA$270 to CA$324 in the hold. SWISS publishes CHF 140 to 160 and CHF 220 to 440 for long flights, which we take to include Canada.' };
    if (other === 'US') return { airline: 'SWISS', cabin: { min: 140, max: 160, cur: 'CHF' }, hold: { min: 220, max: 440, cur: 'CHF' }, sources: ['swiss'], sources2: ['swiss'], note: 'One way on long flights, on top of your own ticket. We take these to include the USA.' };
    if ((a === 'US' && has(EU, b)) || (b === 'US' && has(EU, a))) return { airline: 'KLM', cabin: { min: 70, max: 500, cur: 'EUR' }, hold: { min: 70, max: 500, cur: 'EUR' }, sources: ['klm'], sources2: ['klm'], note: 'One way through Amsterdam, on top of your own ticket. KLM publishes one range for all its flights; long flights cost more. Pets fly in the hold only if you change planes within 3 hours.' };
    if ((a === 'CA' && b === 'DE') || (a === 'DE' && b === 'CA')) return { airline: 'Air Canada or Lufthansa', cabin: { min: 100, max: 200, cur: 'CAD' }, hold: { min: 270, max: 570, cur: 'CAD' }, sources: ['aircanada', 'lhCabin'], sources2: ['aircanada', 'lhHold'], note: 'One way, on top of your own ticket. Air Canada publishes CA$100 to CA$120 in the cabin and CA$270 to CA$324 in the hold. Lufthansa publishes CA$180 to CA$200 and CA$285 to CA$570 for long flights.' };
    if ((a === 'CA' && has(EU, b)) || (b === 'CA' && has(EU, a))) return { airline: 'Air Canada', cabin: { min: 100, max: 120, cur: 'CAD' }, hold: { min: 270, max: 324, cur: 'CAD' }, sources: ['aircanada'], sources2: ['aircanada'], note: 'International, one way, on top of your own ticket. Check that it flies your route and takes pets on it.' };
    return null;
  }
  function moverPrice(a, b) {
    const lux = [['Luxurious Pet Move Abroad', sources.luxury.url, 'Private road transport in Europe']], second = { min: 50, max: 150 }, more = ' A second pet usually adds £50 to £150.';
    if (road(a, b)) {
      const c = a === 'GB' ? b : a, t = { FR: ['Paris', 800, 1200], BE: ['Brussels', 800, 1200], NL: ['Amsterdam', 650, 850], DE: ['Frankfurt', 900, 1200], CH: ['Zurich', 1100, 1500], ES: ['Barcelona', 1800, 2200], IT: ['Milan', 1500, 2000], CZ: ['Prague', 1800, 2200], PL: ['Warsaw', 1900, 2800], PT: [0, 1100, 3000], HU: [0, 1100, 3000] }[c] || [0, 700, 2000];
      const taxi = 'Private pet taxi ' + (t[0] ? 'between ' + t[0] + ' and London £' : 'on routes like this one £') + t[1].toLocaleString('en-GB') + ' to £' + t[2].toLocaleString('en-GB') + ', with crossing, fuel and tolls. You can travel along.';
      return b === 'GB' ? { price: { min: 350, max: t[2], cur: 'GBP' }, extra: second, source: 'luxury', source2: 'pptShared', note: 'Place in a shared van from Europe £350 to £650. ' + taxi + more, movers: lux.concat([['Pet and People Transport', sources.pptShared.url, 'Private and shared road transport to the UK']]) }
        : { price: { min: t[1], max: t[2], cur: 'GBP' }, extra: second, source: 'luxury', note: taxi + more, movers: lux };
    }
    if ((a === 'DE' && b === 'CH') || (a === 'CH' && b === 'DE')) return { price: { min: 700, max: 2000, cur: 'GBP' }, extra: second, source: 'luxury', source2: 'clicktrans', note: 'A pet taxi company’s general range for road transport within Europe. Short trips can be much cheaper: a transport marketplace shows €53 to €121 for Stuttgart to Zurich, 220 km. Ask whether the driver handles the border papers.' + more, movers: [['Clicktrans', sources.clicktrans.url, 'Marketplace where transport companies bid'], ['Tiertransport24', 'https://tiertransport24.com', 'German animal transport by road, also to Switzerland']] };
    if (land(a, b)) return { price: { min: 700, max: 2000, cur: 'GBP' }, extra: second, source: 'luxury', note: 'A pet taxi company’s general range for road transport within Europe, with fuel and tolls.' + more, movers: lux };
    const star = a === 'US' && { GB: [3395, 3995, 4895, 5695, 7995], DE: [3595, 4595, 5695, 6795, 11395], FR: [3695, 4595, 5895, 7495, 8995], CH: [3595, 4595, 5895, 7095, 8495], IE: [3595, 4595, 5595, 6695, 7995], ES: [3795, 4795, 5995, 6795, 8095], IT: [3595, 4395, 5595, 6395, 7795], BE: [3695, 5795, 7295, 8145, 8995], NL: [5800, 7600, 9500, 11500, 13500], DK: [5345, 6845, 9720, 13120, 16020], PT: [3895, 4895, 6195, 7295, 8495], AU: [5295, 8095, 12395, 21295, 29095], NZ: [5295, 8095, 10695, 10795, 13900], SG: [4195, 5395, 6695, 9495, 12495] }[b];
    if (star) return { price: s => ({ min: star[s.pets - 1], max: null, cur: 'USD' }), source: 'starwood', note: 'Starting cost of a US mover for this number of pets, with the smallest crate. Larger dogs cost more.' + (has('AU NZ', b) ? ' Quarantine is extra.' : ''), movers: [['Starwood Pet Travel', 'https://www.starwoodpet.com/locations', 'From the USA, starting costs published']] };
    if (a === 'GB' && has('AU NZ', b)) return { price: { min: 2000, max: 5000, cur: 'GBP' }, per: 'pet', source: 'advance', note: 'A UK removals company’s average per pet from 2025. It adds that prices can go higher. Ask whether quarantine is included.', movers: [['PetAir UK', 'https://www.petairuk.com', 'Pet exports from the UK, price on request']] };
    if (a === 'GB' && b === 'US') return { price: { min: 800, max: 2000, cur: 'GBP' }, per: 'pet', source: 'advance', note: 'A UK removals company’s average per pet from 2025. Large dogs cost more: another guide names £6,000 for the flight alone.', movers: [['PetAir UK', 'https://www.petairuk.com', 'Pet exports from the UK, price on request']] };
    if (a !== 'CA') return null;
    const p = b === 'US' ? [2500, 7000] : b === 'MX' ? [3500, 8000] : b === 'GB' ? [4500, 9000] : has(EU, b) ? [4000, 8500] : b === 'JP' ? [5000, 9500] : has('HK SG PH CN IN AE', b) ? [5000, 10000] : has('AU NZ', b) ? [9000, 15000] : null;
    return p && { price: { min: p[0], max: p[1], cur: 'CAD' }, per: 'pet', source: 'pta', note: 'A Canadian mover’s door-to-door estimate, with export papers and customs clearance' + (has('AU NZ', b) ? ' and quarantine' : '') + '. Vet visits, laboratory tests, the crate and taxes are extra. Counted per pet; ask for a price for more than one.', movers: [['Pet Travel Advisors', sources.pta.url, 'From Canada, door-to-door estimates published']] };
  }
  // Any other pair of countries: a line is filled only where a source covers it.
  const isSet = (s, t, g) => !!s.rule && s.rule.set === t && (!g || g.includes(s.rule.group));
  const downUnder = s => isSet(s, 'au', [2, 3]) || isSet(s, 'nz', [2, 3]);
  const lead = s => ['gb', 'eu', 'ch'].includes(s.rule.set);
  const noHold = s => s.size === 'cargo' || (s.size === 'hold' && s.snub && dog(s));
  const fly = s => !((road(s.from, s.to) || land(s.from, s.to)) && s.canDrive) && flight(s.from, s.to), drive = s => road(s.from, s.to), wheels = s => (drive(s) || land(s.from, s.to)) && s.canDrive, mp = s => moverPrice(s.from, s.to);
  const ukAir = s => s.from !== 'GB' ? null : ({ AU: dog(s) ? [2000, 3000] : [2300, 2300], US: dog(s) ? [1400, 6000] : [1700, 1700], ZA: dog(s) ? [1600, 6500] : [1650, 1650] })[s.to]?.reduce((min, max) => ({ min, max, cur: 'GBP' }));
  // From Canada the published mover price already includes quarantine, so there it is a do-it-yourself cost.
  const quarantine = part => ({ id: 'quarantine' + (part === 'diy' ? 'Diy' : ''), part, label: 'Government quarantine', when: s => downUnder(s) && (part === 'diy') === (s.from === 'CA'),
    price: s => s.to === 'AU' ? { min: 1972, max: null, cur: 'AUD' } : null, per: 'pet', source: s => s.to === 'AU' ? 'auFees' : 'nzSites',
    note: s => s.to === 'AU' ? 'Official charges per pet from 1 July 2026: A$282 and A$1,132 to book, and A$56 a day, here for 10 days.' + (s.rule.group === 3 ? ' For 30 days it comes to A$3,092.' : '') + ' Inspections and airport handling come on top.' : 'At least 10 days. Ask one of the three approved facilities: Pethaven or Qualified Pet Services in Auckland, or Canterbury Quarantine Services in Christchurch.' });
  const general = [
    { id: 'chip', part: 'both', label: 'Vet: microchip', when: s => noChip(s) && s.from !== 'DE', ...vet('chip', 'Ask your vet.') },
    { id: 'chipDe', part: 'both', label: 'Vet: fitting the microchip', when: s => noChip(s) && s.from === 'DE', price: got(10.24), per: 'pet', source: 'got', note: 'Fee item 238, one to three times the listed rate, with VAT. The chip itself is extra.' },
    { id: 'rabies', part: 'both', label: 'Vet: rabies vaccination', when: s => s.rule && s.rule.rabies && needRabies(s) && s.from !== 'DE', ...vet('rabies', 'Ask your vet.') },
    { id: 'rabiesDe', part: 'both', label: 'Vet: check-up and rabies injection', when: s => s.rule && s.rule.rabies && needRabies(s) && s.from === 'DE', price: got(23.62 + 11.50), per: 'pet', source: 'got', note: 'Fee items 16 and 221, one to three times the listed rate, with VAT. The vaccine is extra.' },
    materials(s => s.from === 'DE' && (noChip(s) || (!!s.rule && s.rule.rabies && needRabies(s)))),
    { id: 'lab', part: 'both', label: 'Rabies blood test, laboratory', when: s => s.rule && lead(s) && s.rule.blood && !s.bloodOk, price: { min: 81.05, max: 81.05, cur: 'EUR' }, per: 'pet', source: 'ages', note: 'The Austrian state laboratory, price for customers outside the EU without VAT. One example; confirm approval before you send a sample.' },
    { id: 'labUs', part: 'both', label: 'Rabies blood test, laboratory', when: s => s.rule && !lead(s) && s.rule.blood && !s.bloodOk, note: s => s.rule.set === 'us' ? 'Must be a laboratory approved by the CDC.' : 'Must be a laboratory that the destination accepts.' },
    { id: 'facility', part: 'both', label: 'CDC-registered animal care facility on arrival', when: s => s.rule && s.rule.set === 'us' && s.rule.blood, note: 'Includes an examination and a new rabies vaccination. The owner pays; each facility sets its price.' },
    { id: 'sample', part: 'both', label: 'Blood sample and courier to the laboratory', when: s => s.rule && s.rule.blood && !s.bloodOk, note: 'Your vet takes and sends the sample.' },
    { id: 'worm', part: 'both', label: 'Vet: tapeworm treatment', when: s => s.rule && s.rule.worm && dog(s), ...vet('worm', 'Ask your vet.') },
    { id: 'papers', part: 'both', label: 'Travel papers', depends: s => !s.rule || (s.rule.set === 'us' && !s.rule.blood), when: s => !(s.rule && s.rule.doc === 'passport' && s.passport), per: 'pet',
      price: s => !s.rule ? null : s.from === 'DE' && s.rule.doc === 'passport' ? got(11.20) : s.from === 'GB' && s.rule.set === 'eu' ? { min: 110, max: 384, cur: 'GBP' } : s.from === 'US' && ['gb', 'eu', 'ch'].includes(s.rule.set) ? { min: 251, max: 560, cur: 'USD' } : null,
      source: s => !s.rule ? null : s.from === 'DE' && s.rule.doc === 'passport' ? 'hanse' : s.from === 'GB' && s.rule.set === 'eu' ? 'connexion' : s.from === 'US' && ['gb', 'eu', 'ch'].includes(s.rule.set) ? 'starPt' : null,
      note: s => s.from === 'DE' && s.rule && s.rule.doc === 'passport' ? 'EU pet passport: the fee schedule sets €11.20 for the entry, one to three times, with VAT.' : s.from === 'GB' && s.rule && s.rule.set === 'eu' ? 'Animal health certificate for one pet. Prices differ a lot between vets, and extra pets on the same certificate cost less.' : s.from === 'US' && s.rule && ['gb', 'eu', 'ch'].includes(s.rule.set) ? 'Vet export exam and certificate $150 to $400, plus the US authority’s stamp at $101 to $160.' : s.to === 'US' ? 'The CDC dog form is free. Your vet, the state or the airline may charge for or ask for other papers.' : downUnder(s) ? 'The official health certificate and its stamp. The permit is listed separately.' : 'Pet passport or health certificate, and a permit where the country asks for one.' },
    { id: 'inspection', part: 'both', label: 'Canadian border inspection', when: s => s.to === 'CA' && s.from !== 'US', price: { min: 36.95, max: 36.95, cur: 'CAD' }, extra: { min: 6.16, max: 6.16 }, source: 'cfiaFee', note: 'First pet, then CA$6.16 for each extra pet, plus tax. Rate from 31 March 2026; it changes every year.' },
    { id: 'tests', part: 'both', label: 'Vet: parasite treatment, tests and check-up', when: s => isSet(s, 'au') || isSet(s, 'nz') || isSet(s, 'lk'), note: 'Several visits in the last weeks before travel. Ask your vet for one price for all of them.' },
    { id: 'permitAu', part: 'both', label: 'Australian import permit', when: s => isSet(s, 'au', [2, 3]), price: { min: 626, max: 626, cur: 'AUD' }, extra: { min: 299, max: 299 }, source: 'auFees', source2: 'relo', note: 'First pet, then A$299 for each extra pet. A 2026 cost guide gives these totals, and they match the official charges from 1 July 2026.' },
    { id: 'permitCh', part: 'both', label: 'Swiss import permit', when: s => isSet(s, 'ch') && s.rule.blood, price: { min: 60, max: 60, cur: 'CHF' }, source: 'chPermit', note: 'For a direct flight to Switzerland. Applying less than 6 working days before arrival costs CHF 30 more. Ask whether one permit covers all your pets.' },
    { id: 'permitNz', part: 'both', label: 'New Zealand import permit', when: s => isSet(s, 'nz', [2, 3]), price: { min: 268.24, max: 268.24, cur: 'NZD' }, source: 'nzFee', note: 'With tax. Ask whether one permit covers all your pets.' },
    { id: 'inspectNz', part: 'both', label: 'New Zealand border inspection', when: s => isSet(s, 'nz', [2, 3]), price: { min: 374.05, max: 374.05, cur: 'NZD' }, extra: { min: 124.68, max: 124.68 }, source: 'nzFee', note: 'First pet, then NZ$124.68 for each extra pet, with tax.' },
    quarantine('both'), quarantine('diy'),
    ...byCar(wheels, s => wheels(s) && drive(s)),
    { id: 'cabin', part: 'diy', label: s => fly(s).airline + ', pet in the cabin', when: s => fly(s) && s.size === 'cabin', price: s => fly(s).cabin, per: 'pet', source: s => fly(s).sources[0], source2: s => fly(s).sources[1], note: s => fly(s).note + (/SWISS|Lufthansa/.test(fly(s).airline) ? ' SWISS and Lufthansa allow at most 8 kg with the carrier.' : '') },
    { id: 'hold', part: 'diy', label: s => fly(s).airline + ', pet in the hold', when: s => fly(s) && s.size === 'hold' && !noHold(s), price: s => fly(s).hold, per: 'pet', source: s => fly(s).sources2[0], source2: s => fly(s).sources2[1], note: s => fly(s).note },
    { id: 'cargo', part: 'diy', label: 'Air cargo', when: s => fly(s) && noHold(s), note: 'Your pet does not fit the hold rules we read, so you need a cargo quote.' },
    { id: 'harc', part: 'diy', label: 'Heathrow Animal Reception Centre', when: s => s.from === 'CA' && s.to === 'GB', price: { min: 104 + 213, max: 104 + 293, cur: 'GBP' }, extra: { min: 55, max: 55 }, source: 'harc', note: 'If you arrive at Heathrow: £104 collection plus £213 with papers checked in advance, or £293 without. £55 for each extra pet.' },
    { id: 'transport', part: 'diy', label: s => s.to === 'GB' && s.from === 'CA' ? 'Air cargo to the UK' : 'Pet ticket, ferry or air cargo', when: s => !fly(s) && !wheels(s), per: 'pet', price: ukAir, source: s => ukAir(s) ? 'movehub' : null,
      note: s => ukAir(s) ? 'Flight only, a rough guide from October 2024: small dog to large dog, or a cat.' : 'Ask the airline or ferry company before you book your own ticket.' },
    crate(s => !wheels(s)),
    { id: 'arrival', part: 'diy', label: 'Customs and handling on arrival', depends: true, when: s => !wheels(s) && !(fly(s) && !noHold(s)), note: 'Often applies to air cargo. Ask the airline what the arrival airport charges.' },
    { id: 'mover', part: 'pro', label: 'Pet mover', price: s => { const m = mp(s); return m && (typeof m.price === 'function' ? m.price(s) : m.price); }, extra: s => mp(s) && mp(s).extra, per: s => mp(s) && mp(s).per, source: s => mp(s) && mp(s).source, source2: s => mp(s) && mp(s).source2, note: s => mp(s) ? mp(s).note : ['CHCA', 'CACH'].includes(s.from + s.to) ? 'We looked and found no published price for this route. Use the brief below to ask.' : 'We have not checked mover prices for this route yet. Use the brief below to ask.' }
  ];

  // Entry rules belong to the destination. Each destination sorts origins into groups, so one rule set serves every origin.
  const set = t => new Set(t.split(' '));
  const eu = set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE');
  const passport = set('AD CH FO GI GL IS LI MC SM VA NO'); // pet passport accepted by the EU and Great Britain
  const euListed = set('AC AE AG AR AU AW BA BB BH BM BQ CA CL CW FJ FK GB GG HK IM JM JP JE KN KY LC ME MS MK MU MX MY NC NZ PF PM RS SG SH SX TT TW US AS GU MP PR VI VC VG VU WF');
  const gbListed = set('AC AG AR AW AU BH BB BY BM BQ BA VG CA KY CL CW FK FJ PF HK JM JP MY MU MX MS NC NZ MK RU SX SG SH KN LC PM VC TW TT AE US AS GU MP PR VI VU WF GF GP MQ YT RE BL MF');
  const euTerritory = set('GF GP MQ YT RE MF'); // French territories the Swiss list counts with the EU
  // CDC list of high-risk countries for dog rabies, page of 15 April 2026. It also names Ceuta and Melilla.
  const usHigh = set('AF DZ AO AM AZ BD BY BZ BJ BO BW BR BN BF BI KH CM CF TD CN CO KM CI CU CD DJ DO EC EG SV GQ ER SZ ET GA GM GE GH GT GN GW GY HT HN IN ID IR IQ IL PS JO KZ KE KW KG LA LB LS LR LY MG MW MY ML MR MD MN MA EH MZ MM NA NP NE NG KP OM PK PE PH QA CG RU RW ST SN SL SO ZA SS LK SD SR SY TJ TZ TH TL TG TN TR TM UG UA AE UZ VE VN YE ZM ZW');
  const usTerritory = set('AS GU MP PR VI');
  // Australia: groups from its step-by-step guides. New Zealand: approved country list of 13 May 2026. Any origin not named is refused.
  const auGroup = { 1: set('NZ'), 2: set('AS BH BB CX CK FK FM FJ PF GU IS JP KI MU NR NC NU PW PG WS SG SB TO TV VU WF'),
    3: set('AG AR AT BS BE BM BN BG CA KY CL HR CY CZ DK GL EE FI FR DE GI GR HK HU IE IL IT JM KW LV LI LT LU MO MT MC ME NL MP NO PL PT PR QA RE KN LC VC RS SC SK SI ZA KR ES SE CH TW TT AE GB US UY VG VI') };
  const nzGroup = { 1: set('AU CC NF'), 2: set('AS BH BB CX CK FK FJ PF GU IS JP KI MH MU FM NR NC NU PW PG PN SG SB TO TV VU WF WS'),
    3: set('AG AR AW AT BS BE BM VG BN BG BQ CA KY CL HR CW CY CZ DK EE FI FR DE GI GR GL HK HU IE IL IT JM KR KW LV LI LT LU MO MY MT MC ME NL MP NO PL PT PR QA RE RS SC SK SI SX ZA ES KN LC VC SE CH TW TT AE GB US UY VI') };
  // Approved by Australia, but its step-by-step page (undated copy) names no agreed health certificate for them, and without one a pet cannot leave from there.
  const auNoCert = set('CX CK IS KI FM NR NU PW TV WF AG BS BM GI JM SC KN LC VC VG');
  // USDA list of regions affected with screwworm, page of 16 December 2026. Mexico is not on it, but dogs from there need the same check under a separate import alert; in Chile only Easter Island is named.
  const screwworm = set('AO AR AW BH BD BZ BJ BO BW BR BN BF BI KH CM CF CN CO CR CI CU CD DO EC SV GQ ER ET GF GA GM GH GT GN GW GY HT HN HK IN ID IR IQ JM KE KW LA LS LR MO MW MY ML MR MZ MM NA NI NG OM PW PA PG PY PE PH QA CG RW SA SN SL SG ZA LK SR TW TZ TH TL TG TT UG AE UY VE VN YE ZM ZW');
  const wormFree = set('FI IE MT NO');

  // Countries whose rules we have not checked, but whose official page we opened and confirmed.
  const authorities = {
    US: ['US Centers for Disease Control: bringing a dog into the US', 'https://www.cdc.gov/importation/dogs/index.html', 'Dog rules depend on where the dog has been in the past six months. For cats, start from the CDC page on animals.'],
    AU: ['Australian Department of Agriculture: cats and dogs', 'https://www.agriculture.gov.au/biosecurity-trade/cats-dogs/how-to-import/step-by-step-guides', 'Australia accepts pets only from approved countries. Others must first live in an approved one.'],
    NZ: ['New Zealand Ministry for Primary Industries: cats and dogs', 'https://www.mpi.govt.nz/bring-send-to-nz/pets-travelling-to-nz/bringing-cats-and-dogs-to-nz/', 'New rules apply to all arrivals from 1 April 2027.'],
    SG: ['Singapore Animal and Veterinary Service: dogs and cats', 'https://avs.nparks.gov.sg/pets/importing-exporting-a-pet/import/dogs-and-cats/', 'Singapore sorts countries by rabies risk. Some pets must stay in quarantine.'],
    JP: ['Japan Animal Quarantine Service: dogs and cats', 'https://www.maff.go.jp/aqs/english/animal/dog/index.html', 'Pets that do not meet the rules can be held for up to 180 days.'],
    NO: ['Norwegian Food Safety Authority: travelling with pets', 'https://mattilsynet.no/en/animals/guide-travelling-with-pets-to-norway', 'Norway has strict rules for former stray animals.']
  };
  const countries = 'AF AL DZ AS AD AO AI AG AR AM AW AC AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BR VG BN BG BF BI KH CM CA CV KY CF TD CL CN CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU MK MP NO OM PK PW PS PA PG PY PE PH PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TC TV UG UA AE GB US UY UZ VU VA VE VN VI WF EH YE ZM ZW'.split(' ');
  return { flight, moverPrice, road, land, auGroup, auNoCert, nzGroup, screwworm, general, eu, passport, euListed, gbListed, euTerritory, usHigh, usTerritory, wormFree, authorities, countries, checked: '2026-12-30', sources, rates, routes };
});
