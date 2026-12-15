// Spoločné komponenty pre obrazovky.
import { RECIPES } from '../data/recipes.js';
import { allFoods, getFood, CATEGORIES } from '../nutrition.js';
import { openSheet, icon } from '../ui.js';
import { esc, norm } from '../util.js';
import { S } from '../store.js';
import { ALLERGENS } from '../data/content.js';

const FOOD_EMOJI = {
  mrkva: '🥕', tekvica: '🎃', zemiak: '🥔', cuketa: '🥒', brokolica: '🥦', batat: '🍠', hrasok: '🫛', karfiol: '🥦', spenat: '🥬', pastrnak: '🥕', cvikla: '🫜', fazulka: '🫛', kalerab: '🥬', avokado: '🥑', paradajka: '🍅', uhorka: '🥒', paprika: '🫑',
  jablko: '🍎', hruska: '🍐', banan: '🍌', broskyna: '🍑', marhula: '🍑', slivka: '🫐', cucoriedky: '🫐', jahody: '🍓', maliny: '🍓', mango: '🥭', melon: '🍈', hrozno: '🍇', kiwi: '🥝', pomaranc: '🍊',
  ovos: '🥣', psenica: '🥣', cestoviny: '🍝', chlieb: '🍞', pseno: '🌾', pohanka: '🌾', ryza: '🍚', quinoa: '🌾', kuskus: '🌾', jacmen: '🌾', amarant: '🌾', kukurica: '🌽',
  kuracie: '🍗', kuracie_stehno: '🍗', hovadzie: '🥩', hovadzie_mlete: '🥩', morcacie: '🦃', teletina: '🥩', bravcove: '🥩', jahnacie: '🥩', kralik: '🐇',
  losos: '🐟', treska: '🐟', pstruh: '🐟', sardinky: '🐟', makrela: '🐟', tuniak: '🐟', krevety: '🦐', vajce: '🥚',
  sosovica: '🫘', cicer: '🫘', fazula: '🫘', fazula_cierna: '🫘', hrach: '🫛', tofu: '🧈', hummus: '🫘',
  jogurt: '🥛', tvaroh: '🧀', mozzarella: '🧀', cheddar: '🧀', ricotta: '🧀', mlieko: '🥛', maslo: '🧈',
  arasidy: '🥜', mandle: '🌰', kesu: '🌰', vlasske: '🌰', lieskove: '🌰', tahini: '🫙', chia: '🌱', lan: '🌱', tekvicove: '🌱', slnecnicove: '🌻',
  repkovy: '🫒', olivovy: '🫒', slnecnicovy: '🌻', sojove_mlieko: '🥛', voda: '💧', mm: '🤱',
};
export function foodEmoji(f) {
  if (!f) return '🍽️';
  return FOOD_EMOJI[f.id] || (CATEGORIES[f.cat] || CATEGORIES.ostatne).icon;
}
export function allergenName(id) { const a = ALLERGENS.find((x) => x.id === id); return a ? a.name : id; }

export function chokeBadge(f) {
  if (!f) return '';
  if (f.choke >= 2) return '<span class="badge b-red">Vysoké riziko dusenia v nevhodnej forme</span>';
  if (f.choke === 1) return '<span class="badge b-orange">Stredné riziko dusenia</span>';
  return '<span class="badge b-green">Nízke riziko pri správnej úprave</span>';
}

// Výber potraviny (alebo receptu) v sheete
export function pickFood({ title = 'Vyber potravinu', includeRecipes = false, includeWater = false } = {}) {
  return new Promise((resolve) => {
    let cat = 'all', q = '';
    let resolved = false;
    const items = () => {
      let list = allFoods().filter((f) => !f.hidden);
      if (includeWater) list = [getFood('voda'), getFood('mm'), ...list];
      if (cat !== 'all') list = list.filter((f) => f.cat === cat);
      if (q) list = list.filter((f) => norm(f.name).includes(norm(q)));
      let html = list.map((f) => `<button class="li" data-pick="${esc(f.id)}"><span class="ic">${foodEmoji(f)}</span><span class="txt"><span class="t">${esc(f.name)}</span><span class="s">${esc((CATEGORIES[f.cat] || {}).label || '')}${f.allergen ? ' · alergén' : ''}${f.custom ? ' · vlastná' : ''}</span></span></button>`).join('');
      if (includeRecipes && (cat === 'all' || cat === 'recept')) {
        const rs = S.recipes.filter((r) => !q || norm(r.name).includes(norm(q)));
        const bs = RECIPES.filter((r) => !q || norm(r.name).includes(norm(q)));
        html = rs.map((r) => `<button class="li" data-pick-recipe="${esc(r.id)}"><span class="ic">🍲</span><span class="txt"><span class="t">${esc(r.name)}</span><span class="s">Môj recept · ${r.items.length} ingrediencií</span></span></button>`).join('')
          + (cat === 'recept' || q ? bs.map((r) => `<button class="li" data-pick-recipe="${esc(r.id)}"><span class="ic">${r.emoji || '🍲'}</span><span class="txt"><span class="t">${esc(r.name)}</span><span class="s">Recept z aplikácie · etapa ${r.stage}</span></span></button>`).join('') : '') + html;
      }
      return html || '<div class="empty">Nič sa nenašlo.</div>';
    };
    const cats = ['all', ...(includeRecipes ? ['recept'] : []), ...Object.keys(CATEGORIES).filter((c) => c !== 'recept')];
    const sheet = openSheet({
      title,
      body: `<div class="search"><span>${icon('search', 18)}</span><input class="in" type="search" placeholder="Hľadať…" data-q autocomplete="off"></div>
        <div class="chips" style="margin-top:10px">${cats.map((c) => `<button class="chip ${c === cat ? 'on' : ''}" data-cat="${c}">${c === 'all' ? 'Všetko' : CATEGORIES[c].icon + ' ' + CATEGORIES[c].label}</button>`).join('')}</div>
        <div class="list" data-list>${items()}</div>`,
      onMount: (api) => {
        const list = api.el.querySelector('[data-list]');
        api.el.querySelector('[data-q]').addEventListener('input', (e) => { q = e.target.value; list.innerHTML = items(); });
        api.el.addEventListener('click', (e) => {
          const c = e.target.closest('[data-cat]');
          if (c) { cat = c.dataset.cat; api.el.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('on', b.dataset.cat === cat)); list.innerHTML = items(); return; }
          const p = e.target.closest('[data-pick]');
          if (p) { resolved = true; api.close(); resolve({ type: 'food', id: p.dataset.pick }); return; }
          const r = e.target.closest('[data-pick-recipe]');
          if (r) { resolved = true; api.close(); resolve({ type: 'recipe', id: r.dataset.pickRecipe }); }
        });
        const obs = new MutationObserver(() => { if (!document.body.contains(api.el)) { obs.disconnect(); if (!resolved) resolve(null); } });
        obs.observe(document.body, { childList: true });
      },
    });
    void sheet;
  });
}

export function emergencyCard() {
  return `<div class="card danger"><h3>🚨 Príznaky anafylaxie alebo dusenia?</h3>
    <p>Ťažkosti s dýchaním, opuch jazyka, modranie, ochabnutosť → okamžite volajte záchrannú službu.</p>
    <div class="emergency" style="margin-top:10px"><a class="btn danger" href="tel:112">${icon('phone', 20)} 112</a><a class="btn danger" href="tel:155">${icon('phone', 20)} 155</a></div></div>`;
}

export function formVal(root, name) { const el = root.querySelector(`[name="${name}"]`); return el ? el.value : null; }
