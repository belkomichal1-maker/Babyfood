// Zbierka receptov pre príkrmy.
// – Používajú sa len potraviny z databázy (živiny USDA SR28, alergény, riziko dusenia sa preberajú z nich).
// – Hmotnosť suroviny vo výpočte je v stave uvedenom v `state` (napr. uvarená mrkva, suché vločky,
//   uvarené mäso). V postupe je uvedené, koľko pripraviť. `finalWeight` = približná hmotnosť hotového jedla.
// – Bez soli, cukru a medu. Etapa (stage) zodpovedá etapám plánu (1 Prvé chute … 4 Rodinná strava).
// – method: 'spoon' (lyžička), 'blw' (kúsky do ruky), 'both'.

export const RECIPE_SAFETY = [
  { text: 'Nesoľte a nesladte – ani bujónovými kockami, sójovou omáčkou, sirupom či medom. Med nepodávajte pred 12. mesiacom.', ev: 'consensus', src: ['NHS_AVOID', 'ESPGHAN2017_SUGAR'] },
  { text: 'Kravské mlieko môžete použiť do jedla (kaša, omáčka). Ako hlavný nápoj až po 12. mesiaci.', ev: 'moderate', src: ['NHS_AVOID', 'ESPGHAN2017_CF'] },
  { text: 'Vajcia vždy dôkladne tepelne upravte (pevný bielok aj žĺtok). Ryby podávajte bez kostí; dravé ryby s vysokým obsahom ortuti (žralok, mečiar) nepodávajte.', ev: 'consensus', src: ['NHS_AVOID', 'EFSA2015_FISH'] },
  { text: 'Uvarené jedlo ochlaďte čo najskôr (ideálne do 1–2 hodín) a dajte do chladničky alebo mrazničky. Z chladničky ho spotrebujte do 2 dní. Ryžu ochlaďte do 1 hodiny a z chladničky ju spotrebujte do 24 hodín.', ev: 'consensus', src: ['NHS_STORAGE'] },
  { text: 'Mrazte v malých porciách (napr. vo formičkách na ľad), označte dátumom a pre lepšiu chuť spotrebujte do 1 mesiaca. Rozmrazujte v chladničke alebo v mikrovlnke na režime rozmrazovania, nie pri izbovej teplote. Rozmrazené jedlo zjedzte do 24 hodín a znova ho nezmrazujte.', ev: 'consensus', src: ['NHS_STORAGE', 'HSE_HOMEMADE'] },
  { text: 'Ohrievajte len raz, kým nie je horúce v celom objeme. Po ohriatí v mikrovlnke premiešajte, nechajte vychladnúť a teplotu vždy skontrolujte.', ev: 'consensus', src: ['NHS_STORAGE', 'HSE_HOMEMADE'] },
  { text: 'Nedojedené jedlo z detskej misky vyhoďte – neuchovávajte ho ani znova neohrievajte.', ev: 'consensus', src: ['NHS_STORAGE'] },
];

const W = (g) => ({ foodId: 'voda', state: 'raw', grams: g });

