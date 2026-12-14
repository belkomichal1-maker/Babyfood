// Odborný obsah aplikácie. Každé odporúčanie má úroveň istoty (ev) a zoznam zdrojov (src) – viď sources.js.

export const STAGES = [
  {
    id: 1, name: 'Prvé chute', icon: '🥕', from: 0, to: 4, // týždne od začiatku príkrmov
    ageHint: 'okolo 6. mesiaca (nie pred 17. týždňom)',
    texture: 'Hladké pyré, alebo pri BLW mäkké kúsky veľkosti prsta, ktoré sa dajú roztlačiť jazykom o podnebie.',
    meals: '1 jedlo denne, postupne 2. Dojčenie pokračuje podľa potreby dieťaťa.',
    goal: 'Učenie sa novým chutiam a jedeniu, nie množstvo. Rýchlo zaradiť potraviny bohaté na železo.',
    src: ['ESPGHAN2017_CF', 'WHO2023', 'WHO_PAHO2003'], ev: 'consensus',
  },
  {
    id: 2, name: 'Rozširovanie chutí', icon: '🍐', from: 4, to: 10,
    ageHint: 'približne 7.–8. mesiac',
    texture: 'Hustejšie pyré, roztlačené vidličkou, mäkké kúsky. Do 8.–10. mesiaca prejsť na hrudkovitú stravu – dlhé zotrvanie pri hladkých pyré sa spája s neskorším odmietaním textúr.',
    meals: '2–3 jedlá denne + dojčenie.',
    goal: 'Pestrosť: zelenina, ovocie, obilniny, mäso, ryby, strukoviny, vajce, alergény.',
    src: ['ESPGHAN2017_CF', 'WHO_PAHO2003', 'ESPGHAN2025_CAMPAIGN'], ev: 'moderate',
  },
  {
    id: 3, name: 'Textúry a samostatnosť', icon: '🥄', from: 10, to: 26,
    ageHint: 'približne 9.–11. mesiac',
    texture: 'Nasekané a mäkké kúsky, prstová strava, učenie sa piť z otvoreného hrnčeka.',
    meals: '3 jedlá + 1–2 desiaty podľa apetítu + dojčenie.',
    goal: 'Samostatné jedenie, rodinné jedlá bez soli a cukru.',
    src: ['WHO_PAHO2003', 'WHO2023', 'ESPGHAN2017_CF'], ev: 'consensus',
  },
  {
    id: 4, name: 'Rodinná strava', icon: '🍽️', from: 26, to: 999,
    ageHint: 'od 12. mesiaca',
    texture: 'Upravené jedlá z rodinného stola (bez pridanej soli a cukru, bezpečné tvary).',
    meals: '3 jedlá + 2 desiaty; dojčenie môže pokračovať aj po 1. roku (WHO: do 2 rokov a dlhšie).',
    goal: 'Prechod na rodinnú stravu, pitie z hrnčeka, pravidelný režim.',
    src: ['WHO2023', 'WHO_PAHO2003'], ev: 'consensus',
  },
];

export const READINESS = {
  // Znaky, ktoré sa dajú posúdiť ešte PRED prvým jedlom (podmienka spustenia plánu)
  items: [
    { id: 'head', text: 'Udrží stabilne hlavu a krk.' },
    { id: 'sit', text: 'Sedí vzpriamene s oporou (napr. v jedálenskej stoličke) a udrží rovnováhu.' },
    { id: 'coord', text: 'Koordinuje oči, ruky a ústa – pozrie sa na predmet (napr. hračku), uchopí ho a sám si ho vloží do úst.' },
    { id: 'overall', text: 'Je zdravé a v dobrej kondícii (nie je choré, nemá horúčku) – prvé ochutnávky nezačínajte počas choroby.' },
  ],
  itemsNote: 'Nikto nečaká, že dieťa už vie jesť. Tieto znaky sa dajú pozorovať pri hre a pri sedení, bez jedla.',
  // Znaky, ktoré sa dajú overiť až pri prvých ochutnávkach (nie sú podmienkou spustenia)
  atFirstTastes: {
    title: 'Overíte až pri prvých ochutnávkach',
    items: [
      'Otvorí ústa, keď mu ponúknete lyžičku alebo kúsok jedla.',
      'Jedlo prehltne – nevytláča ho jazykom späť von na bradu. Jedlo posúva jazykom dozadu.',
    ],
    text: 'Pred prvým jedlom sa to vedieť nedá – preto to nie je podmienkou spustenia plánu. Ak dieťa pri prvých pokusoch jedlo takmer celé vytláča jazykom von, nejde o chybu ani odmietnutie. Nič nenúťte, ponúknite znova o pár dní a pri pochybnostiach sa poraďte s pediatrom. Dávenie (ťahanie jazyka dopredu, slzenie očí) je pri učení sa jesť bežné.',
    ev: 'consensus',
    src: ['NHS_READY', 'CDC_SOLIDS'],
  },
  notSigns: [
    'Záujem o jedlo a sledovanie rodičov pri jedení',
    'Žuvanie pästičiek',
    'Častejšie budenie v noci',
    'Chce sa častejšie dojčiť',
  ],
  notSignsText: 'Toto bežné správanie samo osebe NIE JE dôkazom pripravenosti – vyskytuje sa aj u detí, ktoré ešte pripravené nie sú.',
  timing: [
    { text: 'WHO odporúča výlučné dojčenie počas prvých 6 mesiacov a začiatok príkrmov v 6. mesiaci pri pokračujúcom dojčení.', ev: 'moderate', src: ['WHO2023'] },
    { text: 'ESPGHAN: príkrmy nezačínať pred 17. týždňom a neodkladať po 26. týždni; výlučné dojčenie približne 6 mesiacov je žiaduci cieľ.', ev: 'consensus', src: ['ESPGHAN2017_CF'] },
    { text: 'EFSA 2019: väčšina dojčiat nepotrebuje príkrmy pred 6. mesiacom; niektoré môžu individuálne potrebovať skôr – rozhodujú vývoj a stav dieťaťa, nie kalendár.', ev: 'moderate', src: ['EFSA2019_AGE'] },
    { text: 'Rozdiel medzi WHO a ESPGHAN vychádza najmä z toho, že WHO formuluje odporúčania pre celý svet (vrátane krajín s rizikom infekcií z nebezpečnej vody a potravín), ESPGHAN pre Európu.', ev: 'consensus', src: ['WHO2023', 'ESPGHAN2017_CF', 'ESPGHAN2025_CAMPAIGN'] },
  ],
  src: ['NHS_READY', 'CDC_SOLIDS', 'ESPGHAN2017_CF', 'WHO2023', 'EFSA2019_AGE'],
};

