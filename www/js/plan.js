// Inteligentný plán príkrmov.
//
// Princípy:
// - Plán sa nikdy neurčuje iba podľa dátumu: začína až po potvrdení vývojovej pripravenosti (profile.startDate).
// - Minulé dni sa rekonštruujú zo skutočných záznamov v denníku; dnešok a budúcnosť sa dopočítavajú.
//   Ak rodič nejaký deň vynechá, plán sa automaticky posunie (kalendár sa prepočíta).
// - Jedna nová potravina v daný deň; po alergéne dlhší pozorovací odstup (nastaviteľný).
// - Do jedál sa zaraďujú iba už ochutnané potraviny + dnešná nová; železo v hlavnom jedle čo najskôr.
// - Tolerované alergény sa pravidelne vracajú do jedálnička (udržanie tolerancie).
import { FOODS } from './data/foods.js';
import { STAGES } from './data/content.js';
import { getFood, per100, scale, emptyTotals, addTo, isIronRich, isVitCRich, allFoods } from './nutrition.js';
import { addDays, diffDays, ageMonthsDecimal, ageText, hashStr } from './util.js';

export const DEFAULT_QUEUE = FOODS.filter((f) => f.intro != null).sort((a, b) => a.intro - b.intro).map((f) => f.id);

export const MEAL_LABELS = { ranajky: 'Raňajky', obed: 'Obed', vecera: 'Večera', desiata: 'Desiata', olovrant: 'Olovrant', jedlo: 'Jedlo dňa' };

const BLOCKED_ALLERGEN = new Set(['suspected', 'confirmed']);

// ---------------------------------------------------------------------------------------------
// Expozície z denníka
const NOT_FOOD = new Set(['voda', 'mm']); // voda a materské mlieko nie sú „nová potravina“
export function exposures(ctx) {
  const map = new Map(); // foodId -> [{date, eaten, refused, reaction}]
  const push = (id, e) => { if (!map.has(id)) map.set(id, []); map.get(id).push(e); };
  for (const e of ctx.diary || []) {
    const rec = { date: e.date, eaten: Number(e.eatenG) || 0, refused: !!e.refused, reaction: !!(e.skin || e.reactionFlag) };
    if (e.foodId && !NOT_FOOD.has(e.foodId)) push(e.foodId, rec);
    if (e.recipeItems) for (const it of e.recipeItems) if (!NOT_FOOD.has(it.foodId)) push(it.foodId, rec);
  }
  for (const [, arr] of map) arr.sort((a, b) => (a.date < b.date ? -1 : 1));
  return map;
}

export function firstTastes(ctx) {
  const ft = new Map();
  for (const [id, arr] of exposures(ctx)) if (arr.length) ft.set(id, arr[0].date);
  return ft;
}

export function allergenStatus(ctx, allergenId) {
  const manual = ctx.allergenStatus && ctx.allergenStatus[allergenId];
  if (manual && manual.manual) return manual.status;
  const logs = (ctx.allergenLog || []).filter((l) => l.allergenId === allergenId);
  const ex = exposures(ctx);
  let offers = logs.length;
  let reaction = logs.some((l) => l.severity && l.severity !== 'none');
  // denníkové záznamy potravín s daným alergénom bez samostatného záznamu v registri
  const loggedDiaryIds = new Set(logs.map((l) => l.diaryId).filter(Boolean));
  for (const f of allFoods()) {
    if (f.allergen !== allergenId) continue;
    for (const e of (ctx.diary || [])) {
      const has = e.foodId === f.id || (e.recipeItems || []).some((it) => it.foodId === f.id);
      if (has && !loggedDiaryIds.has(e.id)) { offers += 1; if (e.skin || e.reactionFlag) reaction = true; }
    }
  }
  void ex;
  if (reaction) return 'suspected';
  if (offers === 0) return manual ? manual.status : 'none';
  if (offers === 1) return 'first';
  if (offers === 2) return 'tolerated';
  return 'repeated';
}

function isHighRisk(profile) {
  const r = profile.highRisk || {};
  return !!(r.eczema || r.foodAllergy || r.priorReaction);
}

