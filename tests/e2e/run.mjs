// E2E test celej aplikácie v mobilnom prehliadači (Chromium s emuláciou iPhone 13).
// Spustenie: npx http-server www -p 8080 -c-1 &  node tests/e2e/run.mjs
// Premenné: PW_PATH (cesta k playwright), CHROME (cesta k Chrome), BASE (URL)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const PW = process.env.PW_PATH || '/opt/node22/lib/node_modules/playwright/index.mjs';
const { chromium, devices } = await import(PW);
const BASE = process.env.BASE || 'http://localhost:8080/';
const SHOTS = process.env.SHOTS || '/tmp/shots';
mkdirSync(SHOTS, { recursive: true });

const results = [];
let failed = 0;
async function test(name, fn) {
  try { await fn(); results.push(['PASS', name]); }
  catch (e) { failed++; results.push(['FAIL', name, e.message.split('\n')[0]]); }
}
function assert(c, m) { if (!c) throw new Error(m); }

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
const context = await browser.newContext({ ...devices['iPhone 13'], locale: 'sk-SK', timezoneId: 'Europe/Bratislava', acceptDownloads: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

const today = await page.evaluate(() => 0).then(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
const go = async (r) => { await page.evaluate((h) => { location.hash = h; }, '#/' + r); await page.waitForTimeout(350); };
const shot = (n) => page.screenshot({ path: `${SHOTS}/${n}.png`, fullPage: false });
const click = async (sel) => { await page.locator(sel).first().click(); await page.waitForTimeout(250); };
const sheet = () => page.locator('.sheet-wrap').last();
const backupCount = () => page.evaluate(() => new Promise((res) => { const r = indexedDB.open('babyfood-backups'); r.onsuccess = () => { const q = r.result.transaction('versions').objectStore('versions').count(); q.onsuccess = () => res(q.result); }; }));
const bkStatus = () => page.evaluate(() => new Promise((res) => { const r = indexedDB.open('babyfood-backups'); r.onsuccess = () => { const q = r.result.transaction('meta').objectStore('meta').get('status'); q.onsuccess = () => res(q.result); }; }));
const waitBackup = async () => { for (let i = 0; i < 30; i++) { const s = await bkStatus(); if (s && s.lastRevision >= s.changeCounter) return s; await page.waitForTimeout(150); } throw new Error('záloha nedobehla'); };

// Fiktívny predvyplnený profil na testy (skutočný prefill.js sa nepoužije)
const FIX = { birthDate: '2026-07-01', term: 'V termíne', health: 'Zdravé dieťa', feeding: 'Výlučné dojčenie', plannedStart: '2027-01' };
await context.route('**/js/prefill.js', (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: `export const PREFILL = ${JSON.stringify(FIX)};` }));
await page.goto(BASE);
await page.waitForTimeout(1200);

await test('Prvé spustenie zobrazí sprievodcu', async () => {
  assert(await page.locator('text=BabyFood').count() > 0, 'chýba úvod');
  await shot('01-onboarding');
});
await test('Sprievodca: predvyplnený profil, meno a pohlavie', async () => {
  await click('[data-act=next]');
  const txt = await page.locator('#main').innerText();
  assert(await page.inputValue('[name=birthDate]') === FIX.birthDate && txt.includes('1. júla 2026'), 'dátum narodenia nie je predvyplnený');
  assert(await page.inputValue('[name=feeding]') === 'Výlučné dojčenie' && await page.inputValue('[name=term]') === 'V termíne' && await page.inputValue('[name=plannedStart]') === '2027-01' && txt.includes('Slovensko'), 'chýbajú predvyplnené údaje');
  await page.fill('[name=name]', 'Testík');
  await page.selectOption('[name=sex]', 'F');
  await shot('02-onboarding-profile');
  await click('[data-act=next]');
  await click('[data-act=method][data-v=combo]');
  await click('[data-act=next]');
  await shot('03-onboarding-backup');
  await click('[data-act=next]');
  await click('[data-act=next]');
  assert(page.url().includes('readiness'), 'po sprievodcovi nie je pripravenosť: ' + page.url());
});
await test('Plán sa nedá spustiť bez pripravenosti', async () => {
  assert(await page.locator('[data-act=start]').isDisabled(), 'tlačidlo štartu by malo byť neaktívne');
});
await test('Vyhodnotenie pripravenosti a spustenie plánu', async () => {
  const rt = await page.locator('#main').innerText();
  assert(rt.includes('Overíte až pri prvých ochutnávkach') && !rt.includes('vymizol vytláčací reflex'), 'prehĺtanie má byť až pri prvých ochutnávkach');
  for (const id of ['head', 'sit', 'coord', 'overall']) { await page.locator(`[data-act=ready][data-id=${id}]`).check(); await page.waitForTimeout(300); }
  await shot('04-readiness');
  await page.fill('[name=start]', today);
  await click('[data-act=start]');
  await page.waitForTimeout(400);
  assert(page.url().includes('#/plan'), 'nepresmerovalo na plán');
  const t = await page.locator('#main').innerText();
  assert(t.includes('Mrkva'), 'prvý deň nemá mrkvu');
  assert(t.includes('Pri prvých ochutnávkach sledujte'), 'chýba upozornenie na prehĺtanie v prvých dňoch');
  await shot('05-plan-day1');
});
await test('Domovská obrazovka: vek, etapa, plán, kalórie, alergény', async () => {
  await go('home');
  const t = await page.locator('#main').innerText();
  assert(/mesiac/.test(t), 'chýba vek');
  assert(t.includes('Prvé chute'), 'chýba etapa');
  assert(t.includes('Dnešný plán'), 'chýba plán');
  assert(t.includes('Energia z príkrmov'), 'chýba kalorický ukazovateľ');
  assert(t.includes('Železo'), 'chýba železo');
  await shot('06-home');
});

let n0;
await test('Záznam jedla z plánu + automatický výpočet kalórií', async () => {
  n0 = await backupCount();
  await go('plan');
  await click('[data-act=log][data-food=mrkva]');
  const s = sheet();
  await s.locator('[name=offeredG]').fill('30');
  await s.locator('[name=eatenG]').fill('20');
  await page.waitForTimeout(200);
  const calc = await s.locator('[data-calc]').innerText();
  // mrkva varená 35 kcal/100 g → 20 g = 7 kcal
  assert(calc.includes('7 kcal'), 'nesprávny výpočet: ' + calc);
  await s.locator('[data-group=response] [data-v=chutilo]').click();
  await shot('07-entry-form');
  await s.locator('[data-save]').click();
  await page.waitForTimeout(500);
});
await test('Automatická záloha po novom zázname', async () => {
  const st = await waitBackup();
  const n1 = await backupCount();
  assert(n1 > n0, `počet záloh sa nezvýšil (${n0} → ${n1})`);
  assert(st.lastSuccessAt, 'chýba čas zálohy');
});
await test('Úprava záznamu + záloha po úprave', async () => {
  const before = (await bkStatus()).changeCounter;
  await go('diary');
  await click('[data-act=edit-entry]');
  await sheet().locator('[name=eatenG]').fill('25');
  await sheet().locator('[data-save]').click();
  await page.waitForTimeout(500);
  const st = await waitBackup();
  assert(st.changeCounter > before && st.lastRevision === st.changeCounter, 'záloha po úprave neprebehla');
  const t = await page.locator('#main').innerText();
  assert(t.includes('25 z 30 g'), 'úprava sa neprejavila');
});
await test('Súhrn dňa v denníku', async () => {
  const t = await page.locator('#main').innerText();
  assert(t.includes('Súhrn dňa'), 'chýba súhrn');
  assert(/9 kcal/.test(t), 'súhrn kcal (25 g × 35/100 ≈ 9): ' + t.slice(0, 300));
});
await test('Odmietnutie potraviny – vysvetlenie a zápis', async () => {
  await go('plan');
  await click('[data-act=refused]');
  assert(await sheet().locator('text=8–10').count() > 0, 'chýba vysvetlenie opakovaného ponúkania');
  await sheet().locator('[data-close]').first().click();
  await page.waitForTimeout(200);
});
await test('Zopakovať deň posunie nové potraviny', async () => {
  await go(`plan?d=${today}`);
  await click('[data-act=repeat]');
  await go('calendar');
  const t = await page.locator('#main').innerText();
  assert(t.includes('🔁') || (await page.locator('.cal-d .em:text("🔁")').count()) > 0, 'chýba opakovaný deň v kalendári');
  await shot('08-calendar');
});
await test('Odložiť potravinu a zmena poradia prepočíta plán', async () => {
  await go('order');
  const firstBefore = await page.locator('.li .t').nth(1).innerText();
  await click('[data-act=mv][data-i="1"][data-dir="1"]');
  const firstAfter = await page.locator('.li .t').nth(1).innerText();
  assert(firstBefore !== firstAfter, 'poradie sa nezmenilo');
  await shot('09-order');
});
await test('Databáza potravín: vyhľadávanie a filter', async () => {
  await go('foods');
  await page.fill('[data-q]', 'losos');
  await page.waitForTimeout(200);
  const items = await page.locator('[data-list] .li').count();
  assert(items === 1, 'vyhľadávanie losos: ' + items);
  await page.fill('[data-q]', '');
  await page.waitForTimeout(150);
  await click('[data-act=filter][data-v=iron]');
  const t = await page.locator('[data-list]').innerText();
  assert(t.includes('Hovädzie') && !t.includes('Banán'), 'filter železa');
  await click('[data-act=filter][data-v=all]');
  await shot('10-foods');
});
await test('Detail potraviny: surová vs. tepelne upravená, obľúbené', async () => {
  await go('food/mrkva');
  let t = await page.locator('#main').innerText();
  assert(t.includes('35') && t.includes('NDB 11125'), 'varená mrkva');
  await click('[data-act=state][data-s=raw]');
  t = await page.locator('#main').innerText();
  assert(t.includes('41') && t.includes('NDB 11124'), 'surová mrkva');
  await click('[data-act=fav]');
  await shot('11-food-detail');
  await go('foods');
  await click('[data-act=filter][data-v=fav]');
  assert((await page.locator('[data-list] .li').count()) === 1, 'obľúbené');
  await click('[data-act=filter][data-v=all]');
});
await test('Vlastná potravina – pridanie, zaradenie do plánu', async () => {
  await go('foods');
  await click('[data-act=add-custom]');
  const s = sheet();
  await s.locator('[name=name]').fill('Domáca kaša test');
  await s.locator('[name=cat]').selectOption('obilniny');
  await s.locator('[name=n_kcal]').fill('80');
  await s.locator('[name=n_fe]').fill('1,5');
  await s.locator('[name=inPlan]').check();
  await s.locator('[data-save]').click();
  await page.waitForTimeout(500);
  await page.fill('[data-q]', 'Domáca');
  await page.waitForTimeout(150);
  assert((await page.locator('[data-list] .li').count()) === 1, 'vlastná potravina sa nenašla');
});
await test('Recept: viac ingrediencií + výsledná hmotnosť', async () => {
  await go('recipes');
  await click('[data-act=rtab][data-v=mine]');
  await click('[data-act=new]');
  const s = sheet();
  await s.locator('[name=name]').fill('Mrkvové pyré s olejom');
  for (const id of ['mrkva', 'repkovy']) {
    await s.locator('[data-add]').click();
    await page.waitForTimeout(250);
    const pick = sheet();
    await pick.locator(`[data-pick=${id}]`).click();
    await page.waitForTimeout(250);
  }
  const g = sheet().locator('[data-g]');
  await g.nth(0).fill('100');
  await g.nth(1).fill('5');
  await sheet().locator('[name=finalWeight]').fill('100');
  await page.waitForTimeout(150);
  const sum = await sheet().locator('[data-sum]').innerText();
  // 100 g mrkvy (35 kcal) + 5 g oleja (44,2 kcal) = 79 kcal na 100 g
  assert(sum.includes('79 kcal'), 'recept: ' + sum);
  await shot('12-recipe');
  await sheet().locator('[data-save]').click();
  await page.waitForTimeout(400);
});
await test('Záznam receptu do denníka prepočíta zjedené množstvo', async () => {
  await go('diary');
  await click('[data-act=add]');
  await sheet().locator('[data-cat=recept]').click();
  await page.waitForTimeout(150);
  await sheet().locator('[data-pick-recipe]').first().click();
  await page.waitForTimeout(300);
  const s = sheet();
  await s.locator('[name=offeredG]').fill('50');
  await s.locator('[name=eatenG]').fill('50');
  await page.waitForTimeout(150);
  const calc = await s.locator('[data-calc]').innerText();
  assert(/(39|40) kcal/.test(calc), 'recept 50 g: ' + calc);
  await s.locator('[data-save]').click();
  await page.waitForTimeout(400);
});
await test('Recepty z aplikácie: zoznam len zo známych surovín, detail', async () => {
  await go('recipes');
  await click('[data-act=rtab][data-v=app]');
  let t = await page.locator('#main').innerText();
  assert(t.includes('Z aplikácie') && t.includes('Mrkvové pyré'), 'zoznam receptov');
  assert(!t.includes('Losos so zemiakom'), 'filter známych surovín nefunguje');
  await click('[data-act=fit]');
  t = await page.locator('#main').innerText();
  assert(t.includes('Losos so zemiakom') && t.includes('ešte nepozná'), 'bez filtra má byť aj nezavedený recept s označením');
  await click('[data-act=fit]');
  await shot('22-recipes');
  await go('recipe/r_pyre_mrkva');
  t = await page.locator('#main').innerText();
  for (const k of ['Suroviny', 'Postup', 'Ako podať', 'Živiny v porcii', 'Skladovanie', 'Všetky suroviny už dieťa pozná', 'do 2 dní']) assert(t.includes(k), 'detail: chýba ' + k);
  await shot('23-recipe-detail');
  await go('recipe/r_losos_zemiak');
  t = await page.locator('#main').innerText();
  assert(t.includes('Ešte nezavedené') && t.includes('Losos'), 'nezavedené suroviny');
  assert(t.includes('Ryby'), 'alergén ryby');
});
await test('Recept z aplikácie do denníka: kalórie podľa zjedeného množstva', async () => {
  await go('recipe/r_pyre_mrkva');
  await click('[data-act=log]');
  await page.waitForTimeout(300);
  const s = sheet();
  await s.locator('[name=offeredG]').fill('30');
  await s.locator('[name=eatenG]').fill('30');
  await page.waitForTimeout(150);
  const calc = await s.locator('[data-calc]').innerText();
  assert(/\b9 kcal/.test(calc), 'mrkvové pyré 30 g: ' + calc);
  await s.locator('[data-save]').click();
  await page.waitForTimeout(400);
  await go('diary');
  assert((await page.locator('#main').innerText()).includes('Mrkvové pyré'), 'záznam v denníku');
});
await test('Plán: návrhy receptov na deň len zo známych surovín', async () => {
  await go('plan');
  const box = page.locator('#recipe-suggestions');
  assert(await box.count() === 1, 'chýbajú návrhy receptov');
  const t = await box.innerText();
  assert(/Mrkv/.test(t), 'v prvý deň má byť recept z mrkvy: ' + t);
  assert(!/Losos|Hovädzie|Šošovica/.test(t), 'návrh obsahuje nezavedenú surovinu: ' + t);
});
await test('Alergén: záznam s príznakmi → podozrenie, plán ho vynechá', async () => {
  await go('allergen/vajce');
  await click('[data-act=add-log]');
  const s = sheet();
  await s.locator('[name=amount]').fill('2');
  await s.locator('[data-sym] [data-v="Žihľavka / pupence"]').click();
  await s.locator('[name=onset]').fill('20');
  await s.locator('[data-save]').click();
  await page.waitForTimeout(500);
  const t = await page.locator('#main').innerText();
  assert(t.includes('Podozrenie na reakciu'), 'stav nie je podozrenie');
  assert(t.includes('znova nepodávajte'), 'chýba upozornenie');
  await shot('13-allergen');
  await go('order');
  const ord = await page.locator('#main').innerText();
  assert(/Vajce[^\n]*\n?[^\n]*Podozrenie na reakciu/.test(ord), 'vajce nie je označené');
});
await test('Závažné príznaky → postup anafylaxie s 112/155', async () => {
  await go('allergen/mlieko');
  await click('[data-act=add-log]');
  const s = sheet();
  await s.locator('[data-sym] [data-v="Ťažkosti s dýchaním"]').click();
  await s.locator('[name=severity]').selectOption('severe');
  await s.locator('[data-save]').click();
  await page.waitForTimeout(500);
  assert(await page.locator('a[href="tel:112"]').count() > 0 && await page.locator('a[href="tel:155"]').count() > 0, 'chýbajú tiesňové čísla');
  await shot('14-anaphylaxis');
  await page.locator('.sheet-wrap [data-close]').last().click();
});
await test('Ručné nastavenie potvrdenej alergie vyžaduje poznámku', async () => {
  await go('allergen/mlieko');
  await click('[data-act=set-status]');
  await sheet().locator('[data-st=confirmed]').click();
  await page.waitForTimeout(200);
  assert(await page.locator('.sheet-wrap').count() > 0, 'malo zostať otvorené');
  await sheet().locator('[name=note]').fill('Diagnostikoval alergológ');
  await sheet().locator('[data-st=confirmed]').click();
  await page.waitForTimeout(400);
  assert((await page.locator('#main').innerText()).includes('Potvrdená alergia'), 'stav nepotvrdený');
});
await test('Trávenie: biela stolica → upozornenie na lekára', async () => {
  await go('digestion');
  await click('[data-act=add]');
  const s = sheet();
  await s.locator('[data-one=cons] [data-v=makka]').click();
  await s.locator('[data-one=color] [data-v=biela]').click();
  await page.waitForTimeout(100);
  assert(!(await s.locator('[data-alert]').isHidden()), 'chýba upozornenie');
  await s.locator('[data-save]').click();
  await page.waitForTimeout(400);
  assert((await page.locator('#main').innerText()).includes('pečene'), 'upozornenie po uložení');
  await shot('15-digestion');
});
await test('Rast: meranie, Z-skóre a percentil (WHO)', async () => {
  await go('growth');
  await click('[data-act=add]');
  const s = sheet();
  // budúci dátum musí byť odmietnutý
  await s.locator('[name=date]').fill('2099-01-01');
  await s.locator('[name=weight]').fill('7');
  await s.locator('[data-save]').click();
  await page.waitForTimeout(200);
  assert(await sheet().locator('[data-save]').count() === 1, 'budúci dátum sa uložil');
  // dievča nar. 1.7.2026 → meranie 1.11.2026 (123 dní = 4,04 mes.), medián WHO hmotnosti dievčat v 4. mesiaci 6,4237 kg
  // → očakávame Z-skóre ≈ 0 (±0,05), percentil 49–51
  await s.locator('[name=date]').fill('2026-11-01');
  await s.locator('[name=weight]').fill('6,424');
  await s.locator('[name=length]').fill('62,1');
  await s.locator('[name=head]').fill('40,6');
  await s.locator('[data-save]').click();
  await page.waitForTimeout(400);
  const t = await page.locator('#main').innerText();
  assert(/P(49|50|51) · Z -?0[,.]0\d/.test(t), 'percentil mediánu: ' + t.slice(t.indexOf('Merania'), t.indexOf('Merania') + 300));
  await shot('16-growth');
});
await test('Vymazanie záznamu + záloha po vymazaní', async () => {
  const before = (await bkStatus()).changeCounter;
  await go('diary');
  const cnt = await page.locator('[data-act=edit-entry]').count();
  await click('[data-act=edit-entry]');
  await sheet().locator('[data-del]').click();
  await page.waitForTimeout(250);
  await page.locator('.sheet-wrap [data-yes]').click();
  await page.waitForTimeout(500);
  const st = await waitBackup();
  assert(st.changeCounter > before, 'záloha po vymazaní');
  assert((await page.locator('[data-act=edit-entry]').count()) === cnt - 1, 'záznam sa nevymazal');
});
await test('Výživa: grafy, makro a mikroživiny', async () => {
  await go('nutrition');
  const t = await page.locator('#main').innerText();
  for (const k of ['Denný príjem energie', 'Týždenný priemer', 'Mesačný vývoj', 'Pestrosť stravy', 'Zastúpenie kategórií', 'Vitamín D', 'Jód']) assert(t.includes(k), 'chýba ' + k);
  assert((await page.locator('[data-chart] svg').count()) >= 4, 'grafy');
  await shot('17-nutrition');
});
await test('Bezpečnosť, prvá pomoc, nevhodné potraviny, zdroje', async () => {
  await go('safety'); let t = await page.locator('#main').innerText();
  assert(t.includes('Hrozno') && t.includes('Dávenie'), 'bezpečnosť');
  await shot('18-safety');
  await go('firstaid'); t = await page.locator('#main').innerText();
  assert(t.includes('5 úderov') && t.includes('5 stlačení'), 'prvá pomoc');
  await go('unsafe'); t = await page.locator('#main').innerText();
  assert(t.includes('Med') && t.includes('nevhodná forma'), 'nevhodné');
  await go('sources'); t = await page.locator('#main').innerText();
  assert(t.includes('10.1097/MPG.0000000000001454'), 'zdroje');
  await shot('18b-sources');
});
await test('Zdroj je dohľadateľný priamo z odporúčania', async () => {
  await go('allergen/arasidy');
  await click('.src-link');
  const t = await sheet().innerText();
  assert(t.includes('DOI') || t.includes('Odkaz'), 'detail zdroja');
  await page.locator('.sheet-wrap [data-close]').last().click();
});
let exported;
await test('Export zálohy do súboru', async () => {
  await go('backup');
  await page.waitForTimeout(300);
  const [dl] = await Promise.all([page.waitForEvent('download'), click('[data-act=export]')]);
  const path = `${SHOTS}/backup.json`;
  await dl.saveAs(path);
  exported = readFileSync(path, 'utf8');
  const env = JSON.parse(exported);
  assert(env.format === 'babyfood-backup' && env.checksum && env.data.diary.length >= 1, 'obsah zálohy');
  await page.waitForTimeout(300);
  await shot('19-backup');
});
await test('Obnova: poškodený súbor je odmietnutý', async () => {
  const env = JSON.parse(exported);
  env.data.diary[0].eatenG = 999;
  writeFileSync(`${SHOTS}/tampered.json`, JSON.stringify(env));
  await page.setInputFiles('#restore-file', `${SHOTS}/tampered.json`);
  await page.waitForTimeout(500);
  assert((await sheet().innerText()).includes('integrity'), 'poškodenie nezistené');
  await page.locator('.sheet-wrap [data-close]').last().click();
});
await test('Obnova zo staršej zálohy + bezpečnostná záloha pred obnovou', async () => {
  // pridáme meranie, potom obnovíme exportovanú zálohu (bez neho)
  await go('growth');
  const before = await page.locator('[data-act=edit]').count();
  await click('[data-act=add]');
  await sheet().locator('[name=date]').fill('2026-12-01');
  await sheet().locator('[name=weight]').fill('7,9');
  await sheet().locator('[data-save]').click();
  await page.waitForTimeout(400);
  assert((await page.locator('[data-act=edit]').count()) === before + 1, 'meranie');
  await go('backup');
  await page.setInputFiles('#restore-file', `${SHOTS}/backup.json`);
  await page.waitForTimeout(500);
  assert((await sheet().innerText()).includes('Kontrola integrity v poriadku'), 'kontrola');
  await sheet().locator('[data-ok]').click();
  await page.waitForTimeout(1800);
  await go('growth');
  assert((await page.locator('[data-act=edit]').count()) === before, 'obnova neprepísala údaje');
  await go('backup');
  await page.waitForTimeout(300);
  assert((await page.locator('#bk-versions').innerText()).includes('pred obnovou'), 'chýba bezpečnostná záloha');
});
await test('Údaje pretrvajú po zatvorení a znovuotvorení', async () => {
  const p2 = await context.newPage();
  await p2.goto(BASE + '#/diary');
  await p2.waitForTimeout(1000);
  assert((await p2.locator('[data-act=edit-entry]').count()) >= 1, 'údaje sa nezachovali');
  await p2.close();
});
await test('Offline fungovanie (service worker)', async () => {
  await page.goto(BASE + '#/home');
  await page.waitForTimeout(1500);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); await page.waitForTimeout(800);
  await context.setOffline(true);
  await page.reload();
  await page.waitForTimeout(1200);
  const t = await page.locator('#main').innerText();
  await context.setOffline(false);
  assert(t.includes('Energia z príkrmov'), 'offline sa nenačítalo');
});
await test('Aktualizácia: nová verzia sa po otvorení načíta sama, údaje zostanú', async () => {
  const swPath = new URL('../../www/sw.js', import.meta.url);
  const orig = readFileSync(swPath, 'utf8');
  const entries = await page.locator('[data-act=edit-entry]').count();
  try {
    await page.goto(BASE + '#/home'); await page.waitForTimeout(800);
    await page.evaluate(() => { window.__staraVerzia = true; });
    writeFileSync(swPath, orig.replace("const CACHE = 'babyfood-", "const CACHE = 'babyfood-t" + Date.now() + '-'));
    await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r && r.update()));
    let reloaded = false;
    for (let i = 0; i < 40 && !reloaded; i++) { await page.waitForTimeout(250); reloaded = await page.evaluate(() => !window.__staraVerzia).catch(() => false); }
    assert(reloaded, 'stránka sa po novej verzii neobnovila');
    await page.waitForTimeout(600);
    assert((await page.locator('#main').innerText()).includes('Energia z príkrmov'), 'po aktualizácii sa nenačítala domovská obrazovka');
  } finally {
    // vrátiť pôvodný sw.js = ďalšia „nová verzia“ – počkať, kým sa aj tá načíta, aby nerušila ďalšie testy
    writeFileSync(swPath, orig);
    await page.evaluate(() => { window.__staraVerzia = true; }).catch(() => {});
    await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r && r.update())).catch(() => {});
    for (let i = 0; i < 40; i++) { await page.waitForTimeout(250); if (await page.evaluate(() => !window.__staraVerzia).catch(() => false)) break; }
    await page.waitForTimeout(800);
  }
  await go('diary');
  assert((await page.locator('[data-act=edit-entry]').count()) >= Math.min(1, entries), 'údaje po aktualizácii');
});
await test('Žiadne horizontálne posúvanie na všetkých obrazovkách', async () => {
  const routes = ['home', 'plan', 'calendar', 'order', 'foods', 'food/losos', 'recipes', 'allergens', 'allergen/arasidy', 'nutrition', 'nutrients', 'diary', 'digestion', 'growth', 'safety', 'firstaid', 'unsafe', 'methods', 'readiness', 'sources', 'settings', 'backup', 'more'];
  const bad = [];
  for (const r of routes) {
    await go(r);
    const w = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    if (w[0] > w[1] + 1) bad.push(`${r} (${w[0]}>${w[1]})`);
  }
  assert(!bad.length, 'pretečenie: ' + bad.join(', '));
});
await test('Verzia bez prefill.js: sprievodca si vyžiada dátum narodenia', async () => {
  const ctx2 = await browser.newContext({ ...devices['iPhone 13'], locale: 'sk-SK', timezoneId: 'Europe/Bratislava', serviceWorkers: 'block' });
  await ctx2.route('**/js/prefill.js', (r) => r.fulfill({ status: 404, body: '' }));
  const p2 = await ctx2.newPage();
  const errs2 = [];
  p2.on('pageerror', (e) => errs2.push(e.message));
  await p2.goto(BASE);
  await p2.waitForTimeout(1000);
  await p2.locator('[data-act=next]').click(); await p2.waitForTimeout(300);
  assert(await p2.inputValue('[name=birthDate]') === '', 'dátum by nemal byť predvyplnený');
  assert(await p2.inputValue('[name=feeding]') === '', 'výživa by nemala byť predvyplnená');
  await p2.locator('[data-act=next]').click(); await p2.waitForTimeout(300);
  assert(await p2.locator('[name=birthDate]').count() === 1, 'pustilo ďalej bez dátumu narodenia');
  await p2.fill('[name=birthDate]', '2026-07-01');
  await p2.locator('[data-act=next]').click(); await p2.waitForTimeout(300);
  assert(await p2.locator('[name=birthDate]').count() === 0, 'nepustilo ďalej s dátumom');
  assert(errs2.length === 0, 'chyby: ' + errs2.join(' | '));
  await ctx2.close();
});
await test('Bez chýb v konzole', async () => {
  const real = errors.filter((e) => !/favicon|Failed to load resource: net::ERR_INTERNET_DISCONNECTED/.test(e));
  assert(!real.length, real.slice(0, 5).join(' | '));
});
await go('home'); await shot('20-home-final');
await go('more'); await shot('21-more');

await browser.close();
for (const r of results) console.log(r.join('  '));
console.log(`\n${results.length - failed}/${results.length} testov prešlo`);
process.exit(failed ? 1 : 0);