export const METHODS = {
  spoon: {
    name: 'Tradične lyžičkou', icon: '🥄',
    desc: 'Rodič podáva pyré lyžičkou a postupne zhrubšuje textúru.',
  },
  blw: {
    name: 'BLW (Baby-Led Weaning)', icon: '✋',
    desc: 'Dieťa si od začiatku samo berie mäkké kúsky jedla rukami; pyré lyžičkou sa nepodáva.',
  },
  combo: {
    name: 'Kombinovaný spôsob', icon: '🤝',
    desc: 'Pyré/kaše lyžičkou spolu s mäkkými kúskami na samostatné jedenie. Dieťa môže viesť lyžičku samo.',
  },
  compare: [
    { k: 'Bezpečnosť a riziko dusenia', spoon: 'Pri vhodnej textúre nízke riziko.', blw: 'V RCT BLISS (modifikované BLW s poučením rodičov) nebol rozdiel v dusení oproti kontrolnej skupine; dávenie bolo v 6. mesiaci častejšie. Mnohé deti v oboch skupinách dostávali rizikové potraviny.', combo: 'Rovnaké pravidlá ako pri BLW pre kúsky.', src: ['BLISS_CHOKING2016', 'BLW_BROWN2017'], ev: 'moderate' },
    { k: 'Výživová primeranosť (železo, energia)', spoon: 'Ľahšie kontrolovať zaradenie železa.', blw: 'Riziko nižšieho príjmu železa a energie, ak nie sú v každom jedle potraviny bohaté na železo (modifikované BLW to rieši).', combo: 'Dovoľuje cielene podať železo lyžičkou.', src: ['BLW_BROWN2017', 'ESPGHAN2017_CF'], ev: 'low' },
    { k: 'Rozvoj samostatnosti', spoon: 'Samostatnosť sa rozvíja neskôr, ak sa kúsky zavádzajú oneskorene.', blw: 'Podporuje samoreguláciu a jemnú motoriku.', combo: 'Podporuje oboje.', src: ['BLW_BROWN2017'], ev: 'low' },
    { k: 'Prijímanie textúr', spoon: 'Hrudky zaviesť do 8.–10. mesiaca.', blw: 'Kontakt s textúrami od začiatku.', combo: 'Plynulý prechod.', src: ['ESPGHAN2017_CF', 'ESPGHAN2025_CAMPAIGN'], ev: 'low' },
    { k: 'Rast a hmotnosť', spoon: '—', blw: 'RCT BLISS: bez rozdielu v BMI vo veku 12 a 24 mesiacov.', combo: '—', src: ['BLISS_GROWTH2017'], ev: 'moderate' },
    { k: 'Kvalita dôkazov', spoon: 'Dlhodobá prax, odporúčania odborných spoločností.', blw: 'Málo RCT, prevažne observačné štúdie; ESPGHAN uvádza nedostatok dôkazov o výhodách aj rizikách.', combo: 'Priamo neskúmaný; praktický kompromis.', src: ['ESPGHAN2017_CF', 'BLW_BROWN2017'], ev: 'low' },
  ],
};