function eligible(ctx, food, date, introduced) {
  if (!food || introduced.has(food.id)) return false;
  const plan = ctx.plan || {};
  if ((plan.removed || []).includes(food.id)) return false;
  const until = (plan.postponed || {})[food.id];
  if (until && date < until) return false;
  const age = ageMonthsDecimal(ctx.profile.birthDate, date);
  if (food.minM > 6 && age < food.minM - 0.25) return false;
  if (food.allergen) {
    if (BLOCKED_ALLERGEN.has(allergenStatus(ctx, food.allergen))) return false;
    if (isHighRisk(ctx.profile) && !ctx.profile.doctorCleared) return false;
  }
  return true;
}

export function stageFor(weeksSinceStart, ageM) {
  if (ageM >= 12) return STAGES[3];
  const s = STAGES.find((st) => weeksSinceStart >= st.from && weeksSinceStart < st.to) || STAGES[2];
  return s;
}

// ---------------------------------------------------------------------------------------------
// Rozvrh nových potravín: Map(date -> {newFood, repeat})
export function buildSchedule(ctx, untilDate) {
  const { profile, settings = {}, plan = {} } = ctx;
  const start = profile.startDate;
  const sched = new Map();
  if (!start) return sched;
  const today = ctx.today;
  const queue = (plan.queue && plan.queue.length ? plan.queue : DEFAULT_QUEUE).slice();
  // vlastné potraviny, ktoré nie sú v poradí, pridať na koniec
  for (const f of allFoods()) if (f.custom && f.inPlan && !queue.includes(f.id)) queue.push(f.id);
  const repeats = new Set(plan.repeatDays || []);
  const gap = Math.max(1, Number(settings.newFoodGap) || 2);
  const aGap = Math.max(gap, Number(settings.allergenGap) || 3);

  const ft = firstTastes(ctx);
  const introduced = new Set();
  let lastIntro = null, lastAllergen = false;
  // minulosť + dnešok podľa skutočnosti
  const pastByDate = new Map();
  for (const [id, d] of ft) {
    if (d <= today) {
      if (!pastByDate.has(d)) pastByDate.set(d, []);
      pastByDate.get(d).push(id);
      introduced.add(id);
      if (!lastIntro || d > lastIntro || (d === lastIntro && getFood(id) && getFood(id).allergen)) { lastIntro = d; lastAllergen = !!(getFood(id) && getFood(id).allergen); }
    }
  }
  for (const [d, ids] of pastByDate) sched.set(d, { newFoods: ids, actual: true, repeat: repeats.has(d) });

  let d = today < start ? start : today;
  if (sched.has(today) && today >= start) d = addDays(today, 1); // dnes už bola zavedená nová potravina
  for (; d <= untilDate; d = addDays(d, 1)) {
    if (repeats.has(d)) { sched.set(d, { newFoods: [], repeat: true }); continue; }
    const need = lastIntro ? (lastAllergen ? aGap : gap) : 0;
    if (lastIntro && diffDays(lastIntro, d) < need) continue;
    const pick = queue.map(getFood).find((f) => eligible(ctx, f, d, introduced));
    if (!pick) continue;
    introduced.add(pick.id);
    sched.set(d, { newFoods: [pick.id], planned: true });
    lastIntro = d; lastAllergen = !!pick.allergen;
  }
  return sched;
}

export function introducedBy(schedule, date) {
  const set = new Set();
  for (const [d, v] of schedule) if (d <= date) v.newFoods.forEach((id) => set.add(id));
  return set;
}

// ---------------------------------------------------------------------------------------------
// Zostavenie jedál dňa
function mealTypes(weeks, ageM) {
  if (weeks < 2) return ['jedlo'];
  if (ageM < 8) return ['ranajky', 'obed'];
  if (ageM < 9) return ['ranajky', 'obed', 'vecera'];
  if (ageM < 12) return ['ranajky', 'obed', 'desiata', 'vecera'];
  return ['ranajky', 'desiata', 'obed', 'olovrant', 'vecera'];
}

export function portionG(weeks, ageM, type) {
  let g;
  if (weeks < 1) g = 15; else if (weeks < 2) g = 30; else if (weeks < 4) g = 60;
  else if (ageM < 8) g = 100; else if (ageM < 9) g = 120; else if (ageM < 12) g = 140; else g = 170;
  if (type === 'desiata' || type === 'olovrant') g = Math.round(g * 0.55);
  return g;
}

