// Recepty: vstavané (data/recipes.js) aj vlastné (S.recipes) – vyhľadanie, alergény, vhodnosť podľa plánu.
import { RECIPES } from './data/recipes.js';
import { S } from './store.js';
import { getFood, recipePer100 } from './nutrition.js';
import { introducedBy } from './plan.js';
import { addDays, hashStr } from './util.js';

export const NON_FOOD = new Set(['voda', 'mm']);

export function findRecipe(id) {
  return RECIPES.find((r) => r.id === id) || (S.recipes || []).find((r) => r.id === id) || null;
}
export function isBuiltin(r) { return !!r && RECIPES.includes(r); }

// Suroviny, ktoré sú potravinami (bez vody a materského mlieka)
export function keyItems(r) { return (r.items || []).filter((i) => !NON_FOOD.has(i.foodId)); }

export function recipeAllergens(r) {
  return [...new Set(keyItems(r).map((i) => getFood(i.foodId)).filter((f) => f && f.allergen).map((f) => f.allergen))];
}
export function recipeChokeNotes(r) {
  const notes = keyItems(r).map((i) => getFood(i.foodId)).filter((f) => f && f.choke >= 1 && f.chokeNote).map((f) => `${f.name}: ${f.chokeNote}`);
  return [...new Set(notes)];
}
// „Zdroj železa“: aspoň 0,9 mg Fe na 100 g hotového jedla, alebo podstatný podiel červeného mäsa (hémové železo sa vstrebáva najlepšie)
const RED_MEAT = new Set(['hovadzie', 'hovadzie_mlete', 'teletina', 'jahnacie']);
export function recipeIronRich(r) {
  const c = recipePer100(r);
  if ((c.per100.fe || 0) >= 0.9) return true;
  return keyItems(r).some((i) => RED_MEAT.has(i.foodId) && (i.grams / (c.finalWeight || 1)) >= 0.12);
}
export function recipeMinM(r) { return Math.max(6, ...keyItems(r).map((i) => (getFood(i.foodId) || { minM: 6 }).minM)); }
export function recipeCalc(r) { return recipePer100(r); }

const methodOk = (r, method) => !method || method === 'combo' || r.method === 'both' || r.method === method;

// Vhodnosť receptu v daný deň podľa plánu:
// – všetky suroviny už dieťa ochutnalo (alebo sú zavedené plánom pred týmto dňom),
// – výnimka: nová potravina dňa môže byť v recepte, len ak je jedinou potravinou (okrem oleja) – prvé ochutnanie samostatne;
//   nový alergén môže byť primiešaný do jedla zo známych surovín (tak ho odporúča zavádzať plán),
// – etapa receptu nie je vyššia ako aktuálna etapa (textúra), spôsob kŕmenia sedí.
export function recipeFit(r, { allowed, newToday = [], stageId = 4, method = 'combo' }) {
  const keys = keyItems(r);
  const missing = keys.filter((i) => !allowed.has(i.foodId) && !newToday.includes(i.foodId)).map((i) => i.foodId);
  const newKeys = keys.filter((i) => newToday.includes(i.foodId));
  const hasNew = newKeys.length > 0;
  const mains = keys.filter((i) => (getFood(i.foodId) || {}).cat !== 'oleje');
  // nová potravina samostatne; nový alergén sa podľa plánu primiešava do známeho jedla
  const firstTaste = newKeys.length === 1 && (mains.length === 1 || !!(getFood(newKeys[0].foodId) || {}).allergen);
  const ok = !missing.length && (!hasNew || firstTaste) && (r.stage || 1) <= stageId && methodOk(r, method);
  return { ok, missing: [...new Set(missing)], firstTaste, stageTooHigh: (r.stage || 1) > stageId };
}

// Návrhy receptov pre deň plánu
export function suggestRecipes(sched, day, method, limit = 3) {
  if (!day) return [];
  const allowed = introducedBy(sched, addDays(day.date, -1));
  const newToday = day.newFoods || [];
  const fits = RECIPES.map((r) => ({ r, fit: recipeFit(r, { allowed, newToday, stageId: day.stage.id, method }) })).filter((x) => x.fit.ok);
  const score = (x) => (x.fit.firstTaste ? 1000 : 0) + (x.r.stage === day.stage.id ? 100 : 0) + (recipeIronRich(x.r) ? 50 : 0) + (hashStr(day.date + x.r.id) % 50);
  return fits.sort((a, b) => score(b) - score(a)).slice(0, limit).map((x) => x.r);
}