export const ALLERGENS = [
  {
    id: 'mlieko', name: 'Kravské mlieko', icon: '🥛', foods: ['jogurt', 'tvaroh', 'mozzarella', 'cheddar', 'ricotta', 'mlieko', 'maslo'],
    when: 'Od začiatku príkrmov (okolo 6. mesiaca) ako súčasť jedál – jogurt, tvaroh, mlieko do kaše. Ako hlavný nápoj až po 12. mesiaci.',
    form: 'Biely nesladený jogurt, tvaroh, mlieko zapracované do kaše. Vždy pasterizované.',
    prep: 'Pasterizovaný jogurt priamo; mlieko uvarené v kaši.',
    start: 'Napr. 1–2 čajové lyžičky jogurtu, pri tolerancii postupne viac.',
    regular: 'Ponúkať pravidelne (napr. viackrát týždenne).',
    ev: 'low', evNote: 'EAACI pre kravské mlieko pre nedostatok dôkazov nedáva odporúčanie za ani proti skorému zavedeniu na prevenciu alergie.',
    src: ['EAACI2021_PREV', 'ESPGHAN2017_CF', 'EAT2016'],
  },
  {
    id: 'vajce', name: 'Vajce', icon: '🥚', foods: ['vajce'],
    when: 'Ako súčasť príkrmov, nezdržiavať (EAACI: zaviesť dobre tepelne upravené vajce).',
    form: 'Dobre tepelne upravené (natvrdo, pečené v placke) – NIE surové, nie pasterizované surové, nie namäkko.',
    prep: 'Vajce variť 10 minút, roztlačiť s vodou alebo materským mliekom; pri BLW štvrtinky.',
    start: 'Malé množstvo, napr. 1/4 čajovej lyžičky roztlačeného vajca, pri tolerancii postupne zvyšovať.',
    regular: 'Po tolerancii zaraďovať pravidelne (napr. 1–2× týždenne), aby sa tolerancia udržala.',
    ev: 'moderate', evNote: 'EAACI 2021 navrhuje zaviesť dobre uvarené vajce ako súčasť príkrmov na prevenciu alergie na vajce (stredná istota).',
    src: ['EAACI2021_PREV', 'EAT2016', 'AAP2019_ATOPY'],
  },
  {
    id: 'arasidy', name: 'Arašidy', icon: '🥜', foods: ['arasidy'],
    when: 'Ako súčasť príkrmov, nezdržiavať. Pri ťažkom ekzéme alebo alergii na vajce najprv individuálne posúdenie lekárom.',
    form: 'Hladké 100 % arašidové maslo riedené vodou/materským mliekom alebo zamiešané do kaše; arašidová múčka. NIKDY celé ani drvené arašidy.',
    prep: 'Rozmiešať do teplej kaše alebo pyré, aby sa netvorila lepkavá hrudka.',
    start: 'Napr. 1/4 čajovej lyžičky arašidového masla zamiešaného do kaše (praktický postup), postupne zvyšovať.',
    regular: 'Pravidelne každý týždeň. V štúdii LEAP dostávali deti približne 6 g arašidových bielkovín týždenne v ≥3 dávkach (≈ 2 čajové lyžičky arašidového masla 3× týždenne).',
    ev: 'moderate', evNote: 'EAACI 2021: v populáciách s vysokým výskytom alergie na arašidy zaviesť arašidy vo veku primeranej forme ako súčasť príkrmov (stredná istota). LEAP: výrazné zníženie alergie u rizikových detí.',
    src: ['EAACI2021_PREV', 'LEAP2015', 'NIAID2017_PEANUT', 'AAP2019_ATOPY'],
  },
  {
    id: 'orechy', name: 'Stromové orechy', icon: '🌰', foods: ['mandle', 'kesu', 'vlasske', 'lieskove'],
    when: 'Po zavedení arašidov a ďalších bežných alergénov, každý druh samostatne.',
    form: 'Hladké orechové maslo (100 %) alebo najjemnejšie mleté orechy v kaši. Celé a kúskované orechy nepodávať do 5 rokov.',
    prep: 'Zamiešať do kaše alebo pyré.',
    start: 'Napr. 1/4 čajovej lyžičky masla/mletých orechov.',
    regular: 'Tolerované druhy ponúkať pravidelne.',
    ev: 'low', evNote: 'Pre stromové orechy chýbajú RCT; odporúčania sa opierajú o analógiu s arašidmi a o konsenzus.',
    src: ['EAACI2021_PREV', 'CDC_CHOKING'],
  },
  {
    id: 'psenica', name: 'Pšenica (lepok)', icon: '🌾', foods: ['psenica', 'cestoviny', 'chlieb', 'kuskus'],
    when: 'Lepok kedykoľvek medzi 4. a 12. mesiacom (ESPGHAN 2024). Čas zavedenia ani dojčenie neovplyvňujú riziko celiakie.',
    form: 'Krupicová kaša, cestoviny, kúsok chleba (s nízkym obsahom soli).',
    prep: 'Krupicu uvariť; cestoviny variť do mäkka.',
    start: 'Malé množstvá; vyhnúť sa veľkým dávkam lepku v prvých týždňoch po zavedení.',
    regular: 'Bežná súčasť stravy.',
    ev: 'moderate', evNote: 'ESPGHAN 2024 – pozičný dokument k celiakii.',
    src: ['ESPGHAN2024_CD', 'EAACI2021_PREV'],
  },
  {
    id: 'soja', name: 'Sója', icon: '🫘', foods: ['tofu', 'sojove_mlieko'],
    when: 'Ako súčasť pestrej stravy po zavedení prvých potravín.',
    form: 'Tofu, sójový jogurt; sójový nápoj iba do jedál.',
    prep: 'Tofu krátko povariť alebo opiecť bez soli.',
    start: 'Malý kúsok tofu alebo 1 čajová lyžička rozmixovaného.',
    regular: 'Podľa chuti rodiny.',
    ev: 'low', evNote: 'EAACI nedáva odporúčanie pre ani proti – nedostatok dôkazov.',
    src: ['EAACI2021_PREV'],
  },
  {
    id: 'ryby', name: 'Ryby', icon: '🐟', foods: ['losos', 'treska', 'pstruh', 'sardinky', 'makrela', 'tuniak'],
    when: 'Ako súčasť príkrmov; vhodné od začiatku (zdroj DHA, jódu, vitamínu D).',
    form: 'Prepečená ryba bez kostí. Vyhýbať sa rybám s vysokým obsahom ortuti (žralok, mečiar, marlín, kráľovská makrela); tuniak obmedziť.',
    prep: 'Upiecť alebo uvariť v pare, rozdrobiť a dôkladne prebrať kosti.',
    start: 'Napr. 1 čajová lyžička rozdrobenej ryby v zeleninovom pyré.',
    regular: '1–2× týždenne rôzne druhy (prevažne tučné ryby s nízkou ortuťou).',
    ev: 'low', evNote: 'Prevencia alergie: nedostatok dôkazov (EAACI). Výživový prínos a riziká ortuti: EFSA 2015.',
    src: ['EAACI2021_PREV', 'EFSA2015_FISH', 'NHS_AVOID'],
  },
  {
    id: 'korovce', name: 'Kôrovce', icon: '🦐', foods: ['krevety'],
    when: 'Nie je nutné zavádzať prednostne; ak ich rodina jedáva, po zavedení ostatných alergénov.',
    form: 'Dôkladne tepelne upravené, jemne nasekané. Nikdy surové.',
    prep: 'Variť dovtedy, kým nie sú celé nepriehľadné; nasekať.',
    start: 'Malé množstvo nasekanej krevety v jedle.',
    regular: 'Podľa stravy rodiny.',
    ev: 'low', evNote: 'Žiadne špecifické odporúčanie EAACI – nedostatok dôkazov.',
    src: ['EAACI2021_PREV', 'NHS_AVOID'],
  },
  {
    id: 'sezam', name: 'Sezam', icon: '🫓', foods: ['tahini', 'hummus'],
    when: 'Ako súčasť pestrej stravy po zavedení prvých potravín.',
    form: 'Tahini (sezamová pasta) zamiešaná do jedla, domáci hummus. Nie celé semienka vo veľkom množstve.',
    prep: 'Rozriediť a zamiešať do pyré alebo kaše.',
    start: 'Napr. 1/4 čajovej lyžičky tahini.',
    regular: 'Po tolerancii pravidelne.',
    ev: 'low', evNote: 'EAACI nedáva odporúčanie – nedostatok dôkazov.',
    src: ['EAACI2021_PREV'],
  },
];