const ROLE = (f) => {
  if (!f) return null;
  if (f.id === 'mlieko' || f.id === 'maslo' || f.id === 'sojove_mlieko') return 'additive';
  if (f.cat === 'oleje') return 'fat';
  if (f.cat === 'orechy') return 'nut';
  if (['maso', 'ryby', 'vajcia', 'strukoviny'].includes(f.cat) || f.id === 'krevety') return 'protein';
  if (f.cat === 'zelenina') return ['zemiak', 'batat', 'pastrnak'].includes(f.id) ? 'starch' : 'veg';
  if (f.cat === 'obilniny') return 'grain';
  if (f.cat === 'ovocie') return 'fruit';
  if (f.cat === 'mliecne') return 'dairy';
  return 'other';
};

const PORRIDGE = new Set(['ovos', 'psenica', 'pseno', 'pohanka', 'kukurica', 'amarant', 'quinoa', 'jacmen']);
function rot(arr, seed) { return arr.length ? arr[seed % arr.length] : null; }

function allergenDue(allergenId, idx) { return (idx + (hashStr(allergenId) % 3)) % 3 === 0; }

export function consistencyText(stageId, method) {
  const spoon = { 1: 'Hladké, riedke pyré', 2: 'Hustejšie pyré, roztlačené vidličkou, prvé jemné hrudky', 3: 'Nasekané a mäkké kúsky, prstové jedlo', 4: 'Upravené rodinné jedlo' };
  const blw = { 1: 'Mäkké kúsky veľkosti dospelého prsta (dajú sa roztlačiť medzi prstami)', 2: 'Mäkké kúsky, prúžky, kaše na predlepenej lyžičke', 3: 'Menšie mäkké kúsky (veľkosť hrášku až fazule) – „pinzetový“ úchop', 4: 'Upravené rodinné jedlo' };
  if (method === 'spoon') return spoon[stageId];
  if (method === 'blw') return blw[stageId];
  return `${spoon[stageId]}; zároveň ${blw[stageId].charAt(0).toLowerCase() + blw[stageId].slice(1)}`;
}
export function serveText(method) {
  if (method === 'spoon') return 'Ponúknite lyžičkou, počkajte, kým dieťa samo otvorí ústa. Nechajte ho dotýkať sa jedla.';
  if (method === 'blw') return 'Položte jedlo pred dieťa a nechajte ho, nech si ho samo berie do rúk. Nevkladajte mu kúsky do úst.';
  return 'Časť jedla lyžičkou (dieťa môže lyžičku viesť samo), časť ako mäkké kúsky na samostatné jedenie.';
}