export const RECIPES = [
  // ---------------------------------------------------------------- Etapa 1 – Prvé chute
  {
    id: 'r_pyre_mrkva', name: 'Mrkvové pyré', emoji: '🥕', stage: 1, method: 'spoon', time: 25, freeze: true,
    items: [{ foodId: 'mrkva', state: 'cooked', grams: 150 }, W(30)], finalWeight: 180,
    steps: [
      'Dve stredné mrkvy umyte, ošúpte a nakrájajte na kolieska.',
      'Varte v malom množstve vody alebo na pare 15–20 minút, kým nie sú úplne mäkké.',
      'Rozmixujte dohladka. Podľa potreby zrieďte vodou z varenia alebo trochou materského mlieka.',
      'Nechajte vychladnúť na teplotu tela.',
    ],
    tip: 'Na prvé ochutnávky stačí 1–2 lyžičky. Zvyšok zamrazte v malých porciách.',
  },
  {
    id: 'r_pyre_tekvica', name: 'Pyré z tekvice hokkaido', emoji: '🎃', stage: 1, method: 'spoon', time: 30, freeze: true,
    items: [{ foodId: 'tekvica', state: 'cooked', grams: 200 }], finalWeight: 200,
    steps: [
      'Tekvicu umyte a vyberte jadierka. Hokkaido nemusíte lúpať.',
      'Nakrájajte na kocky a varte na pare 12–15 minút, alebo upečte pri 180 °C asi 25 minút do mäkka.',
      'Rozmixujte dohladka, ak treba, zrieďte trochou vody.',
      'Podávajte vlažné.',
    ],
  },
  {
    id: 'r_pyre_zemiak_mrkva', name: 'Zemiakovo-mrkvové pyré s olejom', emoji: '🥔', stage: 1, method: 'spoon', time: 25, freeze: true,
    items: [{ foodId: 'zemiak', state: 'cooked', grams: 80 }, { foodId: 'mrkva', state: 'cooked', grams: 70 }, W(30), { foodId: 'repkovy', state: 'raw', grams: 3 }], finalWeight: 180,
    steps: [
      'Zemiak a mrkvu ošúpte a nakrájajte na kocky.',
      'Varte vo vode bez soli 15–20 minút do mäkka.',
      'Rozmixujte s trochou vody z varenia.',
      'Do hotového pyré vmiešajte čajovú lyžičku repkového oleja.',
    ],
    tip: 'Repkový olej dodá energiu a omega-3 mastnú kyselinu ALA. Pridávajte ho až do hotového jedla.',
  },
  {
    id: 'r_pyre_brokolica', name: 'Brokolica so zemiakom', emoji: '🥦', stage: 1, method: 'spoon', time: 25, freeze: true,
    items: [{ foodId: 'brokolica', state: 'cooked', grams: 70 }, { foodId: 'zemiak', state: 'cooked', grams: 80 }, W(30), { foodId: 'olivovy', state: 'raw', grams: 3 }], finalWeight: 180,
    steps: [
      'Zemiak ošúpte, nakrájajte a varte 10 minút vo vode bez soli.',
      'Pridajte ružičky brokolice a varte ďalších 6–8 minút do mäkka.',
      'Rozmixujte s trochou vody z varenia a olivovým olejom dohladka.',
    ],
  },
  {
    id: 'r_pyre_kuracie', name: 'Kuracie mäso s mrkvou a zemiakom', emoji: '🍗', stage: 1, method: 'spoon', time: 35, freeze: true,
    items: [{ foodId: 'kuracie', state: 'cooked', grams: 30 }, { foodId: 'mrkva', state: 'cooked', grams: 60 }, { foodId: 'zemiak', state: 'cooked', grams: 60 }, W(50), { foodId: 'repkovy', state: 'raw', grams: 3 }], finalWeight: 200,
    steps: [
      'Kuracie prsia bez kože (asi 40 g) uvarte vo vode bez soli 15–20 minút. Vnútri nesmú zostať ružové.',
      'Zemiak a mrkvu uvarte do mäkka.',
      'Mäso najprv rozmixujte samostatne s trochou vývaru dohladka, potom pridajte zeleninu a olej a rozmixujte spolu.',
    ],
    tip: 'Mäso je zdroj dobre vstrebateľného železa a zinku – patrí medzi prvé potraviny.',
    src: ['ESPGHAN2014_IRON'],
  },
  {
    id: 'r_pyre_hovadzie', name: 'Hovädzie so zemiakom a mrkvou', emoji: '🥩', stage: 1, method: 'spoon', time: 70, freeze: true,
    items: [{ foodId: 'hovadzie', state: 'cooked', grams: 30 }, { foodId: 'zemiak', state: 'cooked', grams: 60 }, { foodId: 'mrkva', state: 'cooked', grams: 60 }, W(50), { foodId: 'repkovy', state: 'raw', grams: 3 }], finalWeight: 200,
    steps: [
      'Chudé hovädzie (asi 45 g, napr. zadné) nakrájajte na kocky a varte vo vode bez soli 45–60 minút do mäkka.',
      'Posledných 20 minút pridajte nakrájaný zemiak a mrkvu.',
      'Mäso rozmixujte s vývarom dohladka, pridajte zeleninu a olej a rozmixujte spolu.',
    ],
    tip: 'Hovädzie je jeden z najlepších zdrojov železa pre dojčatá. Varte viac a zamrazte porcie.',
    src: ['ESPGHAN2014_IRON'],
  },
  {
    id: 'r_kasa_ovos', name: 'Ovsená kaša na vode', emoji: '🥣', stage: 1, method: 'spoon', time: 10, freeze: false,
    items: [{ foodId: 'ovos', state: 'raw', grams: 15 }, W(110)], finalWeight: 120,
    steps: [
      'Jemné ovsené vločky (asi 2 polievkové lyžice) zalejte vodou.',
      'Za stáleho miešania varte 3–5 minút.',
      'Na prvé ochutnávky rozmixujte dohladka, neskôr nechajte jemnú štruktúru.',
      'Nesladte. Do vlažnej kaše môžete primiešať trochu materského mlieka.',
    ],
  },
  {
    id: 'r_jablko_dusene', name: 'Dusené jablko', emoji: '🍏', stage: 1, method: 'spoon', time: 15, freeze: true,
    items: [{ foodId: 'jablko', state: 'cooked', grams: 150 }], finalWeight: 150,
    steps: [
      'Jablko ošúpte, odjadrite a nakrájajte na kocky.',
      'Duste s 2–3 lyžicami vody 8–10 minút do mäkka.',
      'Roztlačte alebo rozmixujte. Nesladte.',
    ],
    tip: 'Surové jablko na kúsky je pre malé deti rizikové. Ponúkajte ho varené alebo najemno nastrúhané.',
  },
  {
    id: 'r_hruska_banan', name: 'Hruškovo-banánové pyré', emoji: '🍐', stage: 1, method: 'spoon', time: 5, freeze: false,
    items: [{ foodId: 'hruska', state: 'raw', grams: 70 }, { foodId: 'banan', state: 'raw', grams: 60 }], finalWeight: 130,
    steps: [
      'Zrelú mäkkú hrušku ošúpte a odjadrite, banán ošúpte.',
      'Roztlačte vidličkou alebo rozmixujte dohladka.',
      'Podávajte hneď – na vzduchu hnedne.',
    ],
  },
  {
    id: 'r_blw_mrkva', name: 'Mäkké mrkvové hranolčeky na pare', emoji: '🥕', stage: 1, method: 'blw', time: 20, freeze: false,
    items: [{ foodId: 'mrkva', state: 'cooked', grams: 100 }], finalWeight: 100,
    steps: [
      'Mrkvu ošúpte a nakrájajte na hranolčeky veľkosti dospelého prsta (asi 1 cm hrubé).',
      'Varte na pare 10–15 minút, kým sa nedajú ľahko roztlačiť medzi palcom a ukazovákom.',
      'Podajte vychladnuté. Dieťa sedí vzpriamene a je stále pod dohľadom.',
    ],
    choke: 'Surová alebo nedovarená mrkva je riziko dusenia. Mäkkosť vždy skontrolujte roztlačením medzi prstami.',
  },
  {
    id: 'r_blw_batat', name: 'Pečené batátové hranolčeky', emoji: '🍠', stage: 1, method: 'blw', time: 35, freeze: false,
    items: [{ foodId: 'batat', state: 'cooked', grams: 150 }, { foodId: 'olivovy', state: 'raw', grams: 3 }], finalWeight: 140,
    steps: [
      'Batát ošúpte a nakrájajte na hranolčeky veľkosti prsta.',
      'Pokvapkajte olejom, premiešajte a pečte pri 200 °C asi 25 minút do mäkka (nie do chrumkava).',
      'Nesoľte. Nechajte vychladnúť.',
    ],
    choke: 'Chrumkavé, tvrdé okraje odrežte – kúsok musí byť mäkký v celom objeme.',
  },
  {
    id: 'r_blw_brokolica', name: 'Brokolicové ružičky na pare', emoji: '🥦', stage: 1, method: 'blw', time: 15, freeze: false,
    items: [{ foodId: 'brokolica', state: 'cooked', grams: 100 }], finalWeight: 100,
    steps: [
      'Brokolicu rozdeľte na ružičky s dlhšou stonkou, ktorá poslúži ako rúčka.',
      'Varte na pare 6–8 minút do mäkka.',
      'Podajte vychladnuté – dieťa drží stonku a obhrýza hlávku.',
    ],
  },
  {
    id: 'r_avokado_banan', name: 'Avokádovo-banánová kaša', emoji: '🥑', stage: 1, method: 'both', time: 5, freeze: false,
    items: [{ foodId: 'avokado', state: 'raw', grams: 50 }, { foodId: 'banan', state: 'raw', grams: 50 }], finalWeight: 100,
    steps: [
      'Zrelé mäkké avokádo a banán roztlačte vidličkou dohladka.',
      'Pri BLW môžete namiesto kaše podať hrubší plátok zrelého avokáda.',
      'Podávajte hneď.',
    ],
  },

  // ---------------------------------------------------------------- Etapa 2 – Rozširovanie chutí
  {
    id: 'r_sosovica_zelenina', name: 'Červená šošovica s mrkvou a brokolicou', emoji: '🫘', stage: 2, method: 'spoon', time: 25, freeze: true,
    items: [{ foodId: 'sosovica', state: 'cooked', grams: 50 }, { foodId: 'mrkva', state: 'cooked', grams: 50 }, { foodId: 'brokolica', state: 'cooked', grams: 40 }, W(30), { foodId: 'repkovy', state: 'raw', grams: 3 }], finalWeight: 170,
    steps: [
      'Červenú šošovicu (asi 20 g suchej) prepláchnite.',
      'Varte s nakrájanou mrkvou vo vode bez soli 15 minút. Posledných 6 minút pridajte brokolicu.',
      'Roztlačte alebo rozmixujte a vmiešajte olej.',
    ],
    tip: 'Vitamín C z brokolice zlepšuje vstrebávanie železa zo šošovice.',
    src: ['ESPGHAN2014_IRON'],
  },
  {
    id: 'r_kasa_ovos_jablko', name: 'Ovsená kaša s jablkom', emoji: '🍎', stage: 2, method: 'spoon', time: 15, freeze: false,
    items: [{ foodId: 'ovos', state: 'raw', grams: 20 }, W(120), { foodId: 'jablko', state: 'cooked', grams: 40 }], finalWeight: 170,
    steps: [
      'Ovsené vločky varte vo vode za stáleho miešania 3–5 minút.',
      'Jablko nastrúhajte najemno a krátko poduste, alebo použite dusené jablko.',
      'Zmiešajte. Nesladte – sladkosť dodá ovocie.',
    ],
  },
  {
    id: 'r_pseno_hruska', name: 'Pšenová kaša s hruškou', emoji: '🌾', stage: 2, method: 'spoon', time: 25, freeze: false,
    items: [{ foodId: 'pseno', state: 'cooked', grams: 80 }, { foodId: 'hruska', state: 'raw', grams: 40 }, { foodId: 'maslo', state: 'raw', grams: 3 }], finalWeight: 120,
    steps: [
      'Pšeno (asi 25 g) prepláchnite horúcou vodou.',
      'Varte v trojnásobnom množstve vody 15–20 minút do mäkka.',
      'Primiešajte roztlačenú zrelú hrušku a kúsok masla.',
    ],
  },
  {
    id: 'r_krupica_mlieko', name: 'Krupicová kaša na mlieku', emoji: '🥛', stage: 2, method: 'spoon', time: 10, freeze: false,
    items: [{ foodId: 'psenica', state: 'raw', grams: 12 }, { foodId: 'mlieko', state: 'raw', grams: 100 }, W(40)], finalWeight: 145,
    steps: [
      'Mlieko s vodou priveďte do varu.',
      'Za stáleho miešania vsypte krupicu a varte 3–4 minúty do zhustnutia.',
      'Nesladte – ak chcete, primiešajte roztlačené ovocie.',
    ],
    tip: 'Kravské mlieko je v poriadku ako súčasť jedla. Ako hlavný nápoj až po 12. mesiaci.',
  },
  {
    id: 'r_jogurt_banan_lan', name: 'Jogurt s banánom a mletým ľanom', emoji: '🍌', stage: 2, method: 'spoon', time: 5, freeze: false,
    items: [{ foodId: 'jogurt', state: 'raw', grams: 60 }, { foodId: 'banan', state: 'raw', grams: 40 }, { foodId: 'lan', state: 'raw', grams: 2 }], finalWeight: 100,
    steps: [
      'Banán roztlačte vidličkou.',
      'Zmiešajte s bielym plnotučným jogurtom bez cukru.',
      'Primiešajte štipku mletého ľanového semienka (celé semienka nepodávajte).',
    ],
  },
  {
    id: 'r_hovadzie_pohanka', name: 'Hovädzie s pohánkou a cuketou', emoji: '🥩', stage: 2, method: 'spoon', time: 60, freeze: true,
    items: [{ foodId: 'hovadzie', state: 'cooked', grams: 30 }, { foodId: 'pohanka', state: 'cooked', grams: 40 }, { foodId: 'cuketa', state: 'cooked', grams: 50 }, W(40), { foodId: 'repkovy', state: 'raw', grams: 3 }], finalWeight: 160,
    steps: [
      'Hovädzie (asi 45 g) varte vo vode bez soli 45–60 minút do mäkka.',
      'Pohánku (asi 15 g) prepláchnite a varte v dvojnásobku vody 12–15 minút.',
      'Cuketu nakrájajte a podusťe 5 minút.',
      'Mäso rozmixujte s vývarom, pridajte pohánku, cuketu a olej. Roztlačte do jemne hrudkovitej textúry.',
    ],
    src: ['ESPGHAN2014_IRON'],
  },
  {
    id: 'r_losos_zemiak', name: 'Losos so zemiakom a hráškom', emoji: '🐟', stage: 2, method: 'spoon', time: 25, freeze: true,
    items: [{ foodId: 'losos', state: 'cooked', grams: 30 }, { foodId: 'zemiak', state: 'cooked', grams: 70 }, { foodId: 'hrasok', state: 'cooked', grams: 30 }, W(30), { foodId: 'maslo', state: 'raw', grams: 3 }], finalWeight: 160,
    steps: [
      'Filet z lososa bez kože varte na pare 8–10 minút, kým sa nerozpadá na lupienky. Dôkladne skontrolujte kosti.',
      'Zemiak a hrášok uvarte do mäkka.',
      'Všetko roztlačte s trochou vody z varenia a maslom.',
    ],
    tip: 'Rybu zaraďte 1–2× týždenne. Losos je zdroj omega-3 mastnej kyseliny DHA.',
    src: ['EFSA2015_FISH'],
  },
  {
    id: 'r_treska_brokolica', name: 'Treska s brokolicou a zemiakom', emoji: '🐟', stage: 2, method: 'spoon', time: 25, freeze: true,
    items: [{ foodId: 'treska', state: 'cooked', grams: 30 }, { foodId: 'brokolica', state: 'cooked', grams: 40 }, { foodId: 'zemiak', state: 'cooked', grams: 70 }, W(30), { foodId: 'olivovy', state: 'raw', grams: 3 }], finalWeight: 170,
    steps: [
      'Tresku (filet) varte na pare 6–8 minút a dôkladne odstráňte všetky kosti.',
      'Zemiak uvarte, posledných 6 minút pridajte brokolicu.',
      'Roztlačte všetko spolu s olejom a trochou vody z varenia.',
    ],
    src: ['EFSA2015_FISH'],
  },
  {
    id: 'r_kralik_pastrnak', name: 'Králik s mrkvou a paštrnákom', emoji: '🐇', stage: 2, method: 'spoon', time: 70, freeze: true,
    items: [{ foodId: 'kralik', state: 'cooked', grams: 30 }, { foodId: 'mrkva', state: 'cooked', grams: 50 }, { foodId: 'pastrnak', state: 'cooked', grams: 50 }, W(40), { foodId: 'repkovy', state: 'raw', grams: 3 }], finalWeight: 170,
    steps: [
      'Králičie stehienko varte vo vode bez soli 50–60 minút do mäkka.',
      'Mäso oberte z kostí a dôkladne skontrolujte aj drobné kosti.',
      'Mrkvu a paštrnák uvarte vo vývare do mäkka.',
      'Rozmixujte alebo roztlačte s olejom.',
    ],
  },
  {
    id: 'r_kasa_arasidy', name: 'Ovsená kaša s arašidovým maslom', emoji: '🥜', stage: 2, method: 'spoon', time: 10, freeze: false,
    items: [{ foodId: 'ovos', state: 'raw', grams: 15 }, W(110), { foodId: 'arasidy', state: 'raw', grams: 3 }], finalWeight: 125,
    steps: [
      'Uvarte ovsenú kašu na vode.',
      'Do teplej kaše vmiešajte asi 3 g (pol čajovej lyžičky) 100 % arašidového masla bez soli a cukru, kým sa úplne nerozpustí.',
      'Nikdy nepodávajte celé arašidy ani samotnú hrudku arašidového masla.',
    ],
    tip: 'Keď dieťa arašidy toleruje, ponúkajte ich pravidelne, aby tolerancia pretrvala (pozri Alergény → Arašidy).',
    choke: 'Celé arašidy a orechy sú pre deti do 5 rokov vysoké riziko dusenia. Maslo vždy rozmiešajte do jedla.',
    src: ['LEAP2015', 'NIAID2017_PEANUT', 'EAACI2021_PREV'],
  },
  {
    id: 'r_tvaroh_broskyna', name: 'Tvaroh s broskyňou', emoji: '🍑', stage: 2, method: 'spoon', time: 5, freeze: false,
    items: [{ foodId: 'tvaroh', state: 'raw', grams: 40 }, { foodId: 'broskyna', state: 'raw', grams: 60 }], finalWeight: 100,
    steps: [
      'Zrelú broskyňu ošúpte a roztlačte vidličkou.',
      'Zmiešajte s jemným tvarohom. Ak je hustý, zrieďte lyžičkou vody.',
      'Nesladte.',
    ],
  },
  {
    id: 'r_vajce_avokado', name: 'Vajíčko natvrdo s avokádom', emoji: '🥚', stage: 2, method: 'both', time: 15, freeze: false,
    items: [{ foodId: 'vajce', state: 'cooked', grams: 25 }, { foodId: 'avokado', state: 'raw', grams: 40 }], finalWeight: 65,
    steps: [
      'Vajce varte 10 minút natvrdo – bielok aj žĺtok musia byť úplne pevné.',
      'Polovicu vajca roztlačte vidličkou s avokádom.',
      'Pri BLW podajte štvrtinky vajca natvrdo.',
    ],
    src: ['EAACI2021_PREV'],
  },

  // ---------------------------------------------------------------- Etapa 3 – Textúry a samostatnosť
  {
    id: 'r_omeleta_spenat', name: 'Špenátová omeleta na prúžky', emoji: '🍳', stage: 3, method: 'both', time: 15, freeze: false,
    items: [{ foodId: 'vajce', state: 'raw', grams: 50 }, { foodId: 'spenat', state: 'cooked', grams: 20 }, { foodId: 'olivovy', state: 'raw', grams: 3 }], finalWeight: 68,
    steps: [
      'Vajce rozšľahajte a primiešajte nasekaný uvarený špenát (mrazený rozmrazte a vytlačte).',
      'Na panvici s kvapkou oleja pečte na miernom ohni z oboch strán, kým nie je úplne prepečená – bez tekutého vajca.',
      'Nakrájajte na prúžky veľkosti prsta.',
    ],
  },
  {
    id: 'r_fasirky_hovadzie', name: 'Hovädzie fašírky so zeleninou', emoji: '🧆', stage: 3, method: 'both', time: 40, freeze: true,
    items: [{ foodId: 'hovadzie_mlete', state: 'cooked', grams: 75 }, { foodId: 'mrkva', state: 'cooked', grams: 40 }, { foodId: 'ovos', state: 'raw', grams: 15 }, { foodId: 'vajce', state: 'raw', grams: 25 }], finalWeight: 155,
    steps: [
      'Pripravte 100 g chudého mletého hovädzieho a najemno nastrúhajte mrkvu.',
      'Zmiešajte mäso, mrkvu, jemné ovsené vločky a polovicu rozšľahaného vajca. Nesoľte.',
      'Vytvarujte podlhovasté fašírky veľkosti prsta.',
      'Pečte pri 180 °C 20–25 minút, kým nie sú vnútri úplne prepečené (nie ružové).',
      'Pred podaním skontrolujte, či sa dajú roztlačiť medzi prstami.',
    ],
    tip: 'Dobrý zdroj železa na samostatné jedenie rukami.',
    src: ['ESPGHAN2014_IRON'],
  },
  {
    id: 'r_lievance_banan', name: 'Banánové lievančeky bez cukru', emoji: '🥞', stage: 3, method: 'blw', time: 20, freeze: true,
    items: [{ foodId: 'banan', state: 'raw', grams: 60 }, { foodId: 'vajce', state: 'raw', grams: 50 }, { foodId: 'ovos', state: 'raw', grams: 20 }, { foodId: 'repkovy', state: 'raw', grams: 2 }], finalWeight: 115,
    steps: [
      'Zrelý banán roztlačte, pridajte vajce a jemné ovsené vločky a premiešajte.',
      'Na panvici s kvapkou oleja pečte malé lievančeky 2–3 minúty z každej strany, kým nie sú vnútri prepečené.',
      'Podávajte vychladnuté, celé alebo nakrájané na prúžky.',
    ],
  },
  {
    id: 'r_cestoviny_hovadzie', name: 'Cestoviny s hovädzou paradajkovou omáčkou', emoji: '🍝', stage: 3, method: 'both', time: 35, freeze: true,
    items: [{ foodId: 'cestoviny', state: 'cooked', grams: 60 }, { foodId: 'hovadzie_mlete', state: 'cooked', grams: 25 }, { foodId: 'paradajka', state: 'raw', grams: 60 }, { foodId: 'mrkva', state: 'cooked', grams: 30 }, { foodId: 'olivovy', state: 'raw', grams: 3 }], finalWeight: 165,
    steps: [
      'Na kvapke oleja podusťe najemno nastrúhanú mrkvu, pridajte mleté hovädzie (asi 35 g) a opekajte, kým nie je celé prepečené.',
      'Pridajte ošúpané nakrájané paradajky (alebo pasírované paradajky bez soli) a duste 15 minút.',
      'Cestoviny uvarte do mäkka bez soli.',
      'Zmiešajte. Pre mladšie deti omáčku rozmixujte, pri BLW podajte väčšie tvary cestovín (penne, fusilli).',
    ],
    src: ['ESPGHAN2014_IRON'],
  },
  {
    id: 'r_hummus', name: 'Domáci hummus bez soli', emoji: '🫛', stage: 3, method: 'both', time: 10, freeze: false,
    items: [{ foodId: 'cicer', state: 'cooked', grams: 100 }, { foodId: 'tahini', state: 'raw', grams: 10 }, { foodId: 'olivovy', state: 'raw', grams: 5 }, W(25)], finalWeight: 140,
    steps: [
      'Uvarený cícer (konzervovaný bez soli dôkladne prepláchnite) rozmixujte s tahini, olejom a vodou dohladka.',
      'Môžete pridať kvapku citrónovej šťavy.',
      'Natrite na mäkké prúžky pečiva alebo varenej zeleniny, prípadne podajte lyžičkou.',
    ],
    choke: 'Celý cícer môže spôsobiť dusenie – v hummuse je rozmixovaný, a preto bezpečný.',
  },
  {
    id: 'r_pstruh_quinoa', name: 'Pstruh s quinoou a cuketou', emoji: '🐟', stage: 3, method: 'spoon', time: 25, freeze: true,
    items: [{ foodId: 'pstruh', state: 'cooked', grams: 30 }, { foodId: 'quinoa', state: 'cooked', grams: 50 }, { foodId: 'cuketa', state: 'cooked', grams: 50 }, { foodId: 'olivovy', state: 'raw', grams: 3 }], finalWeight: 130,
    steps: [
      'Quinou (asi 20 g) dôkladne prepláchnite a varte v dvojnásobku vody 15 minút.',
      'Filet zo pstruha upečte alebo uvarte na pare 8–10 minút a odstráňte všetky kosti.',
      'Cuketu nakrájajte na kocky a podusťe do mäkka.',
      'Zmiešajte s olejom a roztlačte do hrudkovitej textúry.',
    ],
    src: ['EFSA2015_FISH'],
  },
  {
    id: 'r_ryza_kuracie_tekvica', name: 'Kuracie rizoto s tekvicou', emoji: '🍚', stage: 3, method: 'spoon', time: 30, freeze: false,
    items: [{ foodId: 'ryza', state: 'cooked', grams: 40 }, { foodId: 'tekvica', state: 'cooked', grams: 50 }, { foodId: 'kuracie', state: 'cooked', grams: 25 }, W(30), { foodId: 'maslo', state: 'raw', grams: 3 }], finalWeight: 145,
    steps: [
      'Ryžu (asi 15 g) uvarte do mäkka.',
      'Kuracie mäso a tekvicu nakrájajte na malé kocky a duste vo vode bez soli 12–15 minút, kým mäso nie je prepečené.',
      'Primiešajte ryžu a maslo a roztlačte do mäkkej, hrudkovitej textúry.',
    ],
    tip: 'Ryžu striedajte s inými obilninami (obsahuje anorganický arzén). Uvarenú ryžu ochlaďte do 1 hodiny a spotrebujte do 24 hodín.',
    src: ['ESPGHAN2015_ARSENIC', 'NHS_STORAGE'],
  },
  {
    id: 'r_toast_avokado', name: 'Prúžky chleba s avokádom', emoji: '🍞', stage: 3, method: 'blw', time: 5, freeze: false,
    items: [{ foodId: 'chlieb', state: 'raw', grams: 25 }, { foodId: 'avokado', state: 'raw', grams: 30 }], finalWeight: 55,
    steps: [
      'Krajec celozrnného chleba s nízkym obsahom soli zľahka opečte. Ak je kôrka tvrdá, odrežte ju.',
      'Natrite roztlačeným avokádom.',
      'Nakrájajte na prúžky veľkosti prsta.',
    ],
    tip: 'Chlieb obsahuje soľ – vyberajte pečivo s nízkym obsahom soli a podávajte ho s mierou.',
    src: ['NHS_AVOID'],
  },
  {
    id: 'r_jogurt_cucoriedky', name: 'Jogurt s rozpučenými čučoriedkami', emoji: '🫐', stage: 3, method: 'spoon', time: 5, freeze: false,
    items: [{ foodId: 'jogurt', state: 'raw', grams: 70 }, { foodId: 'cucoriedky', state: 'raw', grams: 30 }], finalWeight: 100,
    steps: [
      'Čučoriedky roztlačte vidličkou.',
      'Zmiešajte s bielym plnotučným jogurtom bez cukru.',
    ],
    choke: 'Celé čučoriedky môžu spôsobiť dusenie – vždy ich roztlačte alebo rozpučte medzi prstami.',
  },

  // ---------------------------------------------------------------- Etapa 4 – Rodinná strava
  {
    id: 'r_rodina_dal', name: 'Šošovicový dal pre celú rodinu', emoji: '🍛', stage: 4, method: 'both', time: 35, freeze: true, family: true,
    items: [{ foodId: 'sosovica', state: 'cooked', grams: 250 }, { foodId: 'mrkva', state: 'cooked', grams: 100 }, { foodId: 'zemiak', state: 'cooked', grams: 150 }, { foodId: 'paradajka', state: 'raw', grams: 150 }, { foodId: 'repkovy', state: 'raw', grams: 10 }, W(100)], finalWeight: 720,
    steps: [
      'Na oleji krátko podusťe nakrájanú mrkvu a zemiak (voliteľne cibuľu, cesnak, rascu či kurkumu – vo výpočte nie sú).',
      'Pridajte prepláchnutú červenú šošovicu (asi 100 g suchej), nakrájané paradajky a vodu. Varte 20 minút do mäkka.',
      'Porciu pre dieťa odoberte pred solením. Dospelým dosoľte až na tanieri.',
      'Dieťaťu podajte roztlačené alebo s mäkkými kúskami.',
    ],
    tip: 'Rodinné jedlo: dieťa je to isté, čo ostatní – len bez soli a v bezpečnej forme.',
  },
  {
    id: 'r_rodina_losos', name: 'Pečený losos so zemiakmi a brokolicou', emoji: '🐟', stage: 4, method: 'both', time: 40, freeze: false, family: true,
    items: [{ foodId: 'losos', state: 'cooked', grams: 200 }, { foodId: 'zemiak', state: 'cooked', grams: 300 }, { foodId: 'brokolica', state: 'cooked', grams: 200 }, { foodId: 'olivovy', state: 'raw', grams: 15 }], finalWeight: 680,
    steps: [
      'Zemiaky nakrájajte na mesiačiky, pokvapkajte olejom a pečte pri 200 °C 20 minút.',
      'Pridajte filet z lososa a ružičky brokolice a pečte ďalších 12–15 minút, kým sa ryba nerozpadá na lupienky.',
      'Porciu pre dieťa odoberte pred solením a dôkladne skontrolujte kosti.',
      'Dieťaťu podajte rybu na lupienkoch, zemiaky a brokolicu v mäkkých kúskoch.',
    ],
    src: ['EFSA2015_FISH'],
  },
  {
    id: 'r_rodina_cestoviny_syr', name: 'Cestoviny s brokolicou a syrovou omáčkou', emoji: '🧀', stage: 4, method: 'both', time: 25, freeze: false, family: true,
    items: [{ foodId: 'cestoviny', state: 'cooked', grams: 300 }, { foodId: 'brokolica', state: 'cooked', grams: 200 }, { foodId: 'cheddar', state: 'raw', grams: 40 }, { foodId: 'mlieko', state: 'raw', grams: 150 }, { foodId: 'maslo', state: 'raw', grams: 10 }], finalWeight: 660,
    steps: [
      'Cestoviny uvarte bez soli, posledných 6 minút pridajte ružičky brokolice.',
      'V hrnčeku rozpustite maslo, prilejte mlieko a vmiešajte nastrúhaný syr, kým sa nerozpustí.',
      'Zmiešajte s cestovinami. Porciu pre dieťa odoberte pred solením.',
    ],
    tip: 'Syr obsahuje soľ – v rodinnom jedle ho použite s mierou a ďalšiu soľ pridajte len dospelým.',
    src: ['NHS_AVOID'],
  },
];
