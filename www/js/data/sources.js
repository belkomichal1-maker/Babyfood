// Databáza odborných zdrojov. Každé odporúčanie v aplikácii odkazuje na id zdroja.
// type: guideline = odporúčanie / pozičný dokument odbornej spoločnosti (konsenzus na základe prehľadu dôkazov)
//       sr = systematický prehľad / metaanalýza, rct = randomizovaná kontrolovaná štúdia,
//       db = referenčná databáza, ph = verejná zdravotnícka informácia (NHS, CDC, HSE)
// DOI sú uvedené iba tam, kde boli overené; inak priamy odkaz (PubMed / vydavateľ).

export const SOURCE_TYPES = {
  guideline: 'Odborné odporúčanie / konsenzus',
  sr: 'Systematický prehľad / metaanalýza',
  rct: 'Randomizovaná kontrolovaná štúdia',
  db: 'Referenčná databáza',
  ph: 'Verejná zdravotnícka informácia',
  obs: 'Experimentálna / observačná štúdia',
};

export const SOURCES = {
  WHO2023: {
    org: 'WHO', year: 2023, type: 'guideline',
    title: 'WHO Guideline for complementary feeding of infants and young children 6–23 months of age',
    authors: 'World Health Organization', pub: 'Ženeva: WHO; 2023. ISBN 978-92-4-008186-4',
    url: 'https://www.who.int/publications/i/item/9789240081864',
  },
  WHO_PAHO2003: {
    org: 'WHO / PAHO', year: 2003, type: 'guideline',
    title: 'Guiding principles for complementary feeding of the breastfed child',
    authors: 'Pan American Health Organization / World Health Organization (K. Dewey)', pub: 'Washington DC: PAHO; 2003',
    url: 'https://www.who.int/publications/i/item/9275124604',
    note: 'Zdroj orientačnej energie z príkrmov pre dojčené deti: v rozvinutých krajinách ≈130 kcal/deň (6–8 m.), ≈310 kcal (9–11 m.), ≈580 kcal (12–23 m.); pri nižšom príjme materského mlieka ≈200/300/550 kcal.',
  },
  ESPGHAN2017_CF: {
    org: 'ESPGHAN', year: 2017, type: 'guideline',
    title: 'Complementary Feeding: A Position Paper by the ESPGHAN Committee on Nutrition',
    authors: 'Fewtrell M, Bronsky J, Campoy C, et al.', pub: 'J Pediatr Gastroenterol Nutr. 2017;64(1):119–132',
    doi: '10.1097/MPG.0000000000001454', url: 'https://pubmed.ncbi.nlm.nih.gov/28027215/',
  },
  ESPGHAN2025_CAMPAIGN: {
    org: 'ESPGHAN', year: 2025, type: 'guideline',
    title: 'ESPGHAN Infant Feeding Campaign – Guidance Summary',
    authors: 'ESPGHAN', pub: 'ESPGHAN; súhrn odporúčaní (2017–2025)',
    url: 'https://www.espghan.org/dam/jcr%3Aea5c9b57-9315-44b7-b9a0-149511b96654/ESPGHAN%20Infant%20Feeding%20Campaign%20-%20Guidance%20Summary.pdf',
  },
  EFSA2019_AGE: {
    org: 'EFSA', year: 2019, type: 'sr',
    title: 'Appropriate age range for introduction of complementary feeding into an infant\'s diet',
    authors: 'EFSA NDA Panel', pub: 'EFSA Journal. 2019;17(9):5780',
    doi: '10.2903/j.efsa.2019.5780', url: 'https://www.efsa.europa.eu/en/efsajournal/pub/5780',
  },
  EFSA2013_INF: {
    org: 'EFSA', year: 2013, type: 'guideline',
    title: 'Scientific Opinion on nutrient requirements and dietary intakes of infants and young children in the European Union',
    authors: 'EFSA NDA Panel', pub: 'EFSA Journal. 2013;11(10):3408',
    doi: '10.2903/j.efsa.2013.3408', url: 'https://www.efsa.europa.eu/en/efsajournal/pub/3408',
  },
  EFSA2017_DRV: {
    org: 'EFSA', year: 2017, type: 'guideline',
    title: 'Dietary Reference Values for nutrients – Summary report',
    authors: 'EFSA', pub: 'EFSA Supporting Publications. 2017:e15121',
    doi: '10.2903/sp.efsa.2017.e15121', url: 'https://www.efsa.europa.eu/en/supporting/pub/e15121',
    note: 'Referenčné hodnoty pre dojčatá 7–11 mesiacov (napr. železo PRI 11 mg/deň, zinok PRI 2,9 mg/deň, vápnik AI 280 mg/deň, vitamín D AI 10 µg/deň).',
  },
  EFSA2015_IRON: {
    org: 'EFSA', year: 2015, type: 'guideline',
    title: 'Scientific Opinion on Dietary Reference Values for iron',
    authors: 'EFSA NDA Panel', pub: 'EFSA Journal. 2015;13(10):4254',
    doi: '10.2903/j.efsa.2015.4254', url: 'https://www.efsa.europa.eu/en/efsajournal/pub/4254',
  },
  EFSA2015_FISH: {
    org: 'EFSA', year: 2015, type: 'guideline',
    title: 'Statement on the benefits of fish/seafood consumption compared to the risks of methylmercury in fish/seafood',
    authors: 'EFSA NDA Panel', pub: 'EFSA Journal. 2015;13(1):3982',
    doi: '10.2903/j.efsa.2015.3982', url: 'https://www.efsa.europa.eu/en/press/news/150122',
  },
  EFSA2010_NITRATE: {
    org: 'EFSA', year: 2010, type: 'guideline',
    title: 'Statement on possible public health risks for infants and young children from the presence of nitrates in leafy vegetables',
    authors: 'EFSA CONTAM Panel', pub: 'EFSA Journal. 2010;8(12):1935',
    url: 'https://www.efsa.europa.eu/en/press/news/contam101209',
  },
  EAACI2021_PREV: {
    org: 'EAACI', year: 2021, type: 'guideline',
    title: 'EAACI guideline: Preventing the development of food allergy in infants and young children (2020 update)',
    authors: 'Halken S, Muraro A, de Silva D, et al.', pub: 'Pediatr Allergy Immunol. 2021;32(5):843–858',
    doi: '10.1111/pai.13496', url: 'https://pubmed.ncbi.nlm.nih.gov/33710678/',
  },
  EAACI2022_ANA: {
    org: 'EAACI', year: 2022, type: 'guideline',
    title: 'EAACI guidelines: Anaphylaxis (2021 update)',
    authors: 'Muraro A, Worm M, Alviani C, et al.', pub: 'Allergy. 2022;77(2):357–377',
    doi: '10.1111/all.15032', url: 'https://pubmed.ncbi.nlm.nih.gov/34343358/',
  },
  AAP2019_ATOPY: {
    org: 'AAP', year: 2019, type: 'guideline',
    title: 'The Effects of Early Nutritional Interventions on the Development of Atopic Disease in Infants and Children',
    authors: 'Greer FR, Sicherer SH, Burks AW; AAP Committee on Nutrition, Section on Allergy and Immunology', pub: 'Pediatrics. 2019;143(4):e20190281',
    doi: '10.1542/peds.2019-0281', url: 'https://pubmed.ncbi.nlm.nih.gov/30886111/',
  },
  NIAID2017_PEANUT: {
    org: 'NIAID (USA)', year: 2017, type: 'guideline',
    title: 'Addendum guidelines for the prevention of peanut allergy in the United States',
    authors: 'Togias A, Cooper SF, Acebal ML, et al.', pub: 'J Allergy Clin Immunol. 2017;139(1):29–44',
    doi: '10.1016/j.jaci.2016.10.010', url: 'https://www.niaid.nih.gov/sites/default/files/addendum-peanut-allergy-prevention-guidelines.pdf',
  },
  LEAP2015: {
    org: 'NEJM', year: 2015, type: 'rct',
    title: 'Randomized Trial of Peanut Consumption in Infants at Risk for Peanut Allergy (LEAP)',
    authors: 'Du Toit G, Roberts G, Sayre PH, et al.', pub: 'N Engl J Med. 2015;372(9):803–813',
    doi: '10.1056/NEJMoa1414850', url: 'https://www.nejm.org/doi/full/10.1056/NEJMoa1414850',
  },
  EAT2016: {
    org: 'NEJM', year: 2016, type: 'rct',
    title: 'Randomized Trial of Introduction of Allergenic Foods in Breast-Fed Infants (EAT)',
    authors: 'Perkin MR, Logan K, Tseng A, et al.', pub: 'N Engl J Med. 2016;374(18):1733–1743',
    doi: '10.1056/NEJMoa1514210', url: 'https://www.nejm.org/doi/full/10.1056/NEJMoa1514210',
  },
  ESPGHAN2024_CD: {
    org: 'ESPGHAN', year: 2024, type: 'guideline',
    title: 'Early diet and the risk of coeliac disease. An update 2024 position paper by the ESPGHAN special interest group on coeliac disease',
    authors: 'ESPGHAN Special Interest Group on Coeliac Disease', pub: 'J Pediatr Gastroenterol Nutr. 2024 (PMID 38847232)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/38847232/',
  },
  ESPGHAN2014_IRON: {
    org: 'ESPGHAN', year: 2014, type: 'guideline',
    title: 'Iron requirements of infants and toddlers (ESPGHAN Committee on Nutrition)',
    authors: 'Domellöf M, Braegger C, Campoy C, et al.', pub: 'J Pediatr Gastroenterol Nutr. 2014;58(1):119–129',
    doi: '10.1097/MPG.0000000000000206', url: 'https://pubmed.ncbi.nlm.nih.gov/24135983/',
  },
  ESPGHAN2013_VITD: {
    org: 'ESPGHAN', year: 2013, type: 'guideline',
    title: 'Vitamin D in the healthy European paediatric population',
    authors: 'Braegger C, Campoy C, Colomb V, et al.', pub: 'J Pediatr Gastroenterol Nutr. 2013;56(6):692–701',
    doi: '10.1097/MPG.0b013e31828f3c05', url: 'https://pubmed.ncbi.nlm.nih.gov/23708639/',
  },
  ESPGHAN2017_SUGAR: {
    org: 'ESPGHAN', year: 2017, type: 'guideline',
    title: 'Sugar in Infants, Children and Adolescents: A Position Paper of the ESPGHAN Committee on Nutrition',
    authors: 'Fidler Mis N, Braegger C, Bronsky J, et al.', pub: 'J Pediatr Gastroenterol Nutr. 2017;65(6):681–696',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28922262/',
  },
  ESPGHAN2015_ARSENIC: {
    org: 'ESPGHAN', year: 2015, type: 'guideline',
    title: 'Arsenic in rice: a cause for concern (Consensus statement of the ESPGHAN Committee on Nutrition)',
    authors: 'Hojsak I, Braegger C, Bronsky J, et al.', pub: 'J Pediatr Gastroenterol Nutr. 2015;60(1):142–145',
    doi: '10.1097/MPG.0000000000000502', url: 'https://pubmed.ncbi.nlm.nih.gov/25536328/',
  },
  TABBERS2014: {
    org: 'ESPGHAN / NASPGHAN', year: 2014, type: 'guideline',
    title: 'Evaluation and treatment of functional constipation in infants and children: evidence-based recommendations from ESPGHAN and NASPGHAN',
    authors: 'Tabbers MM, DiLorenzo C, Berger MY, et al.', pub: 'J Pediatr Gastroenterol Nutr. 2014;58(2):258–274',
    doi: '10.1097/MPG.0000000000000266', url: 'https://pubmed.ncbi.nlm.nih.gov/24345831/',
  },
  BLW_BROWN2017: {
    org: 'Curr Nutr Rep', year: 2017, type: 'sr',
    title: 'Baby-Led Weaning: The Evidence to Date',
    authors: 'Brown A, Jones SW, Rowan H', pub: 'Curr Nutr Rep. 2017;6(2):148–156',
    doi: '10.1007/s13668-017-0201-2', url: 'https://pubmed.ncbi.nlm.nih.gov/28596930/',
  },
  BLISS_CHOKING2016: {
    org: 'Pediatrics', year: 2016, type: 'rct',
    title: 'A Baby-Led Approach to Eating Solids and Risk of Choking (BLISS)',
    authors: 'Fangupo LJ, Heath AM, Williams SM, et al.', pub: 'Pediatrics. 2016;138(4):e20160772',
    doi: '10.1542/peds.2016-0772', url: 'https://pubmed.ncbi.nlm.nih.gov/27647715/',
  },
  BLISS_GROWTH2017: {
    org: 'JAMA Pediatrics', year: 2017, type: 'rct',
    title: 'Effect of a Baby-Led Approach to Complementary Feeding on Infant Growth and Overweight: A Randomized Clinical Trial',
    authors: 'Taylor RW, Williams SM, Fangupo LJ, et al.', pub: 'JAMA Pediatr. 2017;171(9):838–846',
    doi: '10.1001/jamapediatrics.2017.1284', url: 'https://pubmed.ncbi.nlm.nih.gov/28692728/',
  },
  MAIER2007: {
    org: 'Food Quality and Preference', year: 2007, type: 'obs',
    title: 'Effects of repeated exposure on acceptance of initially disliked vegetables in 7-month old infants',
    authors: 'Maier A, Chabanet C, Schaal B, Issanchou S, Leathwood P', pub: 'Food Qual Prefer. 2007;18(8):1023–1032',
    url: 'https://prodinra.inra.fr/record/21526',
    note: 'Po 8 opakovaných ponukách pôvodne odmietanej zeleniny jej príjem stúpol na úroveň obľúbenej zeleniny.',
  },
  ERC2025_PLS: {
    org: 'ERC', year: 2025, type: 'guideline',
    title: 'European Resuscitation Council Guidelines 2025: Paediatric Life Support',
    authors: 'European Resuscitation Council', pub: 'Resuscitation. 2025;215 Suppl 1:110767',
    doi: '10.1016/j.resuscitation.2025.110767', url: 'https://pubmed.ncbi.nlm.nih.gov/41117571/',
  },
  AHA2025_PBLS: {
    org: 'AHA / AAP', year: 2025, type: 'guideline',
    title: '2025 AHA/AAP Guidelines – Part 6: Pediatric Basic Life Support (Infant FBAO algorithm)',
    authors: 'American Heart Association, American Academy of Pediatrics', pub: 'Circulation / Pediatrics 2025',
    url: 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/pediatric-basic-life-support',
  },
  NHS_AVOID: {
    org: 'NHS', year: 2024, type: 'ph',
    title: 'Foods to avoid giving babies and young children',
    authors: 'National Health Service (UK)', pub: 'nhs.uk',
    url: 'https://www.nhs.uk/baby/weaning-and-feeding/foods-to-avoid-giving-babies-and-young-children/',
  },
  NHS_READY: {
    org: 'NHS', year: 2024, type: 'ph',
    title: 'Baby\'s first solid foods / Signs your baby is ready for solid foods',
    authors: 'National Health Service (UK)', pub: 'nhs.uk',
    url: 'https://www.nhs.uk/baby/weaning-and-feeding/babys-first-solid-foods/',
  },
  NHS_STORAGE: {
    org: 'NHS', year: 2026, type: 'ph',
    title: 'Storing and reheating food (Best Start in Life – safe weaning)',
    authors: 'National Health Service (UK)', pub: 'nhs.uk (posledná revízia 4. 12. 2026)',
    url: 'https://www.nhs.uk/best-start-in-life/baby/weaning/safe-weaning/storing-and-reheating-food/',
  },
  HSE_HOMEMADE: {
    org: 'HSE', year: 2024, type: 'ph',
    title: 'Homemade food for your baby (weaning)',
    authors: 'Health Service Executive (Írsko)', pub: 'hse.ie (posledná revízia 11. 11. 2024)',
    url: 'https://www.hse.ie/babies-children/weaning-eating/nutrition-baby/homemade-food/',
  },
  CDC_SOLIDS: {
    org: 'CDC', year: 2026, type: 'ph',
    title: 'When, What, and How to Introduce Solid Foods (Infant and Toddler Nutrition)',
    authors: 'Centers for Disease Control and Prevention', pub: 'cdc.gov (posledná revízia 14. 4. 2026)',
    url: 'https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/when-what-and-how-to-introduce-solid-foods.html',
  },
  CDC_CHOKING: {
    org: 'CDC', year: 2024, type: 'ph',
    title: 'Choking Hazards (Infant and Toddler Nutrition)',
    authors: 'Centers for Disease Control and Prevention', pub: 'cdc.gov',
    url: 'https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/choking-hazards.html',
  },
  CDC_LIMIT: {
    org: 'CDC', year: 2024, type: 'ph',
    title: 'Foods and Drinks to Avoid or Limit (Infant and Toddler Nutrition)',
    authors: 'Centers for Disease Control and Prevention', pub: 'cdc.gov',
    url: 'https://www.cdc.gov/nutrition/InfantandToddlerNutrition/foods-and-drinks/foods-and-drinks-to-limit.html',
  },
  HSE_NAPPIES: {
    org: 'HSE (Írsko)', year: 2024, type: 'ph',
    title: 'Dirty nappies – what is normal and when to get help (incl. pale poo)',
    authors: 'Health Service Executive, Ireland', pub: 'hse.ie',
    url: 'https://www2.hse.ie/babies-children/parenting-advice/caring-for-a-new-baby/dirty-nappies/',
  },
  WHO_MGRS2006: {
    org: 'WHO', year: 2006, type: 'db',
    title: 'WHO Child Growth Standards based on length/height, weight and age',
    authors: 'WHO Multicentre Growth Reference Study Group', pub: 'Acta Paediatr Suppl. 2006;450:76–85',
    url: 'https://pubmed.ncbi.nlm.nih.gov/16817681/',
  },
  WHO_GROWTH_TR2006: {
    org: 'WHO', year: 2006, type: 'db',
    title: 'WHO Child Growth Standards: Length/height-for-age, weight-for-age, weight-for-length… Methods and development',
    authors: 'World Health Organization', pub: 'Ženeva: WHO; 2006 (metodika LMS a výpočtu Z-skóre)',
    url: 'https://www.who.int/publications/i/item/924154693X',
  },
  USDA_SR28: {
    org: 'USDA ARS', year: 2015, type: 'db',
    title: 'USDA National Nutrient Database for Standard Reference, Release 28 (SR Legacy vo FoodData Central)',
    authors: 'U.S. Department of Agriculture, Agricultural Research Service, Nutrient Data Laboratory', pub: '2015 (SR Legacy 2018)',
    url: 'https://fdc.nal.usda.gov/',
    note: 'Pri každej potravine je uvedené NDB číslo, podľa ktorého ju nájdete vo FoodData Central (SR Legacy). Databáza neobsahuje jód; omega-3 (DHA/EPA) nie sú v použitom skrátenom súbore.',
  },
};

// Úrovne istoty pri odporúčaniach (zjednodušené podľa princípov GRADE)
export const EVIDENCE = {
  high: { label: 'Vysoká istota', desc: 'Podložené RCT alebo systematickými prehľadmi s konzistentnými výsledkami.' },
  moderate: { label: 'Stredná istota', desc: 'Dôkazy existujú, ale s obmedzeniami (menej štúdií, nepriame dôkazy).' },
  low: { label: 'Nízka istota', desc: 'Obmedzené alebo nekonzistentné dôkazy; odporúčanie je opatrné.' },
  consensus: { label: 'Odborný konsenzus', desc: 'Praktické odporúčanie odborných spoločností bez priamych štúdií (napr. bezpečnostné opatrenia).' },
};