export const ALLERGEN_STATUSES = [
  { id: 'none', label: 'Nezavedený', color: 'gray' },
  { id: 'planned', label: 'Naplánovaný', color: 'blue' },
  { id: 'first', label: 'Prvé podanie', color: 'yellow' },
  { id: 'tolerated', label: 'Tolerovaný', color: 'green' },
  { id: 'repeated', label: 'Opakovane tolerovaný', color: 'green2' },
  { id: 'suspected', label: 'Podozrenie na reakciu', color: 'orange' },
  { id: 'confirmed', label: 'Potvrdená alergia (lekárska diagnóza)', color: 'red' },
];

export const ALLERGY_GENERAL = [
  { text: 'Nový alergén podávajte ráno alebo dopoludnia, keď je dieťa zdravé, aby ste ho mohli niekoľko hodín sledovať. V ten deň nezavádzajte inú novú potravinu.', ev: 'consensus', src: ['EAACI2021_PREV', 'NHS_READY'] },
  { text: 'Neodďaľujte alergény „pre istotu“ – odklad nechráni pred alergiou. Vajce a arašidy majú najviac dôkazov pre skoré zavedenie.', ev: 'moderate', src: ['EAACI2021_PREV', 'LEAP2015', 'EAT2016', 'AAP2019_ATOPY'] },
  { text: 'Po tolerancii pokračujte v pravidelnom podávaní – jednorazové ochutnanie nestačí na udržanie tolerancie.', ev: 'low', src: ['LEAP2015', 'NIAID2017_PEANUT'] },
  { text: 'Pri ťažkom ekzéme, už známej potravinovej alergii alebo predchádzajúcej reakcii nezavádzajte rizikové alergény doma bez individuálneho posúdenia pediatrom alebo alergológom.', ev: 'consensus', src: ['NIAID2017_PEANUT', 'EAACI2021_PREV', 'AAP2019_ATOPY'] },
  { text: 'Pri podozrení na reakciu potravinu znova nepodávajte, kým situáciu neposúdi lekár.', ev: 'consensus', src: ['EAACI2022_ANA'] },
  { text: 'Začervenanie kože okolo úst po kyslom ovocí či paradajkách je často iba kontaktné podráždenie – ak sa nešíri a dieťa nemá iné príznaky. Pri pochybnostiach to zapíšte a konzultujte.', ev: 'consensus', src: ['NHS_READY'] },
];

export const REACTION_SIGNS = {
  mild: ['Žihľavka alebo pupence okolo úst, na tvári či tele', 'Opuch pier, očí alebo tváre', 'Vracanie', 'Náhla vyrážka, svrbenie', 'Výtok z nosa, kýchanie'],
  severe: ['Ťažkosti s dýchaním, hlučné alebo pískavé dýchanie', 'Opuch jazyka alebo hrdla', 'Pretrvávajúci kašeľ, chrapľavý plač či hlas', 'Bledosť a ochabnutosť, nereaguje', 'Kolaps, strata vedomia'],
  delayed: 'Opakované silné vracanie 1–4 hodiny po jedle s bledosťou a apatiou môže byť prejavom FPIES (oneskorená, ne-IgE reakcia) – ihneď kontaktujte lekára. Zhoršenie ekzému počas dní po zavedení potraviny zapíšte a konzultujte s pediatrom.',
  src: ['EAACI2022_ANA', 'EAACI2021_PREV'],
};

export const ANAPHYLAXIS_STEPS = [
  'Volajte ihneď 112 alebo 155 (zdravotnícka záchranná služba). Povedzte „anafylaxia – dieťa“.',
  'Ak má dieťa predpísaný adrenalínový autoinjektor, použite ho hneď podľa návodu (do vonkajšej strany stehna).',
  'Dojča držte vo vodorovnej polohe; pri ťažkostiach s dýchaním v polosede. Nedvíhajte ho náhle do stoja.',
  'Ak prestane dýchať: začnite resuscitáciu podľa pokynov operátora.',
  'Aj keď sa stav zlepší, dieťa musí vyšetriť lekár (reakcia sa môže vrátiť).',
];