export function dayPlan(ctx, date, schedule) {
  const { profile } = ctx;
  const start = profile.startDate;
  if (!start || date < start) return null;
  schedule = schedule || buildSchedule(ctx, addDays(date, 1));
  const idx = diffDays(start, date);
  const weeks = Math.floor(idx / 7);
  const ageM = ageMonthsDecimal(profile.birthDate, date);
  const stage = stageFor(weeks, ageM);
  const entry = schedule.get(date) || { newFoods: [] };
  const method = profile.method || 'combo';

  if (entry.repeat) {
    let prev = addDays(date, -1);
    while (prev >= start && (schedule.get(prev) || {}).repeat) prev = addDays(prev, -1);
    const base = prev >= start ? dayPlan(ctx, prev, schedule) : null;
    if (base) return { ...base, date, index: idx, ageText: ageText(profile.birthDate, date), isRepeat: true, newFoods: [], repeatOf: prev };
  }

  const newIds = entry.newFoods || [];
  const intro = introducedBy(schedule, date);
  const blocked = (f) => f.allergen && BLOCKED_ALLERGEN.has(allergenStatus(ctx, f.allergen));
  const known = [...intro].filter((id) => !newIds.includes(id)).map(getFood).filter((f) => f && !blocked(f));
  const byRole = {};
  for (const f of known) { const r = ROLE(f); (byRole[r] = byRole[r] || []).push(f); }
  for (const r in byRole) byRole[r].sort((a, b) => (a.id < b.id ? -1 : 1));
  const ex = exposures(ctx);
  const types = mealTypes(weeks, ageM);
  const meals = types.map((t) => ({ type: t, label: MEAL_LABELS[t], items: [] }));
  const mainMeal = meals.find((m) => m.type === 'obed') || meals[0];
  const morning = meals[0];

  const add = (meal, food, grams, reason, extra = {}) => {
    if (!meal || !food) return;
    if (meal.items.some((i) => i.foodId === food.id)) return;
    meal.items.push({ foodId: food.id, state: food.default, grams: Math.max(1, Math.round(grams)), reason, ...extra });
  };

  // 1) nová potravina – prvé ochutnanie (ráno/dopoludnia, kvôli sledovaniu reakcie)
  for (const id of newIds) {
    const f = getFood(id);
    if (!f) continue;
    const role = ROLE(f);
    const tasteG = f.allergen ? (role === 'nut' ? 2 : 5) : (weeks < 1 ? 15 : 10);
    const target = f.allergen ? morning : (role === 'fruit' || role === 'grain' || role === 'dairy' || role === 'nut') ? morning : mainMeal;
    add(target, f, tasteG, f.allergen ? 'Nový alergén – prvé podanie (malé množstvo, dopoludnia, sledovať 2 hodiny)' : 'Nová potravina – prvé ochutnanie', { isNew: true });
    if (f.allergen && known.length) {
      // zamiešať do známeho jedla
      const base = rot(byRole.grain || [], idx) || rot(byRole.veg || [], idx) || rot(byRole.starch || [], idx) || rot(byRole.fruit || [], idx);
      if (base && target.items.length === 1) add(target, base, Math.max(10, portionG(weeks, ageM, target.type) * 0.6), 'Známa potravina ako základ, do ktorej sa alergén zamieša');
    }
  }

  // 2) prvý týždeň – iba jednozložkové ochutnávanie
  if (weeks >= 1 || newIds.length === 0) {
    const used = new Set(newIds);
    const pickRole = (role, seed, filter) => {
      let pool = (byRole[role] || []).filter((f) => !used.has(f.id));
      if (filter) { const fp = pool.filter(filter); if (fp.length) pool = fp; }
      // prednostne opakovane ponúknuť odmietnuté potraviny (max 10 ponúk)
      const refused = pool.filter((f) => { const e = ex.get(f.id) || []; return e.length && e.length < 10 && e[e.length - 1].refused; });
      const f = refused.length ? refused[seed % refused.length] : rot(pool, seed);
      if (f) used.add(f.id);
      return f;
    };
    const reasonFor = (f, def) => {
      const e = ex.get(f.id) || [];
      if (e.length && e[e.length - 1].refused) return `Opakovaná pokojná ponuka (doteraz ${e.length}×) – deti často potrebujú 8–10 ochutnaní`;
      if (f.allergen) return 'Pravidelné podávanie alergénu – udržanie tolerancie';
      if (isIronRich(f)) return 'Zdroj železa';
      if (isVitCRich(f)) return 'Vitamín C – podporuje vstrebávanie železa';
      return def;
    };

    // povinné: alergény na udržanie tolerancie
    const dueAllergens = new Set();
    for (const f of known) if (f.allergen && allergenDue(f.allergen, idx)) dueAllergens.add(f.allergen);

    for (const meal of meals) {
      if (meal.items.some((i) => i.isNew) && weeks < 1) continue;
      const total = portionG(weeks, ageM, meal.type);
      const seed = idx * 7 + types.indexOf(meal.type) * 3;
      const comp = [];
      if (meal.type === 'obed' || meal.type === 'jedlo') {
        // bielkovina/železo: prevažne mäso (hemové železo), 1 deň zo 4 strukoviny; ryba ako alergén podľa rozpisu
        const proteins = byRole.protein || [];
        const iron = proteins.filter(isIronRich);
        let p = null;
        const dueFish = proteins.find((f) => f.allergen === 'ryby' && dueAllergens.has('ryby') && !used.has(f.id));
        if (dueFish) { p = dueFish; used.add(p.id); dueAllergens.delete('ryby'); }
        else {
          const meat = iron.filter((f) => f.cat === 'maso');
          const legumes = iron.filter((f) => f.cat === 'strukoviny' && !f.allergen);
          const pool = (idx % 4 === 3 && legumes.length) ? legumes : (meat.length ? meat : (iron.length ? iron : proteins.filter((f) => !f.allergen || !dueAllergens.has(f.allergen))));
          p = rot(pool.filter((f) => !used.has(f.id)), seed) || rot(proteins.filter((f) => !used.has(f.id)), seed);
          if (p) used.add(p.id);
        }
        const nonHeme = p && (p.cat === 'strukoviny' || p.cat === 'vajcia');
        comp.push([pickRole('veg', seed, nonHeme ? isVitCRich : null), 0.5, 'Zelenina – pestrosť chutí']);
        comp.push([p, p && p.cat === 'strukoviny' ? 0.3 : 0.22, 'Bielkoviny']);
        comp.push([pickRole('starch', seed + 1) || pickRole('grain', seed + 1, (f) => !PORRIDGE.has(f.id) || f.default === 'cooked'), 0.25, 'Energia (škrob)']);
        const fat = rot(byRole.fat || [], idx);
        if (fat) comp.push([fat, null, 'Tuk – energia a vstrebávanie vitamínov', weeks < 4 ? 2 : 5]);
      } else if (meal.type === 'ranajky') {
        let g = null;
        const dueG = (byRole.grain || []).find((f) => f.allergen && dueAllergens.has(f.allergen) && !used.has(f.id));
        if (dueG && PORRIDGE.has(dueG.id)) { g = dueG; used.add(g.id); dueAllergens.delete(g.allergen); } else g = pickRole('grain', seed, (f) => PORRIDGE.has(f.id));
        comp.push([g, 0.55, 'Obilnina – energia']);
        const vitc = (byRole.fruit || []).filter(isVitCRich).filter((f) => !used.has(f.id));
        const fr = (idx % 2 === 0 && vitc.length) ? vitc[idx % vitc.length] : pickRole('fruit', seed);
        if (fr) used.add(fr.id);
        comp.push([fr, 0.35, 'Ovocie']);
        const nut = (byRole.nut || []).find((f) => f.allergen && dueAllergens.has(f.allergen));
        if (nut) { comp.push([nut, null, 'Pravidelné podávanie alergénu – udržanie tolerancie', 4]); dueAllergens.delete(nut.allergen); }
        const dairy = (byRole.dairy || []).find((f) => dueAllergens.has(f.allergen));
        if (dairy) { comp.push([dairy, 0.25, 'Pravidelné podávanie alergénu – udržanie tolerancie']); dueAllergens.delete(dairy.allergen); }
      } else if (meal.type === 'vecera') {
        comp.push([pickRole('grain', seed, (f) => PORRIDGE.has(f.id)) || pickRole('starch', seed), 0.4, 'Energia']);
        comp.push([pickRole('veg', seed + 2), 0.35, 'Zelenina']);
        const due = known.find((f) => f.allergen && dueAllergens.has(f.allergen) && !used.has(f.id) && ['dairy', 'protein'].includes(ROLE(f)));
        const d2 = due || pickRole('dairy', seed) || pickRole('protein', seed + 3);
        if (due) { used.add(due.id); dueAllergens.delete(due.allergen); }
        comp.push([d2, 0.25, 'Bielkoviny / vápnik']);
      } else {
        comp.push([pickRole('fruit', seed + 5), 0.6, 'Ovocie']);
        comp.push([pickRole('dairy', seed + 5) || pickRole('grain', seed + 5), 0.4, 'Desiata']);
      }
      const present = comp.filter((c) => c[0]);
      const shareSum = present.filter((c) => c[1] != null).reduce((s, c) => s + c[1], 0) || 1;
      for (const [f, share, def, fixed] of present) {
        let grams = fixed != null ? fixed : (total * share) / shareSum;
        // suché obilniny (krupica, polenta) – na kašu stačí ~12 % suchej hmoty, zvyšok voda
        if (f.cat === 'obilniny' && f.default === 'raw' && f.rawLabel && f.rawLabel.startsWith('such')) {
          add(meal, f, grams * 0.13, reasonFor(f, def));
          add(meal, getFood('voda'), grams * 0.87, 'Na uvarenie kaše (možno nahradiť materským mliekom)');
          continue;
        }
        add(meal, f, grams, reasonFor(f, def));
      }
    }
    // zvyšné alergény, ktoré sa nezmestili, pridať k obedu
    for (const a of dueAllergens) {
      const f = known.find((x) => x.allergen === a && !used.has(x.id));
      if (f) add(mainMeal, f, ROLE(f) === 'nut' ? 4 : 15, 'Pravidelné podávanie alergénu – udržanie tolerancie');
    }
  }

  // detaily jedál
  const totals = emptyTotals();
  for (const m of meals) {
    m.items = m.items.filter((i) => i.grams > 0);
    const t = emptyTotals();
    const src = new Set(['ESPGHAN2017_CF']);
    const warnings = [];
    const prep = [];
    for (const it of m.items) {
      const f = getFood(it.foodId);
      if (!f) continue;
      const p = per100(f, it.state);
      if (p) addTo(t, scale(p, it.grams));
      (f.src || []).forEach((s) => src.add(s));
      if (f.prep && f.id !== 'voda') prep.push(`${f.name}: ${f.prep}`);
      if (f.chokeNote) warnings.push({ level: f.choke >= 2 ? 'high' : 'mid', text: `${f.name}: ${f.chokeNote}` });
      if (f.allergen) warnings.push({ level: 'allergen', text: `${f.name} je alergén (${f.allergen}). Sledujte reakcie; pri ťažkostiach s dýchaním volajte 112/155.` });
    }
    m.totals = t;
    m.totalG = m.items.reduce((s, i) => s + i.grams, 0);
    m.prep = prep;
    m.warnings = warnings;
    m.src = [...src];
    m.consistency = consistencyText(stage.id, method);
    m.serve = serveText(method);
    addTo(totals, t);
  }

  return {
    date, index: idx, weeks, ageM, ageText: ageText(profile.birthDate, date), stage,
    newFoods: newIds, isRepeat: false, meals: meals.filter((m) => m.items.length), totals,
    actual: !!entry.actual,
  };
}

