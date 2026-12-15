// AUTOGENEROVANÉ (tools/gen_sw.mjs). Offline cache všetkých súborov aplikácie.
const CACHE = 'babyfood-3c1e7afb083c';
const ASSETS = [
  "./",
  "./css/app.css",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./js/app.js",
  "./js/backup.js",
  "./js/data/content.js",
  "./js/data/foods.js",
  "./js/data/growth-who.js",
  "./js/data/recipes.js",
  "./js/data/sources.js",
  "./js/db.js",
  "./js/growth.js",
  "./js/nav.js",
  "./js/nutrition.js",
  "./js/plan.js",
  "./js/recipes.js",
  "./js/store.js",
  "./js/ui.js",
  "./js/util.js",
  "./js/views/allergens.js",
  "./js/views/common.js",
  "./js/views/diary.js",
  "./js/views/digestion.js",
  "./js/views/foods.js",
  "./js/views/growth.js",
  "./js/views/home.js",
  "./js/views/more.js",
  "./js/views/nutrition.js",
  "./js/views/onboarding.js",
  "./js/views/plan.js",
  "./js/views/recipes.js",
  "./js/views/safety.js",
  "./js/views/settings.js",
  "./js/views/sources.js",
  "./manifest.webmanifest"
];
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