export const UNSAFE = [
  { name: 'Med', kind: 'food', age: 'do 12 mesiacov', why: 'Môže obsahovať spóry Clostridium botulinum – riziko dojčenského botulizmu. Platí aj pre med v pečive či kašiach.', src: ['NHS_AVOID', 'CDC_LIMIT'], ev: 'consensus' },
  { name: 'Pridaná soľ a slané potraviny', kind: 'food', age: 'do 12 mesiacov nepridávať; potom obmedziť', why: 'Nezrelé obličky; zvykanie na slanú chuť. Pozor na bujóny, údeniny, slané syry, polotovary, chipsy.', src: ['ESPGHAN2017_CF', 'NHS_AVOID'], ev: 'consensus' },
  { name: 'Pridaný cukor a sladkosti', kind: 'food', age: 'do 2 rokov sa vyhýbať', why: 'ESPGHAN: voľné cukry u dojčiat a batoliat minimalizovať; zubný kaz, nadváha, zvykanie na sladké.', src: ['ESPGHAN2017_SUGAR', 'CDC_LIMIT'], ev: 'moderate' },
  { name: 'Sladené nápoje, ovocné šťavy', kind: 'food', age: 'dojčenský vek', why: 'Sladené nápoje nepodávať. Ovocné šťavy nie sú potrebné – lepšie celé ovocie; ak, tak výnimočne a riedené. Hlavné nápoje: materské mlieko a voda.', src: ['ESPGHAN2017_SUGAR', 'ESPGHAN2025_CAMPAIGN', 'CDC_LIMIT'], ev: 'moderate' },
  { name: 'Kravské mlieko ako hlavný nápoj', kind: 'form', age: 'pred 12. mesiacom', why: 'Nízky obsah železa a riziko jeho nedostatku, vysoký obsah bielkovín. Malé množstvá do jedla (kaša, jogurt) sú v poriadku.', src: ['ESPGHAN2017_CF', 'NHS_AVOID'], ev: 'moderate' },
  { name: 'Ryžové nápoje', kind: 'food', age: 'dojčatá a malé deti', why: 'Obsah anorganického arzénu. Ryžu samotnú striedať s inými obilninami.', src: ['ESPGHAN2015_ARSENIC', 'NHS_AVOID'], ev: 'consensus' },
  { name: 'Nepasterizované mlieko a syry, plesňové a mäkké syry z nepasterizovaného mlieka', kind: 'food', age: 'dojčenský vek', why: 'Riziko listérie a iných baktérií.', src: ['NHS_AVOID', 'CDC_LIMIT'], ev: 'consensus' },
  { name: 'Surové alebo nedovarené vajcia', kind: 'form', age: 'dojčenský vek', why: 'Salmonela; z alergologického hľadiska sa odporúča dobre tepelne upravené vajce (EAACI). Vajce je vhodné – nevhodná je surová forma.', src: ['EAACI2021_PREV', 'NHS_AVOID'], ev: 'consensus' },
  { name: 'Surové a nedostatočne tepelne upravené mäso, ryby, morské plody (tatarák, sushi, surové údeniny)', kind: 'form', age: 'dojčenský a batolivý vek', why: 'Riziko bakteriálnych a parazitárnych infekcií. Mäso a ryby sú vhodné – nevhodná je surová forma.', src: ['NHS_AVOID', 'CDC_LIMIT'], ev: 'consensus' },
  { name: 'Ryby s vysokým obsahom ortuti (žralok, mečiar, marlín, kráľovská makrela)', kind: 'food', age: 'deti', why: 'Metylortuť poškodzuje vyvíjajúci sa nervový systém. Tuniak obmedziť.', src: ['EFSA2015_FISH', 'NHS_AVOID'], ev: 'moderate' },
  { name: 'Celé alebo kúskované orechy a arašidy', kind: 'form', age: 'do 5 rokov', why: 'Vysoké riziko dusenia a vdýchnutia. Orechy sú vhodné ako hladké maslo alebo jemne mleté.', src: ['NHS_AVOID', 'CDC_CHOKING'], ev: 'consensus' },
  { name: 'Okrúhle, tvrdé a lepkavé potraviny v nebezpečnej forme', kind: 'form', age: 'malé deti', why: 'Celé hrozno a cherry paradajky, popcorn, tvrdé cukríky, kúsky surovej mrkvy a jabĺk, kolieska párkov, hrudky orechového masla, žuvačky. Riešenie: štvrtiť pozdĺžne, strúhať, variť do mäkka, roztlačiť.', src: ['CDC_CHOKING', 'NHS_AVOID'], ev: 'consensus' },
  { name: 'Nápoje s kofeínom (čaj, káva, kola, energetické nápoje)', kind: 'food', age: 'deti', why: 'Kofeín nie je pre deti vhodný; čaj navyše znižuje vstrebávanie železa.', src: ['CDC_LIMIT'], ev: 'consensus' },
];

