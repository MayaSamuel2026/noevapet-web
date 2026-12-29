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
    usCats: { name: 'CDC: bringing an animal into the US', url: 'https://www.cdc.gov/importation/bringing-an-animal-into-the-us/', read: null, official: true },
    usda: { name: 'USDA: bringing a pet dog into the US', url: 'https://www.aphis.usda.gov/pet-travel/another-country-to-us-import/dogs', read: null, official: true },
    usdaCats: { name: 'USDA: bringing a pet cat into the US', url: 'https://www.aphis.usda.gov/pet-travel/another-country-to-us-import/cats', read: '2026-10-20', official: true },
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
  // Any other pair of countries: no transport price was checked. Vet and border lines are filled only where a source covers them.
  const general = [
    { id: 'chip', part: 'both', label: 'Vet: microchip', when: s => noChip(s) && s.from !== 'DE', note: 'Ask your vet.' },
    { id: 'chipDe', part: 'both', label: 'Vet: fitting the microchip', when: s => noChip(s) && s.from === 'DE', price: got(10.24), per: 'pet', source: 'got', note: 'Fee item 238, one to three times the listed rate, with VAT. The chip itself is extra.' },
    { id: 'rabies', part: 'both', label: 'Vet: rabies vaccination', when: s => s.rule && s.rule.rabies && needRabies(s) && s.from !== 'DE', note: 'Ask your vet.' },
    { id: 'rabiesDe', part: 'both', label: 'Vet: check-up and rabies injection', when: s => s.rule && s.rule.rabies && needRabies(s) && s.from === 'DE', price: got(23.62 + 11.50), per: 'pet', source: 'got', note: 'Fee items 16 and 221, one to three times the listed rate, with VAT. The vaccine is extra.' },
    { id: 'lab', part: 'both', label: 'Rabies blood test, laboratory', when: s => s.rule && s.rule.set !== 'us' && s.rule.blood && !s.bloodOk, price: { min: 81.05, max: 81.05, cur: 'EUR' }, per: 'pet', source: 'ages', note: 'The Austrian state laboratory, price for customers outside the EU without VAT. One example; confirm approval before you send a sample.' },
    { id: 'labUs', part: 'both', label: 'Rabies blood test, laboratory', when: s => s.rule && s.rule.set === 'us' && s.rule.blood && !s.bloodOk, note: 'Must be a laboratory approved by the CDC.' },
    { id: 'facility', part: 'both', label: 'CDC-registered animal care facility on arrival', when: s => s.rule && s.rule.set === 'us' && s.rule.blood, note: 'Includes an examination and a new rabies vaccination. The owner pays; each facility sets its price.' },
    { id: 'sample', part: 'both', label: 'Blood sample and courier to the laboratory', when: s => s.rule && s.rule.blood && !s.bloodOk, note: 'Your vet takes and sends the sample.' },
    { id: 'worm', part: 'both', label: 'Vet: tapeworm treatment', when: s => s.rule && s.rule.worm && dog(s), note: 'Ask your vet.' },
    { id: 'papers', part: 'both', label: 'Travel papers', when: s => !(s.rule && s.rule.doc === 'passport' && s.passport), note: s => s.to === 'US' ? 'The CDC dog form is free. Your vet, the state or the airline may charge for or ask for other papers.' : 'Pet passport or health certificate, and a permit where the country asks for one.' },
    { id: 'inspection', part: 'both', label: 'Canadian border inspection', when: s => s.to === 'CA' && s.from !== 'US', price: { min: 35.98, max: 36.95, cur: 'CAD' }, extra: { min: 6.00, max: 6.16 }, source: 'cbsa', source2: 'relo', note: 'First pet, then a small amount for each extra pet, plus tax. Rises every 31 March; the higher figure comes from a 2026 cost guide.' },
    { id: 'transport', part: 'diy', label: 'Pet ticket, ferry or air cargo', note: 'Ask the airline or ferry company before you book your own ticket.' },
    { id: 'crate', part: 'diy', label: 'Travel crate or carrier', note: 'Measure your pet first, then check the carrier’s size limits.' },
    { id: 'arrival', part: 'diy', label: 'Customs and handling on arrival', note: 'Often applies to air cargo. Ask the airline what the arrival airport charges.' },
    { id: 'mover', part: 'pro', label: 'Pet mover', note: 'We have not checked mover prices for this route yet. Use the brief below to ask.' }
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
  const wormFree = set('FI IE MT NO');

  // Countries whose rules we have not checked, but whose official page we opened and confirmed.
  const authorities = {
    US: ['US Centers for Disease Control: bringing a dog into the US', 'https://www.cdc.gov/importation/dogs/index.html', 'Dog rules depend on where the dog has been in the past six months. For cats, start from the CDC page on animals.'],
    AU: ['Australian Department of Agriculture: cats and dogs', 'https://www.agriculture.gov.au/biosecurity-trade/cats-dogs/how-to-import/step-by-step-guides', 'Australia accepts pets only from approved countries. Others must first live in an approved one.'],
    NZ: ['New Zealand Ministry for Primary Industries: cats and dogs', 'https://www.mpi.govt.nz/bring-send-to-nz/pets-travelling-to-nz/bringing-cats-and-dogs-to-nz/', 'New rules apply to all arrivals from 1 April 2027.'],
    SG: ['Singapore Animal and Veterinary Service: dogs and cats', 'https://avs.nparks.gov.sg/pets/importing-exporting-a-pet/import/dogs-and-cats/', 'Singapore sorts countries by rabies risk. Some pets must stay in quarantine.'],
    JP: ['Japan Animal Quarantine Service: dogs and cats', 'https://www.maff.go.jp/aqs/english/animal/dog/index.html', 'Pets that do not meet the rules can be held for up to 180 days.'],
    LK: ['Sri Lanka Department of Animal Production and Health: import', 'https://daph.gov.lk/services/imp1', 'Sri Lanka asks for an import permit.'],
    NO: ['Norwegian Food Safety Authority: travelling with pets', 'https://mattilsynet.no/en/animals/guide-travelling-with-pets-to-norway', 'Norway has strict rules for former stray animals.']
  };
  const countries = 'AF AL DZ AS AD AO AI AG AR AM AW AC AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BR VG BN BG BF BI KH CM CA CV KY CF TD CL CN CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU MK MP NO OM PK PW PS PA PG PY PE PH PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TC TV UG UA AE GB US UY UZ VU VA VE VN VI WF EH YE ZM ZW'.split(' ');
  return { general, eu, passport, euListed, gbListed, euTerritory, usHigh, usTerritory, wormFree, authorities, countries, checked: '2026-12-29', sources, rates, routes };
});
