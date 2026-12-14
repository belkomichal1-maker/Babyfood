// Katalóg potravín (vstavané + vlastné) a nutričné výpočty.
import { FOODS } from './data/foods.js';
import { ENERGY_RANGES, DRV_7_11, DRV_12_36 } from './data/content.js';

export const NUTRIENT_KEYS = ['kcal', 'protein', 'carbs', 'fat', 'fiber', 'fe', 'zn', 'ca', 'vitA', 'vitC', 'vitD', 'b12', 'folate'];
export const NUTRIENT_META = {
  kcal: { label: 'Energia', unit: 'kcal', dec: 0 },
  protein: { label: 'Bielkoviny', unit: 'g', dec: 1 },
  carbs: { label: 'Sacharidy', unit: 'g', dec: 1 },
  fat: { label: 'Tuky', unit: 'g', dec: 1 },
  fiber: { label: 'Vláknina', unit: 'g', dec: 1 },
  sugar: { label: 'z toho cukry', unit: 'g', dec: 1 },
  fe: { label: 'Železo', unit: 'mg', dec: 2 },
  zn: { label: 'Zinok', unit: 'mg', dec: 2 },
  ca: { label: 'Vápnik', unit: 'mg', dec: 0 },
  vitA: { label: 'Vitamín A', unit: 'µg', dec: 0 },
  vitC: { label: 'Vitamín C', unit: 'mg', dec: 1 },
  vitD: { label: 'Vitamín D', unit: 'µg', dec: 1 },
  b12: { label: 'Vitamín B12', unit: 'µg', dec: 2 },
  folate: { label: 'Foláty', unit: 'µg', dec: 0 },
  mg: { label: 'Horčík', unit: 'mg', dec: 0 },
  k: { label: 'Draslík', unit: 'mg', dec: 0 },
  na: { label: 'Sodík', unit: 'mg', dec: 0 },
};

export const CATEGORIES = {
  zelenina: { label: 'Zelenina', icon: '🥦' },
  ovocie: { label: 'Ovocie', icon: '🍐' },
  obilniny: { label: 'Obilniny', icon: '🌾' },
  maso: { label: 'Mäso', icon: '🍗' },
  ryby: { label: 'Ryby', icon: '🐟' },
  vajcia: { label: 'Vajcia', icon: '🥚' },
  strukoviny: { label: 'Strukoviny', icon: '🫘' },
  mliecne: { label: 'Mliečne výrobky', icon: '🧀' },
  orechy: { label: 'Orechy a semená', icon: '🥜' },
  oleje: { label: 'Oleje a tuky', icon: '🫒' },
  ostatne: { label: 'Ďalšie potraviny', icon: '🍽️' },
  recept: { label: 'Recepty', icon: '🍲' },
};

export const STATE_LABEL = { cooked: 'tepelne upravené', raw: 'surové' };

// Pseudo-potraviny pre recepty
export const WATER = { id: 'voda', name: 'Voda', cat: 'ostatne', nut: { raw: Object.fromEntries(NUTRIENT_KEYS.map((k) => [k, 0])) }, default: 'raw', minM: 6, choke: 0, src: [], builtin: true, hidden: true, rawLabel: 'voda' };
export const BREASTMILK = { id: 'mm', name: 'Materské mlieko (do jedla)', cat: 'ostatne', nut: null, default: 'raw', minM: 0, choke: 0, src: [], builtin: true, hidden: true,
  note: 'Materské mlieko použité na riedenie sa do energie nezapočítava (zloženie je individuálne).' };

let custom = [];
export function setCustomFoods(list) { custom = list.map((c) => ({ ...c, custom: true, nut: { [c.state || 'raw']: c.per100 }, default: c.state || 'raw' })); }