export const CHOKING = {
  gagVsChoke: {
    gag: ['Hlasné zvuky, kašeľ, dávenie', 'Jazyk vytláča jedlo dopredu', 'Môže sa začervenať, slziť oči', 'Dieťa si poradí samo – je to ochranný reflex, na začiatku príkrmov bežný', 'Rodič: zostať pokojný, nevkladať prsty do úst, nechať dieťa vykašľať'],
    choke: ['Ticho alebo len slabé zvuky – nemôže plakať ani účinne kašľať', 'Ťažko dýcha, pískavý vdych', 'Modranie alebo šednutie pier a tváre', 'Vystrašený výraz, strata vedomia', 'Rodič: IHNEĎ prvá pomoc a volať 112 / 155'],
  },
  rules: [
    'Dieťa vždy sedí vzpriamene (90°), stabilne a s oporou – v jedálenskej stoličke, nikdy nie v polohe v ležadle, autosedačke či kočíku.',
    'Dospelá osoba je pri jedení stále prítomná a dieťa sleduje.',
    'Nikdy nejesť počas lezenia, chôdze, hry ani v idúcom aute.',
    'Pri BLW si dieťa vkladá jedlo do úst samo – nevkladať mu kúsky do úst.',
    'Mäkkosť: kúsok sa musí dať roztlačiť medzi palcom a ukazovákom.',
    'Tvar: dlhé prúžky veľkosti prsta na začiatku, neskôr malé mäkké kúsky; okrúhle potraviny štvrtiť pozdĺžne.',
    'Žiadne celé orechy, celé hrozno, popcorn, tvrdé cukríky.',
  ],
  // ilustrácie: kľúč (vykreslí ui.js ako SVG), správne vs nesprávne
  items: [
    { name: 'Hrozno', bad: 'Celé bobule', good: 'Pozdĺžne na štvrtiny (ideálne ošúpané)', svg: 'grape' },
    { name: 'Cherry paradajky', bad: 'Celé', good: 'Pozdĺžne na štvrtiny', svg: 'tomato' },
    { name: 'Mrkva', bad: 'Surové kolieska a tyčinky', good: 'Uvarená do mäkka v tyčinkách, alebo jemne nastrúhaná', svg: 'carrot' },
    { name: 'Jablko', bad: 'Surové kúsky a mesiačiky', good: 'Dusené mäkké mesiačiky alebo jemne nastrúhané', svg: 'apple' },
    { name: 'Orechy', bad: 'Celé alebo nasekané orechy', good: 'Jemne mleté v kaši alebo hladké maslo', svg: 'nut' },
    { name: 'Orechové maslá', bad: 'Hrudka masla na lyžičke alebo hrubá vrstva', good: 'Rozriedené alebo zamiešané do kaše, tenká vrstva na prúžku', svg: 'butter' },
    { name: 'Mäso', bad: 'Tuhé suché kocky, párky v kolieskach', good: 'Mäkké natrhané vlákna, mleté v omáčke, párky pozdĺžne', svg: 'meat' },
    { name: 'Ryby', bad: 'S kosťami', good: 'Rozdrobené vločky, kosti prebrané prstami', svg: 'fish' },
    { name: 'Tvrdá zelenina', bad: 'Surové tvrdé kúsky (kaleráb, uhorka v kockách)', good: 'Uvarená do mäkka, prúžky', svg: 'veg' },
    { name: 'Okrúhle a tvrdé potraviny', bad: 'Popcorn, cukríky, celý hrášok, čučoriedky celé u malých detí', good: 'Roztlačené, rozpolené; popcorn a cukríky vôbec', svg: 'round' },
  ],
  src: ['CDC_CHOKING', 'NHS_AVOID', 'BLISS_CHOKING2016', 'ERC2025_PLS'],
};

export const FIRST_AID = {
  title: 'Dusenie dojčaťa (do 1 roka) – prvá pomoc',
  src: ['ERC2025_PLS', 'AHA2025_PBLS'],
  intro: 'Postup podľa odporúčaní European Resuscitation Council (ERC 2025) pre cudzie teleso v dýchacích cestách. Odporúčame absolvovať kurz prvej pomoci pre deti – aplikácia nenahrádza praktický nácvik.',
  effective: 'Ak dieťa účinne kašle (plače, dýcha, kašle hlasno): nechajte ho kašľať, nezasahujte do úst, sledujte ho. Ak kašeľ slabne, postupujte ďalej.',
  steps: [
    { t: 'Volajte o pomoc', d: 'Zakričte o pomoc. Ak je niekto pri vás, nech volá 112 alebo 155. Ak ste sami, telefón dajte na hlasitý odposluch a volajte čo najskôr – prvé kroky však neodkladajte.' },
    { t: '5 úderov medzi lopatky', d: 'Dojča položte bruškom nadol na predlaktie, hlavička nižšie ako hrudník. Podopierajte mu hlavičku za sánku (nestláčajte mäkké tkanivo pod bradou). Opierajte si ruku o stehno. Spodnou časťou dlane dajte až 5 rázných úderov medzi lopatky. Po každom údere skontrolujte, či teleso vyšlo.' },
    { t: '5 stlačení hrudníka', d: 'Ak teleso nevyšlo: otočte dojča na chrbát (hlavička nižšie), podopierajte ho na predlaktí. Na dolnej polovici hrudnej kosti (rovnaké miesto ako pri masáži srdca) urobte až 5 prudších a pomalších stlačení hrudníka (dvoma prstami alebo palcami podľa toho, ako ste boli vyškolení).' },
    { t: 'Striedajte', d: 'Striedajte 5 úderov do chrbta a 5 stlačení hrudníka, kým teleso nevyjde alebo kým dieťa nestratí vedomie. NIKDY nerobte Heimlichov manéver (stlačenie brucha) u dojčaťa. Nevyberajte teleso prstom naslepo.' },
    { t: 'Ak stratí vedomie', d: 'Volajte 112/155 (ak ešte nikto nevolal), položte dieťa na pevnú podložku, otvorte dýchacie cesty, urobte 5 úvodných vdychov a začnite resuscitáciu. Riaďte sa pokynmi operátora záchrannej služby.' },
    { t: 'Po vypudení telesa', d: 'Dieťa vždy nechajte vyšetriť lekárom – najmä ak ste robili stlačenia hrudníka alebo ak pretrváva kašeľ, ťažké dýchanie či ospalosť.' },
  ],
};

