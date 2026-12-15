# BabyFood – sprievodca príkrmami

Webová aplikácia pre iPhone (PWA) na zavádzanie príkrmov: denný plán od prvej lyžičky po rodinnú stravu, denník, kalórie a živiny, alergény, bezpečnosť a dusenie, trávenie, rast podľa WHO. Po slovensky, bez registrácie, bez reklám a analytiky. Všetky údaje zostávajú v telefóne.

> Aplikácia nenahrádza pediatra. Pri akýchkoľvek pochybnostiach o zdraví dieťaťa sa poraďte s lekárom. Pri ťažkostiach s dýchaním volajte **112** alebo **155**.

---

## 1. Inštalácia do iPhonu (bez Macu, z Windows)

Aplikácia sa do iPhonu pridáva zo Safari ako ikona na ploche. Safari to dovolí len zo zabezpečenej adresy `https://…`, preto treba priečinok `www` raz nahrať na bezplatný statický hosting. Na server sa nahrá **iba kód aplikácie**; údaje o dieťati sa tam nikdy neposielajú.

### Krok 1 – nahrať aplikáciu (na počítači s Windows, cca 5 minút)

Odporúčaná možnosť – **Cloudflare Drop** alebo **Netlify Drop** (obe zadarmo):

1. Stiahnite `BabyFood-www.zip` a rozbaľte ho (pravé tlačidlo → *Extrahovať všetko*). Vznikne priečinok `BabyFood-www`, v ktorom je priamo `index.html`.
2. Otvorte v prehliadači stránku Cloudflare Drop (vyhľadajte „Cloudflare Drop“) alebo [Netlify Drop](https://app.netlify.com/drop).
3. Pretiahnite na stránku priečinok `BabyFood-www` (alebo priamo súbor ZIP).
4. Stránka sa zobrazí na dočasnej adrese. **Kliknite „Claim“ a prihláste sa / vytvorte si bezplatný účet** – inak dočasná stránka po čase zmizne (Cloudflare: 1 hodina).
5. Dostanete trvalú adresu `https://…`. Tú si pošlite do iPhonu (napr. e-mailom sebe).

Iná možnosť: **GitHub Pages** (zadarmo pri verejnom repozitári). Repozitár obsahuje workflow `.github/workflows/pages.yml`, ktorý pri každom pushi do vetvy `main` spustí výpočtové testy a nasadí priečinok `www`. Stačí raz zapnúť *Settings → Pages → Source: GitHub Actions*. Adresa je `https://<účet>.github.io/<repozitár>/`. Kód je verejný, preto sa `www/js/prefill.js` do repozitára nenahráva (pozri časť 6 „Súkromie“).

### Krok 2 – pridať na plochu iPhonu

1. Adresu otvorte v **Safari** (nie v Chrome ani v aplikácii Gmail).
2. Ťuknite na **Zdieľať** (štvorček so šípkou) → **Pridať na plochu**.
3. V iOS 26 nechajte zapnuté **„Otvoriť ako webovú aplikáciu“**. → **Pridať**.
4. Aplikáciu odteraz spúšťajte **vždy z ikony na ploche**. iOS má údaje v Safari a v aplikácii na ploche oddelené.

Po prvom spustení funguje aplikácia aj **bez internetu** (všetko je uložené v telefóne).

### Aktualizácia

Novú verziu nahráte rovnakým spôsobom na **tú istú adresu** (pretiahnutím nového priečinka `BabyFood-www`). Údaje zostanú. Pri zmene adresy by bola aplikácia pre iPhone „iná“ – údaje preneste cez export a obnovu zo zálohy.

---

## 2. Prvé spustenie

Sprievodca (5 krokov) ukáže profil dieťaťa. Ak je v aplikácii súbor `js/prefill.js`, údaje sú predvyplnené (dátum narodenia, narodenie v termíne, zdravotný stav, spôsob výživy, plánovaný začiatok); inak ich zadáte v sprievodcovi. **Meno a pohlavie aplikácia neodhaduje** – zadáte ich sami (pohlavie je potrebné pre rastové grafy WHO). Všetko sa dá kedykoľvek zmeniť v Nastaveniach.

Plán sa spustí až po vyhodnotení **znakov pripravenosti** (drží hlavu, sedí s oporou, koordinácia oko–ruka–ústa, prehĺtanie bez vytláčania jazykom, celková pripravenosť). Najskorší možný dátum je 17. týždeň (ESPGHAN), odporúčaný je okolo 6. mesiaca (WHO). Dojčenie pokračuje.

---

## 3. Zálohovanie – ako presne funguje

| Úroveň | Kedy | Kde | Chráni pred |
|---|---|---|---|
| Automatická záloha | po každom uložení, úprave aj vymazaní (bez vášho zásahu) | samostatné úložisko v aplikácii, s kontrolou integrity SHA-256 a históriou verzií | chybou zápisu, poškodením, omylom vymazanými záznamami |
| Kópia do Súborov | jedným ťuknutím: **Uložiť kópiu do Súborov** → „Uložiť do Súborov“ | aplikácia Súbory (napr. *Na mojom iPhone / BabyFood*) | odstránením aplikácie z plochy, vymazaním údajov Safari |

**Prečo nie úplne automaticky do Súborov:** iOS nedovoľuje webovej aplikácii zapisovať do priečinka v aplikácii Súbory na pozadí. Toto obmedzenie sa nedá obísť bez natívnej aplikácie (tá by potrebovala Mac alebo platený vývojársky účet Apple). Aplikácia preto ukazuje stav zálohy (zelená / oranžová / červená), počet zmien, ktoré ešte nie sú v Súboroch, a po 3 dňoch pripomenie export (dá sa zmeniť v Nastaveniach).

**Dôležité:** ak ikonu aplikácie z plochy vymažete, iOS vymaže aj jej údaje. Kópia v Súboroch zostane.

**Obnova:** Viac → Nastavenia → Zálohovanie → *Vybrať záložný súbor* (z Súborov) alebo ťuknúť na verziu v histórii. Pred obnovou sa skontroluje integrita súboru (poškodený alebo upravený súbor sa odmietne) a automaticky sa vytvorí bezpečnostná záloha aktuálneho stavu.

---

## 4. Čo aplikácia obsahuje

- **Domov** – vek, etapa, dnešný plán, kalorický ukazovateľ, železo, stav alergénov, posledné záznamy, rast, stav zálohy.
- **Denný plán a kalendár** – nové potraviny po jednej (odstup 2 dni, po alergéne 3 dni – nastaviteľné), jedlá dňa s množstvom, konzistenciou, prípravou, varovaniami a zdrojom. Zopakovať deň, odložiť potravinu, vyradiť, zmeniť poradie, vlastné potraviny. Plán sa po každej zmene prepočíta.
- **Spôsoby kŕmenia** – lyžička, BLW, kombinácia; porovnanie a voľba.
- **Potraviny** – 88 potravín v 11 kategóriách, nutričné hodnoty USDA na 100 g (surové aj tepelne upravené), riziko dusenia, bezpečné podávanie, vyhľadávanie, filtre, obľúbené, recepty s výslednou hmotnosťou.
- **Recepty** – 37 receptov bez soli a cukru pre všetky etapy (pyré, kaše, kúsky na BLW, rodinné jedlá) s postupom, živinami na porciu, alergénmi, rizikom dusenia a pravidlami skladovania (NHS, HSE). Denný plán sám navrhne recepty len zo surovín, ktoré dieťa už pozná. Recept sa dá zapísať do denníka alebo upraviť ako vlastný.
- **Alergény** – 9 hlavných alergénov, postup zavádzania, register so stavmi, história podaní, príznaky. Pri podozrení na reakciu plán alergén automaticky vynechá. Pri závažných príznakoch postup anafylaxie s tlačidlami 112/155.
- **Výživa a kalórie** – prijaté kcal = zjedené g × kcal/100 g ÷ 100; denný, týždenný a mesačný prehľad, jedlá dňa, makroživiny, železo, zinok, vápnik, vitamíny A, C, D, B12, folát. Materské mlieko sa nepočíta. Prvé 4 týždne bez cieľa, potom len orientačný rozsah; nič sa nemá vynucovať.
- **Denník, Trávenie, Rast** – záznamy jedál, odmietnutí, reakcií; stolica s upozornením na varovné farby (biela/sivá, čierna, krv); rast podľa štandardov WHO s percentilmi a Z-skóre.
- **Bezpečnosť** – dávenie vs. dusenie, správna a nesprávna príprava (ilustrácie), prvá pomoc pri dusení dojčaťa podľa ERC 2025, nevhodné potraviny (nevhodná potravina vs. nevhodná forma).
- **Odborné zdroje** – 36 zdrojov (WHO, ESPGHAN, EFSA, EAACI, AAP, NIAID, NHS, CDC, ERC, randomizované štúdie). Pri každom odporúčaní je štítok zdroja a úroveň istoty; ťuknutím sa zobrazí detail s DOI alebo odkazom.

---

## 5. Odborná kontrola a obmedzenia (úprimne)

- DOI sú uvedené len tam, kde boli overené; inak priamy odkaz na PubMed alebo vydavateľa. Odporúčania bez priamych štúdií sú označené ako *odborný konsenzus*.
- **Nutričné hodnoty:** USDA SR28 (pri každej potravine je číslo NDB). Ide o priemerné hodnoty – skutočný obsah sa líši podľa odrody a prípravy. **Jód a omega-3 (DHA)** USDA SR28 nemá, preto ich aplikácia nepočíta a len to uvádza.
- **Energetické hodnoty z príkrmov** (PAHO/WHO 2003) sú orientačné priemery pre dojčené deti, nie cieľ pre konkrétne dieťa.
- **Referenčné hodnoty živín** (EFSA) sa týkajú celej stravy vrátane materského mlieka, ktorého množstvo aplikácia nepozná. Preto sa v percentách porovnáva len železo (pri ňom je príkrm hlavným zdrojom).
- **Rast:** WHO tabuľky LMS po mesiacoch s lineárnou interpoláciou; rozdiel oproti denným tabuľkám WHO je zanedbateľný (ráda stotín Z-skóre).
- Aplikácia nestanovuje diagnózy. Pri varovných príznakoch odporúča lekára.
- Automatické testy bežali v Chromiu s emuláciou iPhonu 13. Prehliadač WebKit (Safari) sa v testovacom prostredí nedal stiahnuť, preto prvé spustenie na skutočnom iPhone je posledná kontrola – najmä zdieľanie do Súborov.

---

## 6. Súkromie

- Žiadny server s údajmi, žiadna registrácia, analytika ani reklamy. Pravidlá zabezpečenia (CSP) v `index.html` dovoľujú spojenie len s adresou, z ktorej sa aplikácia načítala (kvôli aktualizácii kódu), a aplikácia tam žiadne údaje neposiela.
- Údaje sú v úložisku Safari pre aplikáciu na ploche (IndexedDB) v tomto iPhone. Mimo telefón sa dostanú len vtedy, keď sami uložíte alebo pošlete záložný súbor.
- Jediné osobné údaje v kóde sú v súbore `www/js/prefill.js` (predvyplnený profil, použije sa iba pri prvom spustení). Na neverejnej adrese z Cloudflare/Netlify to nevadí. Pri zverejnení kódu (napr. verejný GitHub) tento súbor vymažte a spustite `node tools/gen_sw.mjs` – aplikácia sa potom na údaje opýta v sprievodcovi.

---

## 7. Pre vývoj a testy

```
www/                  aplikácia (toto sa nahrá na hosting)
  index.html, manifest.webmanifest, sw.js, icons/, css/app.css
  js/app.js           smerovanie, navigácia
  js/db.js            IndexedDB (zápisy v poradí, udalosť až po potvrdení)
  js/backup.js        automatická záloha, kontrola integrity, export, obnova
  js/plan.js          rozvrh nových potravín a jedál dňa
  js/nutrition.js     kalórie a živiny, recepty
  js/growth.js        Z-skóre a percentily WHO
  js/data/            potraviny (USDA), zdroje, odborný obsah, tabuľky WHO
  js/views/           obrazovky
tools/                generátory dát (USDA, WHO) a service workera
tests/unit/           výpočtové testy (node --test)
tests/e2e/run.mjs     test celej aplikácie v prehliadači (Playwright)
```

- Lokálne spustenie: `npx http-server www -p 8080 -c-1`, potom `http://localhost:8080`.
- Testy: `npm test` (28 výpočtových testov) a `npm run e2e` (38 testov celej aplikácie). Posledný beh: všetky prešli.
- Po zmene ktoréhokoľvek súboru vo `www` spustite `node tools/gen_sw.mjs` (nová verzia offline vyrovnávacej pamäte).
