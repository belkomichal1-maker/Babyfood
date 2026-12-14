// Stav aplikácie v pamäti (načítaný z IndexedDB) + ukladanie.
import * as db from './db.js';
import { setCustomFoods } from './nutrition.js';
import { buildSchedule } from './plan.js';
import { today, addDays } from './util.js';

export const DEFAULT_PROFILE = {
  name: '',
  sex: null, // 'F' | 'M' – nezadané, neodhadujeme
  birthDate: '', // predvyplnenie pri prvom spustení z prefill.js (ak existuje)
  term: '',
  health: '',
  feeding: '',
  plannedStart: '',
  country: 'Slovensko',
  lang: 'Slovenčina',
  method: 'combo',
  startDate: null,
  readiness: {},
  readinessCheckedAt: null,
  highRisk: { eczema: null, foodAllergy: null, priorReaction: null },
  doctorCleared: false,
};
export const DEFAULT_SETTINGS = { newFoodGap: 2, allergenGap: 3, energyMode: 'orient', customEnergy: null, exportReminderDays: 3, onboarded: false };

export const S = {
  profile: { ...DEFAULT_PROFILE }, settings: { ...DEFAULT_SETTINGS }, plan: {}, favorites: [], allergenStatus: {}, vitD: {},
  diary: [], recipes: [], customFoods: [], allergenLog: [], digestion: [], growth: [],
  version: 0,
};
const KV = ['profile', 'settings', 'plan', 'favorites', 'allergenStatus', 'vitD'];
const COLL = ['diary', 'recipes', 'customFoods', 'allergenLog', 'digestion', 'growth'];

export async function loadAll() {
  for (const k of KV) {
    const v = await db.kvGet(k, null);
    if (v != null) S[k] = (k === 'profile') ? { ...DEFAULT_PROFILE, ...v } : (k === 'settings') ? { ...DEFAULT_SETTINGS, ...v } : v;
    else if (k === 'profile') {
      // prvé spustenie: voliteľné predvyplnenie (súbor nemusí existovať)
      try { const m = await import('./prefill.js'); S.profile = { ...DEFAULT_PROFILE, ...m.PREFILL }; } catch { S.profile = { ...DEFAULT_PROFILE }; }
    }
  }
  for (const c of COLL) S[c] = await db.getAll(c);
  setCustomFoods(S.customFoods);
  bump();
}

let schedCache = null;
function bump() { S.version += 1; schedCache = null; }

export function ctx(t = today()) {
  return { profile: S.profile, settings: S.settings, plan: S.plan, diary: S.diary, allergenLog: S.allergenLog, allergenStatus: S.allergenStatus, today: t };
}
export function schedule() {
  const t = today();
  if (schedCache && schedCache.v === S.version && schedCache.t === t) return schedCache.s;
  const until = addDays(S.profile.birthDate, 731);
  const s = buildSchedule(ctx(t), until);
  schedCache = { v: S.version, t, s };
  return s;
}

export async function saveKV(key, value) {
  await db.kvSet(key, value);
  S[key] = value;
  bump();
}
export async function saveRec(store, rec) {
  const r = await db.put(store, rec);
  const arr = S[store];
  const i = arr.findIndex((x) => x.id === r.id);
  if (i >= 0) arr[i] = r; else arr.push(r);
  if (store === 'customFoods') setCustomFoods(S.customFoods);
  bump();
  return r;
}
export async function delRec(store, id) {
  await db.del(store, id);
  S[store] = S[store].filter((x) => x.id !== id);
  if (store === 'customFoods') setCustomFoods(S.customFoods);
  bump();
}
// atomické uloženie viacerých záznamov (napr. denník + register alergénov)
export async function saveBatch(ops) {
  const now = new Date().toISOString();
  const prepared = ops.map((o) => (o.op === 'delete' ? o : { ...o, rec: { ...o.rec, id: o.rec.id || db.uid(o.store.slice(0, 2) + '_'), createdAt: o.rec.createdAt || now } }));
  await db.batch(prepared);
  for (const o of prepared) {
    if (o.op === 'delete') { S[o.store] = S[o.store].filter((x) => x.id !== o.id); continue; }
    const arr = S[o.store];
    const r = { ...o.rec, updatedAt: now };
    const i = arr.findIndex((x) => x.id === r.id);
    if (i >= 0) arr[i] = r; else arr.push(r);
  }
  setCustomFoods(S.customFoods);
  bump();
  return prepared.map((p) => p.rec);
}

export function byDate(store, date) { return S[store].filter((r) => r.date === date).sort((a, b) => ((a.time || '') < (b.time || '') ? -1 : 1)); }
