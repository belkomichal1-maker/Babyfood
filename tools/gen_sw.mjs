// Vygeneruje www/sw.js so zoznamom všetkých súborov na offline použitie a verziou podľa obsahu.
import { readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
// Voliteľný argument: iný priečinok (napr. verejná verzia bez prefill.js)
const root = process.argv[2] ? new URL(process.argv[2].replace(/\/?$/, '/'), 'file://' + process.cwd() + '/').pathname : new URL('../www/', import.meta.url).pathname;
const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (!p.endsWith('sw.js') && !p.endsWith('.DS_Store') && !p.endsWith('icon.svg')) files.push(relative(root, p)); } };
walk(root);
files.sort();
const h = createHash('sha256');
for (const f of files) h.update(f).update(readFileSync(join(root, f)));
const version = h.digest('hex').slice(0, 12);
const assets = ['./', ...files.map((f) => './' + f)];
writeFileSync(join(root, 'sw.js'), `// AUTOGENEROVANÉ (tools/gen_sw.mjs). Offline cache všetkých súborov aplikácie.
const CACHE = 'babyfood-${version}';
const ASSETS = ${JSON.stringify(assets, null, 2)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('babyfood-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match('./index.html'))));
});
`);
console.log('sw.js', version, assets.length, 'súborov');
