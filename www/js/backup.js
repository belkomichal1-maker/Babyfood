// Automatické zálohovanie po každej zmene.
//
// Realita platformy (iOS Safari / PWA na ploche): webová aplikácia NEMÁ trvalý prístup k priečinku
// v aplikácii Súbory a nemôže do neho zapisovať bez potvrdenia používateľa. Preto:
//  1) Po každom úspešnom zápise sa automaticky vytvorí overená záloha v samostatnej lokálnej
//     databáze (verzie + kontrolný súčet SHA-256). Chráni pred poškodením/stratou údajov v hlavnej
//     databáze, chybnou obnovou a omylom vymazanými záznamami.
//  2) Kópiu mimo aplikácie (Súbory / iCloud Drive / Na mojom iPhone) vytvára používateľ jedným
//     ťuknutím cez systémové zdieľanie. Aplikácia jasne ukazuje, koľko zmien ešte nie je exportovaných.

import { onChange, exportAll, replaceAll, STORES } from './db.js';

const BDB = 'babyfood-backups';
const FORMAT = 'babyfood-backup';
const SCHEMA = 1;
const KEEP_RECENT = 20;
const KEEP_DAILY = 30;

let bdbP = null;
let timer = null;
let running = null;
let rerun = false;
let retryDelay = 2000;
const statusListeners = new Set();
let status = null;

function reqP(req) { return new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); }); }

function openBDB() {
  if (bdbP) return bdbP;
  bdbP = new Promise((resolve, reject) => {
    const r = indexedDB.open(BDB, 1);
    r.onupgradeneeded = () => {
      const db = r.result;
      db.createObjectStore('versions', { keyPath: 'id' });
      db.createObjectStore('meta', { keyPath: 'id' });
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return bdbP;
}

function txDone(tx) { return new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); }); }

async function loadStatus() {
  if (status) return status;
  const db = await openBDB();
  const s = await reqP(db.transaction('meta').objectStore('meta').get('status'));
  status = s || { id: 'status', changeCounter: 0, lastRevision: 0, lastSuccessAt: null, lastError: null, lastErrorAt: null, lastExportAt: null, lastExportRevision: 0, failures: 0 };
  return status;
}
async function saveStatus() {
  const db = await openBDB();
  const tx = db.transaction('meta', 'readwrite');
  tx.objectStore('meta').put(status);
  await txDone(tx);
  for (const fn of statusListeners) fn(getStatusSync());
}

export function onStatus(fn) { statusListeners.add(fn); return () => statusListeners.delete(fn); }
export function getStatusSync() {
  if (!status) return null;
  const pending = status.changeCounter - status.lastRevision;
  const notExported = status.lastRevision - (status.lastExportRevision || 0);
  let level = 'green';
  if (status.lastError && pending > 0) level = 'red';
  else if (pending > 0) level = 'orange';
  return { ...status, pending, notExported, level, running: !!running };
}
export async function getStatus() { await loadStatus(); return getStatusSync(); }

export async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

function counts(data) { const c = {}; for (const s of STORES) c[s] = (data[s] || []).length; return c; }

export async function buildEnvelope(revision) {
  const data = await exportAll();
  const dataStr = JSON.stringify(data);
  const checksum = await sha256(dataStr);
  const env = { format: FORMAT, schema: SCHEMA, app: 'BabyFood', createdAt: new Date().toISOString(), revision, counts: counts(data), checksum, data };
  return { env, json: JSON.stringify(env) };
}

export async function verifyJson(json) {
  let env;
  try { env = JSON.parse(json); } catch (e) { return { ok: false, error: 'Súbor nie je platný JSON.' }; }
  if (!env || env.format !== FORMAT) return { ok: false, error: 'Nejde o zálohu aplikácie BabyFood.' };
  if (env.schema > SCHEMA) return { ok: false, error: 'Záloha pochádza z novšej verzie aplikácie.' };
  if (!env.data || typeof env.data !== 'object') return { ok: false, error: 'Záloha neobsahuje údaje.' };
  const sum = await sha256(JSON.stringify(env.data));
  if (sum !== env.checksum) return { ok: false, error: 'Kontrola integrity zlyhala – záloha je poškodená alebo upravená.', env };
  for (const s of STORES) if (env.data[s] && !Array.isArray(env.data[s])) return { ok: false, error: `Neplatná štruktúra (${s}).` };
  return { ok: true, env };
}

async function storeVersion(json, env, reason) {
  const db = await openBDB();
  const id = env.createdAt + '_' + String(env.revision).padStart(8, '0') + '_' + reason;
  const rec = { id, createdAt: env.createdAt, revision: env.revision, checksum: env.checksum, size: json.length, reason, counts: env.counts, json };
  const tx = db.transaction('versions', 'readwrite');
  tx.objectStore('versions').put(rec);
  await txDone(tx);
  // overenie: spätné načítanie a prepočet kontrolného súčtu
  const back = await reqP(db.transaction('versions').objectStore('versions').get(id));
  const v = await verifyJson(back && back.json);
  if (!v.ok) throw new Error('Overenie zálohy zlyhalo: ' + v.error);
  return rec;
}

