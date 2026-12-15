// Hlavný modul: inicializácia, smerovanie (hash router), spodná navigácia, globálne akcie.
import { openDB } from './db.js';
import { initBackup, onStatus, getStatus, getStatusSync } from './backup.js';
import { S, loadAll } from './store.js';
import { icon, openSheet, bindChartTips, animateBars, closeAllSheets } from './ui.js';
import { esc } from './util.js';
import { go } from './nav.js';
import { SOURCES, SOURCE_TYPES } from './data/sources.js';

import * as home from './views/home.js';
import * as planV from './views/plan.js';
import * as foodsV from './views/foods.js';
import * as recipesV from './views/recipes.js';
import * as allergensV from './views/allergens.js';
import * as nutritionV from './views/nutrition.js';
import * as diaryV from './views/diary.js';
import * as digestionV from './views/digestion.js';
import * as growthV from './views/growth.js';
import * as safetyV from './views/safety.js';
import * as sourcesV from './views/sources.js';
import * as settingsV from './views/settings.js';
import * as onboardingV from './views/onboarding.js';
import * as moreV from './views/more.js';

const ROUTES = {
  home: home.render,
  plan: planV.renderPlan,
  calendar: planV.renderCalendar,
  order: planV.renderOrder,
  foods: foodsV.renderList,
  food: foodsV.renderDetail,
  recipes: recipesV.renderList,
  recipe: recipesV.renderDetail,
  allergens: allergensV.renderList,
  allergen: allergensV.renderDetail,
  nutrition: nutritionV.render,
  nutrients: nutritionV.renderEducation,
  diary: diaryV.render,
  digestion: digestionV.render,
  growth: growthV.render,
  safety: safetyV.render,
  firstaid: safetyV.renderFirstAid,
  unsafe: safetyV.renderUnsafe,
  methods: safetyV.renderMethods,
  readiness: safetyV.renderReadiness,
  sources: sourcesV.render,
  settings: settingsV.render,
  backup: settingsV.renderBackup,
  onboarding: onboardingV.render,
  more: moreV.render,
};
const TABS = [
  { id: 'home', label: 'Domov', icon: 'home' },
  { id: 'plan', label: 'Plán', icon: 'plan' },
  { id: 'add', label: '', icon: 'plus' },
  { id: 'diary', label: 'Denník', icon: 'book' },
  { id: 'more', label: 'Viac', icon: 'grid' },
];
const TAB_OF = { home: 'home', plan: 'plan', calendar: 'plan', order: 'plan', diary: 'diary' };

let actions = {};
let current = null;

function rerender() { render(true); }

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '') || 'home';
  const [pathPart, query = ''] = h.split('?');
  const [route, ...rest] = pathPart.split('/');
  const params = Object.fromEntries(new URLSearchParams(query));
  if (rest.length) params.id = decodeURIComponent(rest.join('/'));
  return { route, params };
}

async function render(keepScroll = false) {
  const { route, params } = parseHash();
  if (!S.settings.onboarded && route !== 'onboarding' && route !== 'sources' && route !== 'firstaid') { go('onboarding'); return; }
  const fn = ROUTES[route] || ROUTES.home;
  const y = window.scrollY;
  let v;
  try {
    v = await fn(params);
  } catch (e) {
    console.error(e);
    v = { title: 'Chyba', html: `<div class="card danger"><b>Nastala chyba pri zobrazení.</b><p class="small">${esc(e.message)}</p></div>` };
  }
  current = { route, params, v };
  actions = v.actions || {};
  const app = document.getElementById('app');
  const backupBtn = route === 'home' ? `<button class="pill-status" data-act="backup-status" aria-label="Stav zálohy"><span class="dot" id="bk-dot"></span><span id="bk-txt">Záloha</span></button>` : '';
  app.innerHTML = `
    <header class="topbar">
      ${v.back ? `<button class="back-btn" data-act="back" aria-label="Späť">${icon('back')}</button>` : ''}
      <div class="title"><h1>${esc(v.title || '')}</h1>${v.sub ? `<div class="sub">${esc(v.sub)}</div>` : ''}</div>
      ${v.headRight || ''}${backupBtn}
    </header>
    <main class="main ${keepScroll ? '' : 'view-enter'}" id="main">${v.html}</main>
    ${route === 'onboarding' ? '' : `<nav class="tabbar" aria-label="Hlavná navigácia"><div class="in">${TABS.map((t) => t.id === 'add'
      ? `<button class="tab" data-act="quick-add" aria-label="Pridať záznam"><span class="fab">${icon('plus', 28, 2.6)}</span></button>`
      : `<button class="tab ${(TAB_OF[route] || (route === 'home' ? 'home' : 'more')) === t.id ? 'on' : ''}" data-act="tab" data-id="${t.id}">${icon(t.icon, 24)}<span>${t.label}</span></button>`).join('')}</div></nav>`}`;
  const main = document.getElementById('main');
  if (v.mount) await v.mount(main);
  bindChartTips(main);
  animateBars(app);
  updateBackupPill();
  if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
}

