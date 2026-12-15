// Jednotkové testy výpočtovej logiky (bez prehliadača). Spustenie: node --test tests/unit/
import { test } from 'node:test';
import assert from 'node:assert/strict';

const W = '../../www/js/';
const { FOODS } = await import(W + 'data/foods.js');
const { SOURCES } = await import(W + 'data/sources.js');
const C = await import(W + 'data/content.js');
const N = await import(W + 'nutrition.js');
const G = await import(W + 'growth.js');
const P = await import(W + 'plan.js');
const U = await import(W + 'util.js');
const B = await import(W + 'backup.js');

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} ≠ ${b} (±${tol})`);

// ---------------------------------------------------------------- zdroje a dáta
test('každý odkaz na zdroj v potravinách a obsahu existuje v databáze zdrojov', () => {
  const missing = new Set();
  const check = (ids) => (ids || []).forEach((id) => { if (!SOURCES[id]) missing.add(id); });
  FOODS.forEach((f) => check(f.src));
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === 'src') check(Array.isArray(v) ? v : [v]); else walk(v); }
  };
  walk(C);
  assert.deepEqual([...missing], []);
});

test('zdroje majú organizáciu, rok, názov a odkaz; DOI má platný tvar', () => {
  for (const [id, s] of Object.entries(SOURCES)) {
    assert.ok(s.org && s.year && s.title && s.url, `neúplný zdroj ${id}`);
    if (s.doi) assert.match(s.doi, /^10\.\d{4,9}\/\S+$/, `DOI ${id}`);
    assert.ok(/^https:\/\//.test(s.url), `URL ${id}`);
  }
});

test('každá potravina má kategóriu, prípravu, bezpečné podávanie a nutričné údaje s NDB', () => {
  for (const f of FOODS) {
    assert.ok(f.name && f.cat && f.prep && f.serve, `neúplná potravina ${f.id}`);
    assert.ok([0, 1, 2].includes(f.choke), `riziko dusenia ${f.id}`);
    const st = Object.keys(f.nut);
    assert.ok(st.length >= 1 && st.includes(f.default), `stav ${f.id}`);
    for (const s of st) {
      assert.ok(f.nut[s].ndb, `NDB ${f.id}/${s}`);
      assert.ok(f.nut[s].kcal >= 0 && f.nut[s].kcal < 950, `kcal ${f.id}/${s}`);
    }
  }
});

test('9 hlavných alergénov má postup aj potraviny v databáze', () => {
  const ids = ['mlieko', 'vajce', 'arasidy', 'orechy', 'psenica', 'soja', 'ryby', 'korovce', 'sezam'];
  for (const id of ids) {
    const a = C.ALLERGENS.find((x) => x.id === id);
    assert.ok(a, `chýba alergén ${id}`);
    assert.ok(FOODS.some((f) => f.allergen === id), `žiadna potravina s alergénom ${id}`);
  }
});

test('nevhodné potraviny: med, soľ, cukor, kravské mlieko ako nápoj, celé orechy', () => {
  const t = JSON.stringify(C.UNSAFE).toLowerCase();
  for (const k of ['med', 'soľ', 'cukor', 'kravské mlieko', 'orech']) assert.ok(t.includes(k), k);
});

// ---------------------------------------------------------------- kalórie
test('USDA hodnoty: mrkva varená 35 kcal, surová 41 kcal / 100 g', () => {
  const m = N.getFood('mrkva');
  assert.equal(Math.round(N.per100(m, 'cooked').kcal), 35);
  assert.equal(Math.round(N.per100(m, 'raw').kcal), 41);
});

test('energia = zjedené gramy × kcal/100 g ÷ 100', () => {
  const n = N.entryNutrients({ eatenG: 20, per100: { kcal: 35, fe: 0.34 } });
  near(n.kcal, 7, 1e-9, 'kcal');
  near(n.fe, 0.068, 1e-9, 'Fe');
  const z = N.entryNutrients({ eatenG: 0, per100: { kcal: 80 } });
  assert.equal(z.kcal, 0);
});

test('recept: súčet ingrediencií prepočítaný na výslednú hmotnosť', () => {
  const r = N.recipePer100({ items: [{ foodId: 'mrkva', state: 'cooked', grams: 100 }, { foodId: 'repkovy', state: N.getFood('repkovy').default, grams: 5 }], finalWeight: 100 });
  const expected = N.per100(N.getFood('mrkva'), 'cooked').kcal + (N.per100(N.getFood('repkovy'), N.getFood('repkovy').default).kcal * 5) / 100;
  near(r.per100.kcal, expected, 1e-9, 'kcal/100 g receptu');
  near(r.rawWeight, 105, 1e-9, 'hmotnosť surovín');
  // odparenie: z 105 g surovín 70 g hotového jedla → vyššia hustota energie
  const r2 = N.recipePer100({ items: [{ foodId: 'mrkva', state: 'cooked', grams: 100 }, { foodId: 'repkovy', state: 'raw', grams: 5 }], finalWeight: 70 });
  near(r2.per100.kcal, (r.totals.kcal / 70) * 100, 1e-9, 'kcal/100 g pri odparení');
});

test('materské mlieko sa do energie nezapočítava (nemá nutričné údaje)', () => {
  assert.equal(N.BREASTMILK.nut, null);
});

test('energetický cieľ: prvé 4 týždne bez cieľa, potom orientačný rozsah PAHO/WHO', () => {
  assert.equal(N.energyTarget({ energyMode: 'orient' }, 6.5, 2).target, null);
  const t = N.energyTarget({ energyMode: 'orient' }, 7, 6);
  assert.ok(t.target >= 130 && t.target <= 200, 'rozsah 6–8 mes.');
  assert.equal(N.energyTarget({ energyMode: 'none' }, 9, 10).target, null);
  assert.equal(N.energyTarget({ energyMode: 'custom', customEnergy: 250 }, 9, 10).target, 250);
});

// ---------------------------------------------------------------- rast (WHO)
test('Z-skóre WHO: medián = 0, dievčatá 6 mes. 7,297 kg, chlapci 0 mes. 3,3464 kg', () => {
  near(G.zScore('F', 'wfa', 6, 7.297), 0, 1e-6, 'dievčatá 6 m');
  near(G.zScore('M', 'wfa', 0, 3.3464), 0, 1e-6, 'chlapci 0 m');
});

test('Z-skóre WHO podľa LMS vzorca (chlapci 12 mes., hmotnosť 10 kg)', () => {
  const { L, M, S } = G.lmsAt('M', 'wfa', 12);
  const z = (Math.pow(10 / M, L) - 1) / (L * S);
  near(G.zScore('M', 'wfa', 12, 10), z, 1e-9, 'z');
  near(M, 9.6479, 1e-4, 'WHO medián chlapci 12 m');
});

test('percentil: Z 0 → 50, Z ±1,881 → 3 a 97', () => {
  near(G.percentile(0), 50, 1e-6, 'P50');
  near(G.percentile(-1.881), 3, 0.05, 'P3');
  near(G.percentile(1.881), 97, 0.05, 'P97');
});

// ---------------------------------------------------------------- plán
// Fiktívne dieťa na testy (nie skutočné údaje)
const BIRTH = '2026-07-01', START = '2027-01-01';
const baseCtx = (over = {}) => ({
  profile: { birthDate: BIRTH, startDate: START, highRisk: {}, doctorCleared: false, ...(over.profile || {}) },
  settings: { newFoodGap: 2, allergenGap: 3, ...(over.settings || {}) },
  plan: over.plan || {},
  diary: over.diary || [],
  allergenLog: over.allergenLog || [],
  allergenStatus: over.allergenStatus || {},
  today: over.today || '2026-12-20',
});
const UNTIL = '2027-12-31';
const entries = (s) => [...s.entries()].filter(([, v]) => v.newFoods.length).sort((a, b) => (a[0] < b[0] ? -1 : 1));

test('plán: prvý deň = prvá potravina v poradí, najviac 1 nová potravina denne', () => {
  const s = P.buildSchedule(baseCtx(), UNTIL);
  const e = entries(s);
  assert.equal(e[0][0], START);
  assert.equal(e[0][1].newFoods[0], P.DEFAULT_QUEUE[0]);
  for (const [, v] of e) assert.equal(v.newFoods.length, 1);
});

test('plán: odstup ≥ 2 dni medzi novými potravinami a ≥ 3 dni po alergéne', () => {
  const e = entries(P.buildSchedule(baseCtx(), UNTIL));
  for (let i = 1; i < e.length; i++) {
    const prev = N.getFood(e[i - 1][1].newFoods[0]);
    const gap = U.diffDays(e[i - 1][0], e[i][0]);
    assert.ok(gap >= (prev.allergen ? 3 : 2), `${e[i - 1][0]} → ${e[i][0]} (${prev.id}) odstup ${gap}`);
  }
});

test('plán: potraviny s minimálnym vekom sa nezaradia skôr', () => {
  const e = entries(P.buildSchedule(baseCtx(), UNTIL));
  for (const [d, v] of e) {
    const f = N.getFood(v.newFoods[0]);
    if (f.minM > 6) assert.ok(U.ageMonthsDecimal(BIRTH, d) >= f.minM - 0.25, `${f.id} v ${d}`);
  }
});

test('plán: odložená potravina sa posunie, vyradená sa nezaradí', () => {
  const first = P.DEFAULT_QUEUE[0], second = P.DEFAULT_QUEUE[1];
  const s = P.buildSchedule(baseCtx({ plan: { postponed: { [first]: '2027-02-01' }, removed: [second] } }), UNTIL);
  const e = entries(s);
  assert.notEqual(e[0][1].newFoods[0], first);
  const dFirst = e.find(([, v]) => v.newFoods[0] === first)[0];
  assert.ok(dFirst >= '2027-02-01', 'odložená ' + dFirst);
  assert.ok(!e.some(([, v]) => v.newFoods[0] === second), 'vyradená sa objavila');
});

test('plán: opakovaný deň nemá novú potravinu a posunie ďalšie', () => {
  const normal = entries(P.buildSchedule(baseCtx(), UNTIL));
  const day2 = U.addDays(START, 2);
  const rep = P.buildSchedule(baseCtx({ plan: { repeatDays: [day2] } }), UNTIL);
  assert.equal(rep.get(day2).newFoods.length, 0);
  assert.equal(normal[1][0], day2);
  assert.ok(entries(rep)[1][0] > day2);
});

test('plán: alergén s podozrením na reakciu sa nezaradí', () => {
  const ctx = baseCtx({ allergenLog: [{ id: 'x', allergenId: 'vajce', date: '2026-12-10', severity: 'mild' }] });
  assert.equal(P.allergenStatus(ctx, 'vajce'), 'suspected');
  const e = entries(P.buildSchedule(ctx, UNTIL));
  assert.ok(!e.some(([, v]) => N.getFood(v.newFoods[0]).allergen === 'vajce'));
});

test('plán: vysoké riziko alergie bez súhlasu lekára → alergény sa automaticky neplánujú', () => {
  const risky = baseCtx({ profile: { highRisk: { eczema: true } } });
  assert.ok(!entries(P.buildSchedule(risky, UNTIL)).some(([, v]) => N.getFood(v.newFoods[0]).allergen));
  const cleared = baseCtx({ profile: { highRisk: { eczema: true }, doctorCleared: true } });
  assert.ok(entries(P.buildSchedule(cleared, UNTIL)).some(([, v]) => N.getFood(v.newFoods[0]).allergen));
});

test('stav alergénu: 1 podanie = prvé, 2 = tolerovaný, 3 = opakovane tolerovaný', () => {
  const log = (n) => Array.from({ length: n }, (_, i) => ({ id: 'l' + i, allergenId: 'arasidy', date: '2027-02-0' + (i + 1), severity: 'none' }));
  assert.equal(P.allergenStatus(baseCtx({ allergenLog: log(1) }), 'arasidy'), 'first');
  assert.equal(P.allergenStatus(baseCtx({ allergenLog: log(2) }), 'arasidy'), 'tolerated');
  assert.equal(P.allergenStatus(baseCtx({ allergenLog: log(3) }), 'arasidy'), 'repeated');
  assert.equal(P.allergenStatus(baseCtx({ allergenStatus: { arasidy: { manual: true, status: 'confirmed' } } }), 'arasidy'), 'confirmed');
});

test('plán dňa: jedlá obsahujú len už zavedené potraviny (+ nová potravina dňa)', () => {
  const ctx = baseCtx();
  const s = P.buildSchedule(ctx, UNTIL);
  for (const d of [START, '2027-01-20', '2027-02-10', '2027-04-20', '2027-07-01']) {
    const dp = P.dayPlan(ctx, d, s);
    const allowed = P.introducedBy(s, d);
    for (const m of dp.meals || []) for (const it of m.items || []) {
      if (it.foodId === 'voda' || it.foodId === 'mm') continue;
      assert.ok(allowed.has(it.foodId), `${d}: ${it.foodId} nie je zavedená`);
    }
  }
});

// ---------------------------------------------------------------- záloha
test('záloha: kontrolný súčet odhalí úpravu a neplatný formát', async () => {
  const data = { kv: [], diary: [{ id: 'a', date: '2027-01-15', eatenG: 20 }], recipes: [], customFoods: [], allergenLog: [], digestion: [], growth: [] };
  const checksum = await B.sha256(JSON.stringify(data));
  const env = { format: 'babyfood-backup', schema: 1, app: 'BabyFood', createdAt: '2027-01-15T10:00:00Z', revision: 1, checksum, data };
  assert.equal((await B.verifyJson(JSON.stringify(env))).ok, true);
  const bad = structuredClone(env); bad.data.diary[0].eatenG = 200;
  assert.equal((await B.verifyJson(JSON.stringify(bad))).ok, false);
  assert.equal((await B.verifyJson('{nie je json')).ok, false);
  assert.equal((await B.verifyJson(JSON.stringify({ ...env, format: 'iny' }))).ok, false);
});

// ---------------------------------------------------------------- pomocné
test('vek a dátumy: slovenské tvary, pridanie mesiacov', () => {
  assert.equal(U.ageText(BIRTH, '2027-01-01'), '6 mesiacov');
  assert.equal(U.ageText(BIRTH, '2026-11-30'), '4 mesiace 29 dní');
  assert.equal(U.ageText(BIRTH, '2026-08-02'), '1 mesiac 1 deň');
  assert.equal(U.addMonths('2026-08-31', 6), '2027-02-28');
  assert.equal(U.parseNum('7,45'), 7.45);
});

// ---------------------------------------------------------------- recepty
const RD = await import(W + 'data/recipes.js');
const RL = await import(W + 'recipes.js');

test('recepty: platné suroviny, stavy, zdroje, postup a výsledná hmotnosť', () => {
  const ids = new Set();
  for (const r of RD.RECIPES) {
    assert.ok(!ids.has(r.id), 'duplicitné id ' + r.id); ids.add(r.id);
    assert.ok(r.name && r.steps.length >= 2 && r.finalWeight > 0 && [1, 2, 3, 4].includes(r.stage) && ['spoon', 'blw', 'both'].includes(r.method), 'neúplný recept ' + r.id);
    for (const i of r.items) {
      const f = N.getFood(i.foodId);
      assert.ok(f, `${r.id}: neznáma surovina ${i.foodId}`);
      if (f.nut) assert.ok(f.nut[i.state], `${r.id}: ${i.foodId} nemá stav ${i.state}`);
      assert.ok(i.grams > 0, `${r.id}: gramy`);
    }
    for (const s of r.src || []) assert.ok(SOURCES[s], `${r.id}: zdroj ${s}`);
    const txt = (r.steps.join(' ') + ' ' + (r.tip || '')).toLowerCase();
    assert.ok(!/\b(osoľte|posoľte|osladi|cukrom|medom)\b/.test(txt), `${r.id}: soľ/cukor/med v postupe`);
  }
  for (const x of RD.RECIPE_SAFETY) for (const s of x.src) assert.ok(SOURCES[s], 'zdroj bezpečnosti ' + s);
});

test('recepty: nová potravina len samostatne, nový alergén primiešaný do známeho jedla', () => {
  const get = (id) => RD.RECIPES.find((r) => r.id === id);
  const none = new Set();
  assert.equal(RL.recipeFit(get('r_pyre_mrkva'), { allowed: none, newToday: ['mrkva'], stageId: 1 }).ok, true);
  assert.equal(RL.recipeFit(get('r_pyre_zemiak_mrkva'), { allowed: new Set(['zemiak', 'repkovy']), newToday: ['mrkva'], stageId: 1 }).ok, false);
  assert.equal(RL.recipeFit(get('r_kasa_arasidy'), { allowed: new Set(['ovos']), newToday: ['arasidy'], stageId: 2 }).ok, true);
  assert.equal(RL.recipeFit(get('r_kasa_arasidy'), { allowed: new Set(), newToday: ['arasidy'], stageId: 2 }).ok, false);
  assert.equal(RL.recipeFit(get('r_omeleta_spenat'), { allowed: new Set(['vajce', 'spenat', 'olivovy']), stageId: 2 }).ok, false, 'etapa 3 nemá ísť v etape 2');
  assert.equal(RL.recipeFit(get('r_blw_mrkva'), { allowed: new Set(['mrkva']), stageId: 1, method: 'spoon' }).ok, false, 'BLW recept pri kŕmení lyžičkou');
});

test('recepty: návrhy v pláne obsahujú len zavedené suroviny a primeranú etapu', () => {
  const ctx = baseCtx();
  const s = P.buildSchedule(ctx, UNTIL);
  let total = 0;
  for (let d = START; d <= '2027-09-30'; d = U.addDays(d, 3)) {
    const day = P.dayPlan(ctx, d, s);
    const allowed = P.introducedBy(s, U.addDays(d, -1));
    for (const r of RL.suggestRecipes(s, day, 'combo', 3)) {
      total++;
      assert.ok(r.stage <= day.stage.id, `${d}: ${r.id} etapa`);
      for (const i of RL.keyItems(r)) assert.ok(allowed.has(i.foodId) || day.newFoods.includes(i.foodId), `${d}: ${r.id} obsahuje nezavedenú ${i.foodId}`);
    }
  }
  assert.ok(total > 50, 'príliš málo návrhov: ' + total);
});

test('voda v recepte nie je „nová potravina“', () => {
  const ctx = baseCtx({ today: '2027-01-02', diary: [{ id: 'd1', date: '2027-01-01', recipeId: 'r_pyre_mrkva', recipeItems: [{ foodId: 'mrkva', grams: 150 }, { foodId: 'voda', grams: 30 }], eatenG: 20 }] });
  const ft = P.firstTastes(ctx);
  assert.ok(ft.has('mrkva') && !ft.has('voda'));
});