export const NUTRIENTS = [
  { id: 'fe', name: 'Železo', icon: '🩸', why: 'Zásoby železa z narodenia sa okolo 6. mesiaca míňajú a materské mlieko ho obsahuje málo. Železo je nevyhnutné pre krvotvorbu a vývoj mozgu. V 2. polroku je potreba železa na kg hmotnosti najvyššia v živote.', sources: 'Hemové (dobre vstrebateľné): hovädzie, teľacie, jahňacie, kuracie stehno, ryby. Nehemové: šošovica, cícer, fazuľa, tofu, tekvicové semienka, tahini, ovsené vločky, špenát (horšie vstrebateľné).', combo: 'Vitamín C výrazne zvyšuje vstrebávanie nehemového železa: šošovica + paprika/brokolica, ovsená kaša + jahody/kiwi/pomaranč. Mäso v jedle zvyšuje vstrebávanie železa aj z rastlín. Čaj a veľké množstvo mlieka pri jedle vstrebávanie znižujú.', ref: 'EFSA: 11 mg/deň (PRI, 7–11 mesiacov).', src: ['ESPGHAN2014_IRON', 'EFSA2015_IRON', 'ESPGHAN2017_CF', 'WHO2023'], ev: 'moderate' },
  { id: 'zn', name: 'Zinok', icon: '🛡️', why: 'Rast, imunita, hojenie. Materské mlieko po 6. mesiaci pokrýva potrebu iba čiastočne.', sources: 'Mäso, ryby, vajce, strukoviny, mliečne výrobky, semienka, ovsené vločky.', combo: 'Zdroje zinku sú často rovnaké ako zdroje železa – mäso a strukoviny pokrývajú oboje.', ref: 'EFSA: 2,9 mg/deň (PRI, 7–11 mesiacov).', src: ['EFSA2017_DRV', 'ESPGHAN2017_CF'], ev: 'moderate' },
  { id: 'protein', name: 'Bielkoviny', icon: '💪', why: 'Stavebný materiál. Dojčené deti majú bielkovín zvyčajne dostatok; nadmerný príjem bielkovín (najmä z kravského mlieka) sa spája s rýchlejším priberaním.', sources: 'Mäso, ryby, vajce, strukoviny, mliečne výrobky.', combo: 'Nie je potrebné „dosypávať“ bielkoviny; stačí pestrá strava.', ref: 'EFSA 2013 uvádza potrebu na kg hmotnosti.', src: ['EFSA2013_INF', 'ESPGHAN2017_CF'], ev: 'moderate' },
  { id: 'fat', name: 'Tuky', icon: '🫒', why: 'Hlavný zdroj energie a vitamínov A, D, E, K. Dojčatá nepotrebujú nízkotučné potraviny.', sources: 'Materské mlieko, rastlinné oleje (repkový, olivový), avokádo, orechové maslá, plnotučné mliečne výrobky, ryby.', combo: 'Do každého zeleninového pyré pridať čajovú lyžičku oleja.', ref: '', src: ['ESPGHAN2017_CF', 'EFSA2013_INF'], ev: 'consensus' },
  { id: 'omega3', name: 'Omega-3 (DHA)', icon: '🐟', why: 'Vývoj mozgu a zraku.', sources: 'DHA: tučné ryby (losos, sardinky, makrela atlantická, pstruh). ALA: repkový olej, mleté ľanové a chia semienka, vlašské orechy. Materské mlieko obsahuje DHA podľa stravy matky.', combo: 'Ryba 1–2× týždenne + repkový olej v pyré.', ref: 'EFSA: DHA 100 mg/deň (AI, 7–11 m.). Použitá databáza neobsahuje údaje o DHA – aplikácia ich preto nepočíta.', src: ['EFSA2017_DRV', 'EFSA2015_FISH'], ev: 'moderate' },
  { id: 'ca', name: 'Vápnik', icon: '🦴', why: 'Kosti a zuby.', sources: 'Materské mlieko, jogurt, tvaroh, syr, tofu (so síranom vápenatým), tahini, brokolica.', combo: 'Vápnik spolu s vitamínom D.', ref: 'EFSA: 280 mg/deň (AI, 7–11 m.) – väčšinu pokrýva materské mlieko.', src: ['EFSA2017_DRV'], ev: 'moderate' },
  { id: 'vitD', name: 'Vitamín D', icon: '☀️', why: 'Kosti, imunita. Z potravy je ho málo a materské mlieko ho takmer neobsahuje.', sources: 'Suplementácia kvapkami podľa pediatra; z potravín tučné ryby a vajce.', combo: 'ESPGHAN odporúča všetkým dojčatám v Európe 400 IU (10 µg) vitamínu D denne počas 1. roka.', ref: 'EFSA: 10 µg/deň (AI, 7–11 m.).', src: ['ESPGHAN2013_VITD', 'EFSA2017_DRV'], ev: 'moderate' },
  { id: 'b12', name: 'Vitamín B12', icon: '🧠', why: 'Krvotvorba a nervový systém. Nachádza sa iba v živočíšnych potravinách.', sources: 'Mäso, ryby, vajce, mliečne výrobky. Pri vegánskej strave matky alebo dieťaťa je nutná suplementácia pod dohľadom lekára.', combo: '', ref: 'EFSA: 1,5 µg/deň (AI, 7–11 m.).', src: ['EFSA2017_DRV', 'ESPGHAN2025_CAMPAIGN'], ev: 'moderate' },
  { id: 'iodine', name: 'Jód', icon: '🧂', why: 'Funkcia štítnej žľazy a vývoj mozgu.', sources: 'Ryby, mliečne výrobky, vajce. Obsah v materskom mlieku závisí od príjmu jódu matkou. Jódovaná soľ sa dojčatám nepridáva.', combo: 'Pravidelne ryby a mliečne výrobky. Dojčiaca matka by mala mať dostatok jódu (konzultovať s lekárom).', ref: 'EFSA: 70 µg/deň (AI, 7–11 m.). Použitá databáza neobsahuje jód – aplikácia ho nepočíta.', src: ['EFSA2017_DRV'], ev: 'moderate' },
  { id: 'fiber', name: 'Vláknina', icon: '🌾', why: 'Trávenie a pravidelná stolica. U dojčiat netreba vlákninu cielene zvyšovať – príliš veľa vlákniny znižuje energetickú hustotu stravy.', sources: 'Zelenina, ovocie, celozrnné obilniny, strukoviny.', combo: 'Pri tvrdšej stolici: slivky, hrušky, dostatok tekutín.', ref: 'Pre dojčatá nie je stanovená referenčná hodnota.', src: ['ESPGHAN2017_CF', 'TABBERS2014'], ev: 'low' },
];