async function updateBackupPill() {
  const dot = document.getElementById('bk-dot');
  if (!dot) return;
  const s = await getStatus();
  dot.className = 'dot ' + s.level;
  const txt = document.getElementById('bk-txt');
  txt.textContent = s.level === 'green' ? 'Uložené' : s.level === 'orange' ? 'Ukladám…' : 'Chyba zálohy';
}

function showSource(id) {
  const s = SOURCES[id];
  if (!s) return;
  openSheet({
    title: 'Odborný zdroj',
    body: `<div class="card"><span class="badge b-blue">${esc(SOURCE_TYPES[s.type] || s.type)}</span>
      <h3 style="margin-top:10px">${esc(s.title)}</h3>
      <p class="muted">${esc(s.authors)}</p>
      <div class="kv"><span>Organizácia</span><b>${esc(s.org)}</b></div>
      <div class="kv"><span>Rok</span><b>${s.year}</b></div>
      <div class="kv"><span>Publikácia</span><b>${esc(s.pub)}</b></div>
      ${s.doi ? `<div class="kv"><span>DOI</span><b><a href="https://doi.org/${esc(s.doi)}" target="_blank" rel="noopener">${esc(s.doi)}</a></b></div>` : ''}
      <div class="kv"><span>Odkaz</span><b><a href="${esc(s.url)}" target="_blank" rel="noopener">otvoriť</a></b></div>
      ${s.note ? `<p class="small" style="margin-top:10px">${esc(s.note)}</p>` : ''}</div>`,
  });
}

document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  if (act === 'tab') { closeAllSheets(); go(el.dataset.id); return; }
  if (act === 'back') { history.length > 1 ? history.back() : go('home'); return; }
  if (act === 'go') { closeAllSheets(); go(el.dataset.href); return; }
  if (act === 'source') { showSource(el.dataset.id); return; }
  if (act === 'quick-add') { diaryV.openEntryForm({}); return; }
  if (act === 'backup-status') { go('backup'); return; }
  const fn = actions[act];
  if (fn) { if (!el.matches('input,select,textarea')) e.preventDefault(); await fn(el, e); }
});

window.addEventListener('hashchange', () => { closeAllSheets(); render(); });
document.addEventListener('babyfood:changed', () => { if (current) rerender(); });

async function start() {
  try {
    await openDB();
    await initBackup();
    await loadAll();
  } catch (e) {
    document.getElementById('app').innerHTML = `<div class="main"><div class="card danger"><h3>Úložisko nie je dostupné</h3><p>${esc(e.message)}</p><p class="small">V súkromnom režime Safari alebo pri zakázanom úložisku nemôže aplikácia ukladať údaje.</p></div></div>`;
    return;
  }
  onStatus(() => updateBackupPill());
  await render();
  setupUpdates();
}

// Aktualizácie: nová verzia (nový sw.js) sa stiahne pri otvorení aplikácie a hneď sa načíta –
// ale nikdy uprostred rozpísaného formulára a až po dobehnutí automatickej zálohy.
function setupUpdates() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const hadController = !!navigator.serviceWorker.controller; // pri úplne prvej inštalácii sa nereloaduje
  let pending = false, reloading = false;
  const busy = () => !!document.querySelector('.sheet-wrap') || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
  const doReload = async () => {
    if (reloading) return;
    reloading = true;
    for (let i = 0; i < 20; i++) { const st = getStatusSync(); if (!st || !(st.pending > 0)) break; await new Promise((r) => setTimeout(r, 150)); }
    location.reload();
  };
  const tryReload = () => { if (pending && !busy()) doReload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) { pending = true; tryReload(); } });
  window.addEventListener('hashchange', () => setTimeout(tryReload, 50));
  document.addEventListener('click', () => setTimeout(tryReload, 600));
  navigator.serviceWorker.register('./sw.js').then((reg) => {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
      else if (pending) doReload();
    });
  }).catch((err) => console.warn('SW', err));
}
start();