async function prune() {
  const db = await openBDB();
  const all = await reqP(db.transaction('versions').objectStore('versions').getAll());
  all.sort((a, b) => (a.id < b.id ? 1 : -1)); // najnovšie prvé
  const keep = new Set();
  const autos = all.filter((v) => v.reason === 'auto');
  autos.slice(0, KEEP_RECENT).forEach((v) => keep.add(v.id));
  const days = new Map();
  for (const v of autos) { const d = v.createdAt.slice(0, 10); if (!days.has(d)) days.set(d, v.id); }
  [...days.values()].slice(0, KEEP_DAILY).forEach((id) => keep.add(id));
  all.filter((v) => v.reason !== 'auto').slice(0, 10).forEach((v) => keep.add(v.id));
  if (keep.size === all.length) return;
  const tx = db.transaction('versions', 'readwrite');
  for (const v of all) if (!keep.has(v.id)) tx.objectStore('versions').delete(v.id);
  await txDone(tx);
}

async function doBackup(reason = 'auto') {
  await loadStatus();
  const target = status.changeCounter;
  const { env, json } = await buildEnvelope(target);
  await storeVersion(json, env, reason);
  await prune();
  status.lastRevision = Math.max(status.lastRevision, target);
  status.lastSuccessAt = env.createdAt;
  status.lastError = null;
  status.failures = 0;
  await saveStatus();
  return env;
}

export function runBackupNow(reason = 'auto') {
  if (running) { rerun = true; return running; }
  running = (async () => {
    try {
      const env = await doBackup(reason);
      retryDelay = 2000;
      return env;
    } catch (e) {
      console.error('Záloha zlyhala', e);
      await loadStatus();
      status.lastError = String(e && e.message || e);
      status.lastErrorAt = new Date().toISOString();
      status.failures = (status.failures || 0) + 1;
      await saveStatus().catch(() => {});
      // automatické opakovanie s narastajúcim odstupom
      clearTimeout(timer);
      timer = setTimeout(() => runBackupNow('auto'), retryDelay);
      retryDelay = Math.min(retryDelay * 3, 5 * 60 * 1000);
      throw e;
    } finally {
      running = null;
      if (rerun) { rerun = false; schedule(50); }
    }
  })();
  return running;
}

function schedule(ms = 300) {
  clearTimeout(timer);
  timer = setTimeout(() => runBackupNow('auto').catch(() => {}), ms);
}

export async function initBackup() {
  await loadStatus();
  onChange(async () => {
    status.changeCounter += 1;
    await saveStatus();
    schedule();
  });
  // dobehnutie čakajúcich zmien po reštarte / návrate do aplikácie
  const catchUp = () => { const s = getStatusSync(); if (s && s.pending > 0) schedule(100); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') catchUp(); });
  window.addEventListener('online', catchUp);
  catchUp();
  // požiadavka na trvalé úložisko (Safari 17+ podporuje navigator.storage.persist)
  try { if (navigator.storage && navigator.storage.persist) status.persisted = await navigator.storage.persist(); } catch { /* nepodporované */ }
  await saveStatus();
}

export async function listVersions() {
  const db = await openBDB();
  const all = await reqP(db.transaction('versions').objectStore('versions').getAll());
  return all.map(({ json, ...m }) => m).sort((a, b) => (a.id < b.id ? 1 : -1));
}
export async function getVersionJson(id) {
  const db = await openBDB();
  const r = await reqP(db.transaction('versions').objectStore('versions').get(id));
  return r ? r.json : null;
}

export async function latestJson() {
  await loadStatus();
  const vs = await listVersions();
  if (vs.length && vs[0].revision >= status.changeCounter) return getVersionJson(vs[0].id);
  const env = await runBackupNow('auto');
  return JSON.stringify(env);
}

function fileName(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `BabyFood-zaloha-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`;
}

// Export do aplikácie Súbory (iOS share sheet → „Uložiť do Súborov“) alebo stiahnutie.
export async function exportToFiles() {
  await loadStatus();
  const json = await latestJson();
  const env = JSON.parse(json);
  const name = fileName();
  const file = new File([json], name, { type: 'application/json' });
  let method = 'download';
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    method = 'share';
    try {
      await navigator.share({ files: [file], title: 'Záloha BabyFood' });
    } catch (e) {
      if (e && e.name === 'AbortError') return { ok: false, cancelled: true };
      throw e;
    }
  } else {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  status.lastExportAt = new Date().toISOString();
  status.lastExportRevision = env.revision;
  await saveStatus();
  return { ok: true, method, name };
}

// Obnova: najprv bezpečnostná záloha aktuálneho stavu, potom atomická náhrada údajov.
export async function restoreFromJson(json) {
  const v = await verifyJson(json);
  if (!v.ok) throw new Error(v.error);
  await loadStatus();
  const { env: cur, json: curJson } = await buildEnvelope(status.changeCounter);
  await storeVersion(curJson, cur, 'pre-restore');
  await replaceAll(v.env.data);
  await runBackupNow('auto').catch(() => {});
  return v.env;
}

export async function deleteAllBackups() {
  const db = await openBDB();
  const tx = db.transaction(['versions', 'meta'], 'readwrite');
  tx.objectStore('versions').clear();
  await txDone(tx);
}