// Referenčné hodnoty (EFSA) – na porovnanie zobrazujeme iba železo (materské mlieko ho takmer nepokrýva).
export const DRV_7_11 = { fe: 11, zn: 2.9, ca: 280, vitA: 250, vitC: 20, vitD: 10, b12: 1.5, folate: 80, iodine: 70 };
export const DRV_12_36 = { fe: 7, zn: 4.3, ca: 450, vitA: 250, vitC: 20, vitD: 15, b12: 1.5, folate: 120, iodine: 90 };

// Orientačná energia z príkrmov pre dojčené deti (PAHO/WHO 2003): [rozvinuté krajiny, nižší príjem MM]
export const ENERGY_RANGES = [
  { fromM: 6, toM: 9, low: 130, high: 200, label: '6–8 mesiacov' },
  { fromM: 9, toM: 12, low: 300, high: 310, label: '9–11 mesiacov' },
  { fromM: 12, toM: 24, low: 550, high: 580, label: '12–23 mesiacov' },
];

export const CALORIE_RULES = [
  'Neexistuje jeden univerzálny kalorický cieľ pre všetky deti – potreba závisí od veku, rastu, aktivity a od toho, koľko energie dieťa prijme z materského mlieka.',
  'Pri dojčení nemožno bez merania (váženie pred a po dojčení) určiť, koľko energie dieťa z mlieka prijalo. Aplikácia preto materské mlieko nepočíta a zobrazuje iba energiu z príkrmov.',
  'Orientačné hodnoty (PAHO/WHO 2003) sú priemery pre skupinu dojčených detí, nie predpis pre vaše dieťa.',
  'Nižší príjem v jednom dni nie je problém. Rozhoduje dlhodobý trend a najmä rastová krivka.',
  'Nikdy nenúťte dieťa do jedla. Rodič rozhoduje, čo a kedy ponúkne; dieťa rozhoduje, či a koľko zje (responzívne kŕmenie).',
  'V prvých týždňoch príkrmov ide o učenie sa chutí – energiu z príkrmov preto aplikácia v prvých 4 týždňoch nehodnotí voči cieľu.',
];

export const RESPONSIVE = {
  refusal: 'Odmietnutie novej potraviny je úplne normálne. Deti často potrebujú 8–10 i viac pokojných ochutnaní, kým si novú chuť obľúbia. Ponúknite ju znova o pár dní, bez nátlaku, pokojne, spolu s obľúbeným jedlom.',
  src: ['MAIER2007', 'ESPGHAN2017_CF'],
  hunger: 'Signály hladu: otvára ústa, nakláňa sa k jedlu, je nadšené. Signály sýtosti: odvracia hlavu, zatvára ústa, odtláča lyžičku, hrá sa s jedlom. Rešpektujte ich.',
};

export const DIGESTION_INFO = {
  normal: [
    'Po zavedení príkrmov sa stolica mení: je hustejšia, tmavšia, viac zapácha – je to normálne.',
    'Farba často zodpovedá jedlu (oranžová po mrkve, zelená po brokolici či špenáte, červená po cvikle).',
    'Nestrávené kúsky (napr. šupky hrachu, kukurice, rajčín) sú bežné.',
    'Frekvencia sa môže znížiť; u dojčených detí je normálny široký rozsah.',
  ],
  constipation: 'Pri tvrdej stolici: ponúknite vodu k jedlu, slivky, hrušky, ovsené vločky; obmedzte ryžu a banány, ak sa zdá, že stolicu tvrdnú. Ak pretrváva viac ako 2 týždne, je bolestivá alebo s krvou – navštívte pediatra.',
  warn: [
    { t: 'Biela, sivá alebo veľmi bledá stolica', u: 'urgent', d: 'Môže signalizovať ochorenie pečene alebo žlčových ciest – kontaktujte lekára ešte v ten deň.' },
    { t: 'Krv v stolici alebo čierna dechtovitá stolica (nie po cvikle či čučoriedkach)', u: 'urgent', d: 'Kontaktujte lekára.' },
    { t: 'Zelené (žlčové) alebo opakované vracanie', u: 'urgent', d: 'Kontaktujte lekára ihneď.' },
    { t: 'Hnačka so znakmi dehydratácie (menej mokrých plienok, suché ústa, apatia, vpadnutá fontanela)', u: 'urgent', d: 'Kontaktujte lekára alebo pohotovosť.' },
    { t: 'Tvrdé, nafúknuté, bolestivé bruško, neutíšiteľný plač', u: 'urgent', d: 'Kontaktujte lekára.' },
    { t: 'Horúčka, ospalosť, odmietanie pitia/dojčenia', u: 'doctor', d: 'Kontaktujte pediatra.' },
    { t: 'Zápcha dlhšie ako 2 týždne, bolestivé vyprázdňovanie, slabé priberanie', u: 'doctor', d: 'Dohodnite si návštevu u pediatra.' },
  ],
  disclaimer: 'Aplikácia nediagnostikuje – iba pomáha zaznamenať pozorovania a upozorniť na situácie, ktoré má posúdiť lekár.',
  src: ['HSE_NAPPIES', 'TABBERS2014', 'ESPGHAN2017_CF'],
};

export const GROWTH_INFO = [
  'Používame rastové štandardy WHO (2006), ktoré popisujú rast zdravých dojčených detí v optimálnych podmienkach.',
  'Z-skóre udáva, o koľko smerodajných odchýlok je meranie od mediánu (0 = medián). Percentil 50 = medián.',
  'Dôležitý je vývoj krivky v čase, nie jedno meranie. Deti zvyčajne rastú pozdĺž „svojej“ krivky. Výrazné pretínanie percentilových pásiem (napr. o 2 hlavné čiary) konzultujte s pediatrom.',
  'Hodnoty pod −2 alebo nad +2 Z-skóre (≈ pod 3. alebo nad 97. percentilom) treba prebrať s pediatrom – samy osebe nie sú diagnózou.',
  'Presnosť: merajte vždy rovnakým spôsobom (dĺžka poležiačky, hmotnosť bez oblečenia).',
];