export function allFoods() { return [...FOODS, ...custom]; }
export function getFood(id) {
  if (id === 'voda') return WATER;
  if (id === 'mm') return BREASTMILK;
  return FOODS.find((f) => f.id === id) || custom.find((f) => f.id === id) || null;
}
export function stateLabel(food, state) {
  if (!food) return '';
  if (state === 'raw' && food.rawLabel) return food.rawLabel;
  if (state === 'cooked' && food.cookedLabel) return food.cookedLabel;
  if (food.custom) return 'podľa zadania rodiča';
  if (state === 'raw' && ['mliecne', 'orechy', 'oleje'].includes(food.cat)) return 'ako sa predáva';
  if (state === 'raw' && ['strukoviny', 'ryby'].includes(food.cat)) return 'hotový výrobok';
  return STATE_LABEL[state] || state;
}
export function per100(food, state) {
  if (!food || !food.nut) return null;
  return food.nut[state] || food.nut[food.default] || Object.values(food.nut)[0] || null;
}

export function scale(p100, grams) {
  const out = {};
  for (const k of NUTRIENT_KEYS) out[k] = p100 && p100[k] != null ? (p100[k] * grams) / 100 : null;
  return out;
}
export function emptyTotals() { const o = {}; NUTRIENT_KEYS.forEach((k) => (o[k] = 0)); o._unknown = {}; return o; }
export function addTo(tot, n) {
  for (const k of NUTRIENT_KEYS) {
    if (n[k] == null) tot._unknown[k] = true; else tot[k] += n[k];
  }
  return tot;
}

// Recept: súčet živín ingrediencií / výsledná hmotnosť pripravenej porcie × 100
export function recipePer100(recipe) {
  const tot = emptyTotals();
  let rawWeight = 0;
  for (const it of recipe.items || []) {
    const f = getFood(it.foodId);
    const g = Number(it.grams) || 0;
    rawWeight += g;
    if (!f || !f.nut) continue;
    addTo(tot, scale(per100(f, it.state), g));
  }
  const finalW = Number(recipe.finalWeight) || rawWeight;
  const p = {};
  for (const k of NUTRIENT_KEYS) p[k] = finalW > 0 ? (tot[k] / finalW) * 100 : 0;
  return { per100: p, totals: tot, rawWeight, finalWeight: finalW };
}

// Prijatá energia = skonzumované gramy × kcal na 100 g / 100 (platí pre všetky živiny)
export function entryNutrients(entry) {
  const g = Number(entry.eatenG) || 0;
  return scale(entry.per100 || {}, g);
}

export function dayTotals(entries) {
  const tot = emptyTotals();
  for (const e of entries) addTo(tot, entryNutrients(e));
  return tot;
}

export function energyRange(ageMonths) {
  return ENERGY_RANGES.find((r) => ageMonths >= r.fromM && ageMonths < r.toM) || null;
}
export function drvFor(ageMonths) {
  if (ageMonths < 6) return null;
  return ageMonths < 12 ? DRV_7_11 : DRV_12_36;
}

// Energetický cieľ podľa nastavení; null = zobraziť bez cieľa
export function energyTarget(settings, ageMonths, weeksSinceStart) {
  const mode = settings.energyMode || 'orient';
  if (mode === 'none') return { target: null, reason: 'Zobrazenie bez cieľovej hodnoty (nastavenie).' };
  if (mode === 'custom' && settings.customEnergy) return { target: Number(settings.customEnergy), reason: 'Individuálny cieľ zadaný podľa odporúčania pediatra.' };
  if (weeksSinceStart != null && weeksSinceStart < 4) return { target: null, reason: 'Prvé 4 týždne príkrmov: učenie sa chutí – energia sa voči cieľu nehodnotí.' };
  const r = energyRange(ageMonths);
  if (!r) return { target: null, reason: 'Pre tento vek nie je orientačný rozsah k dispozícii.' };
  return { target: Math.round((r.low + r.high) / 2), range: r, reason: `Orientačná hodnota pre dojčené deti ${r.label} (PAHO/WHO 2003: ${r.low}–${r.high} kcal z príkrmov). Nejde o predpis.` };
}

export function isIronRich(food) {
  const n = per100(food, food.default);
  return n && n.fe != null && n.fe >= 1.0 && food.cat !== 'oleje';
}
export function isVitCRich(food) {
  const n = per100(food, food.default);
  return n && n.vitC != null && n.vitC >= 20;
}