// Stav potraviny: prvé ochutnanie vs. pravidelné zaradenie
export const FOOD_STATUS = {
  none: { label: 'Nezavedená', cls: 'st-none' },
  planned: { label: 'Naplánovaná', cls: 'st-planned' },
  first: { label: 'Prvé ochutnanie', cls: 'st-first' },
  learning: { label: 'Opakované ponúkanie', cls: 'st-learning' },
  regular: { label: 'Pravidelne zaradená', cls: 'st-regular' },
  refused: { label: 'Zatiaľ odmieta', cls: 'st-refused' },
  postponed: { label: 'Odložená', cls: 'st-postponed' },
  reaction: { label: 'Podozrenie na reakciu', cls: 'st-reaction' },
};

export function foodStatus(ctx, foodId, schedule, exMap) {
  const ex = (exMap || exposures(ctx)).get(foodId) || [];
  const f = getFood(foodId);
  if (ex.some((e) => e.reaction)) return 'reaction';
  if (f && f.allergen && BLOCKED_ALLERGEN.has(allergenStatus(ctx, f.allergen))) return 'reaction';
  if (!ex.length) {
    const until = ((ctx.plan || {}).postponed || {})[foodId];
    if (until && until > ctx.today) return 'postponed';
    if (schedule) for (const [d, v] of schedule) if (d >= ctx.today && v.newFoods.includes(foodId)) return 'planned';
    return 'none';
  }
  const last2 = ex.slice(-2);
  if (last2.length === 2 && last2.every((e) => e.refused)) return 'refused';
  const accepted = ex.filter((e) => !e.refused && e.eaten > 0);
  const weeksSet = new Set(accepted.map((e) => Math.floor(diffDays('2020-01-06', e.date) / 7)));
  if (accepted.length >= 4 && weeksSet.size >= 2) return 'regular';
  if (ex.length === 1) return 'first';
  return 'learning';
}

export function plannedDateOf(schedule, foodId) {
  for (const [d, v] of schedule) if (v.newFoods.includes(foodId)) return d;
  return null;
}
