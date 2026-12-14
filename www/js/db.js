// Lokálna databáza (IndexedDB). Všetky zápisy idú cez sériovú frontu, aby sa zabránilo
// súbežným konfliktom. Po každom úspešne dokončenom (commitnutom) zápise sa vyvolá udalosť 'change',
// na ktorú reaguje automatické zálohovanie.

export const DB_NAME = 'babyfood';
export const DB_VERSION = 1;
export const STORES = ['kv', 'diary', 'recipes', 'customFoods', 'allergenLog', 'digestion', 'growth'];

let dbPromise = null;
const listeners = new Set();
let queue = Promise.resolve();

export function uid(prefix = '') {
  const a = crypto.getRandomValues(new Uint8Array(8));
  return prefix + Date.now().toString(36) + Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 8);
}

function reqP(req) {
  return new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); });
}

export function openDB(name = DB_NAME) {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const r = indexedDB.open(name, DB_VERSION);
    r.onupgradeneeded = () => {
      const db = r.result;
      for (const s of STORES) {
        if (!db.objectStoreNames.contains(s)) {
          const os = db.createObjectStore(s, { keyPath: 'id' });
          if (s !== 'kv' && s !== 'customFoods' && s !== 'recipes') os.createIndex('date', 'date');
        }
      }
    };
    r.onsuccess = () => {
      const db = r.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    r.onerror = () => reject(r.error);
    r.onblocked = () => reject(new Error('Databáza je zablokovaná iným oknom aplikácie.'));
  });
  return dbPromise;
}

export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function emit(info) { for (const fn of listeners) { try { fn(info); } catch (e) { console.error(e); } } }

// Spustí zápisovú transakciu sériovo; resolve až po 'complete' (dáta sú trvalo zapísané).
function writeTx(stores, fn, info) {
  const run = async () => {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(stores, 'readwrite', { durability: 'strict' });
      let result;
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Transakcia prerušená'));
      try {
        result = fn(tx);
      } catch (e) {
        tx.abort();
        reject(e);
      }
    });
  };
  const p = queue.then(run, run);
  queue = p.catch(() => {});
  return p.then((r) => { emit(info); return r; });
}

export async function getAll(store) {
  const db = await openDB();
  return reqP(db.transaction(store).objectStore(store).getAll());
}
export async function get(store, id) {
  const db = await openDB();
  return reqP(db.transaction(store).objectStore(store).get(id));
}
export function put(store, rec) {
  const now = new Date().toISOString();
  const r = { ...rec, id: rec.id || uid(store.slice(0, 2) + '_'), updatedAt: now, createdAt: rec.createdAt || now };
  return writeTx([store], (tx) => { tx.objectStore(store).put(r); return r; }, { store, op: 'put', id: r.id }).then(() => r);
}
export function putMany(store, recs) {
  return writeTx([store], (tx) => { const os = tx.objectStore(store); recs.forEach((r) => os.put(r)); }, { store, op: 'putMany' });
}
export function del(store, id) {
  return writeTx([store], (tx) => { tx.objectStore(store).delete(id); }, { store, op: 'delete', id });
}
// Viac zápisov v jednej atomickej transakcii: ops = [{store, op:'put'|'delete', rec|id}]
export function batch(ops) {
  const stores = [...new Set(ops.map((o) => o.store))];
  const now = new Date().toISOString();
  return writeTx(stores, (tx) => {
    for (const o of ops) {
      const os = tx.objectStore(o.store);
      if (o.op === 'delete') os.delete(o.id);
      else os.put({ ...o.rec, updatedAt: now, createdAt: o.rec.createdAt || now });
    }
  }, { store: stores.join(','), op: 'batch' });
}

export async function kvGet(key, def = null) {
  const r = await get('kv', key);
  return r ? r.value : def;
}
export function kvSet(key, value) {
  return put('kv', { id: key, value });
}

// Export kompletného stavu (na zálohu)
export async function exportAll() {
  const db = await openDB();
  const tx = db.transaction(STORES, 'readonly');
  const out = {};
  await Promise.all(STORES.map(async (s) => { out[s] = await reqP(tx.objectStore(s).getAll()); }));
  return out;
}

// Atomická náhrada všetkých údajov (obnova zo zálohy). Buď prebehne celá, alebo nič.
export function replaceAll(data) {
  return writeTx(STORES, (tx) => {
    for (const s of STORES) {
      const os = tx.objectStore(s);
      os.clear();
      for (const r of data[s] || []) os.put(r);
    }
  }, { store: '*', op: 'restore' });
}
