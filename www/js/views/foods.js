import { S, ctx, schedule, saveKV, saveRec, delRec, saveBatch } from '../store.js';
import { allFoods, getFood, per100, stateLabel, CATEGORIES, NUTRIENT_META, NUTRIENT_KEYS, isIronRich, recipePer100 } from '../nutrition.js';
import { foodStatus, FOOD_STATUS, exposures, plannedDateOf, consistencyText, DEFAULT_QUEUE } from '../plan.js';
import { STAGES } from '../data/content.js';
import { icon, srcLinks, openSheet, toast, confirmSheet } from '../ui.js';
import { esc, norm, num, parseNum, fmtDate } from '../util.js';
import { foodEmoji, allergenName, chokeBadge, pickFood } from './common.js';
import { openEntryForm } from './diary.js';
import { postponeSheet } from './plan.js';
import { refresh, go } from '../nav.js';
import { ALLERGENS } from '../data/content.js';
import { ageMonthsDecimal, today } from '../util.js';

let listState = { q: '', cat: 'all', filter: 'all' };

export function renderList(params) {
  if (params.add) setTimeout(() => customFoodForm(), 50);
  const c = ctx();
  const sched = schedule();
  const ex = exposures(c);
  const fav = new Set(S.favorites || []);
  const ageM = ageMonthsDecimal(S.profile.birthDate, today());
  const list = () => {
    let l = allFoods().filter((f) => !f.hidden);
    if (listState.cat !== 'all') l = l.filter((f) => f.cat === listState.cat);
    if (listState.q) l = l.filter((f) => norm(f.name).includes(norm(listState.q)));
    if (listState.filter === 'fav') l = l.filter((f) => fav.has(f.id));
    if (listState.filter === 'allergen') l = l.filter((f) => f.allergen);
    if (listState.filter === 'iron') l = l.filter(isIronRich);
    if (listState.filter === 'now') l = l.filter((f) => f.minM <= Math.max(6, ageM + 0.25));
    if (listState.filter === 'introduced') l = l.filter((f) => ex.has(f.id));
    if (listState.filter === 'new') l = l.filter((f) => !ex.has(f.id));
    return l.map((f) => {
      const st = foodStatus(c, f.id, sched, ex);
      const n = per100(f, f.default);
      return `<button class="li" data-act="open" data-id="${f.id}"><span class="ic">${foodEmoji(f)}</span><span class="txt"><span class="t">${esc(f.name)} ${fav.has(f.id) ? '❤️' : ''}</span>
        <span class="s">${n ? num(n.kcal, 0) + ' kcal · Fe ' + num(n.fe, 1) + ' mg / 100 g' : ''}${f.allergen ? ' · alergén' : ''}${f.custom ? ' · vlastná' : ''}</span>
        <span class="badge ${FOOD_STATUS[st].cls}">${FOOD_STATUS[st].label}</span></span>${icon('chev', 18)}</button>`;
    }).join('') || '<div class="empty">Nič sa nenašlo.</div>';
  };
  const filters = [['all', 'Všetky'], ['now', 'Vhodné teraz'], ['iron', '🩸 Železo'], ['allergen', 'Alergény'], ['fav', '❤️ Obľúbené'], ['introduced', 'Zavedené'], ['new', 'Ešte nie']];
  return {
    title: 'Potraviny', sub: `${allFoods().filter((f) => !f.hidden).length} potravín · USDA SR28`,
    headRight: `<button class="icon-btn" data-act="add-custom" aria-label="Pridať vlastnú potravinu">${icon('plus', 20)}</button>`,
    html: `<div class="search"><span>${icon('search', 18)}</span><input class="in" type="search" placeholder="Hľadať potravinu…" value="${esc(listState.q)}" data-q></div>
      <div class="chips" style="margin-top:10px">${['all', ...Object.keys(CATEGORIES).filter((k) => k !== 'recept')].map((k) => `<button class="chip ${listState.cat === k ? 'on' : ''}" data-act="cat" data-v="${k}">${k === 'all' ? 'Všetko' : CATEGORIES[k].icon + ' ' + CATEGORIES[k].label}</button>`).join('')}</div>
      <div class="chips">${filters.map(([k, l]) => `<button class="chip ${listState.filter === k ? 'on' : ''}" data-act="filter" data-v="${k}">${l}</button>`).join('')}</div>
      <button class="btn light block" style="margin-bottom:12px" data-act="go" data-href="recipes">🍲 Recepty (viaczložkové jedlá)</button>
      <div class="list" data-list>${list()}</div>`,
    mount: (root) => {
      root.querySelector('[data-q]').addEventListener('input', (e) => { listState.q = e.target.value; root.querySelector('[data-list]').innerHTML = list(); });
    },
    actions: {
      cat: (el) => { listState.cat = el.dataset.v; refresh(); },
      filter: (el) => { listState.filter = el.dataset.v; refresh(); },
      open: (el) => go('food/' + el.dataset.id),
      'add-custom': () => customFoodForm(),
    },
  };
}

function nutTable(n) {
  if (!n) return '<p class="small muted">Bez nutričných údajov.</p>';
  const rows = ['kcal', 'protein', 'fat', 'carbs', 'sugar', 'fiber', 'fe', 'zn', 'ca', 'mg', 'k', 'na', 'vitA', 'vitC', 'vitD', 'b12', 'folate'];
  return rows.filter((k) => k in n).map((k) => `<div class="kv"><span>${k === 'fe' ? '<b>🩸 Železo</b>' : NUTRIENT_META[k].label}</span><b>${n[k] == null ? 'neuvedené' : num(n[k], NUTRIENT_META[k].dec) + ' ' + NUTRIENT_META[k].unit}</b></div>`).join('');
}

export function renderDetail(params) {
  const f = getFood(params.id);
  if (!f) return { title: 'Potravina', back: true, html: '<div class="card">Potravina sa nenašla.</div>' };
  const states = f.nut ? Object.keys(f.nut) : [];
  const state = params.s && states.includes(params.s) ? params.s : f.default;
  const n = per100(f, state);
  const c = ctx(); const sched = schedule(); const ex = exposures(c);
  const st = foodStatus(c, f.id, sched, ex);
  const exp = ex.get(f.id) || [];
  const pd = plannedDateOf(sched, f.id);
  const fav = (S.favorites || []).includes(f.id);
  const method = S.profile.method || 'combo';
  const inQueue = (S.plan.queue && S.plan.queue.length ? S.plan.queue : DEFAULT_QUEUE).includes(f.id) || f.inPlan;
  return {
    title: f.name, back: true, sub: (CATEGORIES[f.cat] || {}).label,
    headRight: `<button class="icon-btn" data-act="fav" aria-label="${fav ? 'Odobrať z obľúbených' : 'Pridať do obľúbených'}" style="color:${fav ? '#C2566A' : 'inherit'}">${icon(fav ? 'heartFill' : 'heart', 20)}</button>`,
    html: `
      <div class="card tint-beige"><div class="row"><span style="font-size:48px">${foodEmoji(f)}</span><div style="flex:1">
        <span class="badge ${FOOD_STATUS[st].cls}">${FOOD_STATUS[st].label}</span>
        <div class="small" style="margin-top:6px">${exp.length ? `Ponúknuté ${exp.length}× · prvé ochutnanie ${fmtDate(exp[0].date)}` : pd ? `V pláne: ${fmtDate(pd)}` : 'Zatiaľ neponúknuté'}</div></div></div>
        <div class="row wrap" style="gap:8px;margin-top:12px"><button class="btn small" data-act="log">Zapísať do denníka</button>${!exp.length && inQueue ? '<button class="btn small light" data-act="postpone">Odložiť v pláne</button>' : ''}${!inQueue && !exp.length ? '<button class="btn small light" data-act="to-plan">Pridať do plánu</button>' : ''}</div></div>
      <div class="card"><h3>Vhodnosť podľa vývojovej fázy</h3>
        <p class="small">Odporúčané od: <b>${f.minM <= 6 ? 'začiatku príkrmov (~6 mesiacov)' : `~${f.minM}. mesiaca`}</b></p>
        ${STAGES.map((s) => `<div class="stage-row"><div class="sn">${s.icon} ${esc(s.name)}</div><div class="small">${f.minM > 6 && s.id === 1 ? 'Zatiaľ nie – vhodné až neskôr.' : esc(consistencyText(s.id, method))}</div></div>`).join('')}</div>
      <div class="card"><div class="row"><h3>Nutričné hodnoty / 100 g</h3></div>
        ${states.length > 1 ? `<div class="seg" style="margin:10px 0">${states.map((s) => `<button class="${s === state ? 'on' : ''}" data-act="state" data-s="${s}">${esc(stateLabel(f, s))}</button>`).join('')}</div>` : `<p class="small muted">Údaje pre: ${esc(stateLabel(f, state))}</p>`}
        ${nutTable(n)}
        <p class="small muted" style="margin-top:8px">${f.custom ? 'Údaje zadal rodič.' : `Zdroj: USDA SR28, NDB ${esc(n && n.ndb)} („${esc(n && n.desc)}“). Jód a omega-3 v databáze nie sú.`}</p>
        <div class="row wrap">${srcLinks(['USDA_SR28'])}</div></div>
      <div class="card"><h3>Alergénny potenciál</h3>${f.allergen ? `<p><span class="badge b-pink">Hlavný alergén: ${esc(allergenName(f.allergen))}</span></p><button class="btn small light" data-act="go" data-href="allergen/${f.allergen}">Postup zavádzania alergénu</button>` : '<p class="small">Nepatrí medzi hlavné alergény (alergia je však možná na akúkoľvek potravinu).</p>'}</div>
      <div class="card"><h3>Príprava a podávanie</h3>
        <p><b>Spôsob prípravy:</b> ${esc(f.prep || '—')}</p>
        <p><b>Vhodná konzistencia / bezpečné podávanie:</b> ${esc(f.serve || '—')}</p>
        ${f.note ? `<p class="small">${esc(f.note)}</p>` : ''}</div>
      <div class="card ${f.choke >= 2 ? 'danger' : f.choke === 1 ? 'warn' : ''}"><h3>Riziko dusenia</h3><p>${chokeBadge(f)}</p>${f.chokeNote ? `<p>${esc(f.chokeNote)}</p>` : ''}<p class="small">Vždy: vzpriamené sedenie, dohľad dospelého, mäkkosť overená prstami.</p><button class="btn small light" data-act="go" data-href="safety">Bezpečnosť pri jedení</button></div>
      <div class="card"><h3>Odborné zdroje</h3><div class="row wrap">${srcLinks(f.src.length ? f.src : [])}</div>${f.custom && f.srcText ? `<p class="small">${esc(f.srcText)}</p>` : ''}</div>
      ${f.custom ? `<div class="grid2"><button class="btn light" data-act="edit-custom">Upraviť</button><button class="btn danger" data-act="del-custom">Vymazať</button></div>` : ''}`,
    actions: {
      state: (el) => { location.hash = `#/food/${f.id}?s=${el.dataset.s}`; },
      fav: async () => { const s = new Set(S.favorites || []); s.has(f.id) ? s.delete(f.id) : s.add(f.id); await saveKV('favorites', [...s]); toast(s.has(f.id) ? 'Pridané do obľúbených' : 'Odobrané z obľúbených'); refresh(); },
      log: () => openEntryForm({ foodId: f.id, state }),
      postpone: () => postponeSheet(f.id),
      'to-plan': async () => {
        if (f.custom) await saveRec('customFoods', { ...S.customFoods.find((x) => x.id === f.id), inPlan: true });
        else { const q = (S.plan.queue && S.plan.queue.length ? S.plan.queue : DEFAULT_QUEUE).slice(); q.push(f.id); await saveKV('plan', { ...S.plan, queue: q }); }
        toast('Pridané do plánu – kalendár sa prepočítal'); refresh();
      },
      'edit-custom': () => customFoodForm(S.customFoods.find((x) => x.id === f.id)),
      'del-custom': async () => {
        if (S.diary.some((e) => e.foodId === f.id)) { toast('Potravina je použitá v denníku – nedá sa vymazať'); return; }
        if (!(await confirmSheet('Vymazať potravinu?', `„${esc(f.name)}“ sa odstráni z databázy.`, 'Vymazať', true))) return;
        await delRec('customFoods', f.id); toast('Vymazané'); go('foods');
      },
    },
  };
}

// ------------------------------------------------------------ vlastná potravina
export function customFoodForm(existing = null) {
  const e = existing || { per100: {} };
  const fields = ['kcal', 'protein', 'fat', 'carbs', 'fiber', 'fe', 'zn', 'ca', 'vitC', 'vitD', 'vitA', 'b12', 'folate'];
  openSheet({
    title: existing ? 'Upraviť vlastnú potravinu' : 'Vlastná potravina',
    body: `<label class="f"><span>Názov *</span><input class="in" name="name" value="${esc(e.name || '')}"></label>
      <label class="f"><span>Kategória</span><select class="in" name="cat">${Object.entries(CATEGORIES).filter(([k]) => k !== 'recept').map(([k, v]) => `<option value="${k}" ${e.cat === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></label>
      <label class="f"><span>Údaje platia pre</span><select class="in" name="state"><option value="cooked" ${e.state === 'cooked' ? 'selected' : ''}>tepelne upravenú potravinu</option><option value="raw" ${e.state !== 'cooked' ? 'selected' : ''}>surovú / ako sa predáva</option></select></label>
      <div class="card tint-sky small">Hodnoty na 100 g opíšte z obalu alebo z databázy (napr. FoodData Central). Nevyplnené živiny sa nebudú započítavať.</div>
      <div class="grid2">${fields.map((k) => `<label class="f"><span>${NUTRIENT_META[k].label} (${NUTRIENT_META[k].unit})${k === 'kcal' ? ' *' : ''}</span><input class="in" inputmode="decimal" name="n_${k}" value="${esc(e.per100[k] ?? '')}"></label>`).join('')}</div>
      <label class="f"><span>Alergén</span><select class="in" name="allergen"><option value="">žiadny</option>${ALLERGENS.map((a) => `<option value="${a.id}" ${e.allergen === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}</select></label>
      <label class="f"><span>Riziko dusenia</span><select class="in" name="choke"><option value="0">nízke (mäkké)</option><option value="1" ${e.choke === 1 ? 'selected' : ''}>stredné</option><option value="2" ${e.choke === 2 ? 'selected' : ''}>vysoké (okrúhle, tvrdé)</option></select></label>
      <label class="f"><span>Od veku (mesiace)</span><input class="in" inputmode="numeric" name="minM" value="${esc(e.minM ?? 6)}"></label>
      <label class="f"><span>Príprava</span><input class="in" name="prep" value="${esc(e.prep || '')}"></label>
      <label class="f"><span>Bezpečné podávanie</span><input class="in" name="serve" value="${esc(e.serve || '')}"></label>
      <label class="f"><span>Zdroj údajov</span><input class="in" name="srcText" value="${esc(e.srcText || '')}" placeholder="napr. obal výrobku"></label>
      <div class="check"><input type="checkbox" name="inPlan" id="cb-ip" ${e.inPlan ? 'checked' : ''}><label for="cb-ip"><b>Zaradiť do plánu príkrmov</b><div class="small muted">kalendár sa automaticky prepočíta</div></label></div>`,
    foot: '<button class="btn block" data-save>Uložiť</button>',
    onMount: (api) => api.el.querySelector('[data-save]').addEventListener('click', async () => {
      const v = (n) => api.el.querySelector(`[name=${n}]`).value;
      if (!v('name').trim()) { toast('Zadajte názov'); return; }
      const kcal = parseNum(v('n_kcal'));
      if (kcal == null || kcal < 0 || kcal > 900) { toast('Zadajte energiu (0–900 kcal/100 g)'); return; }
      const per = {}; fields.forEach((k) => { per[k] = parseNum(v('n_' + k)); });
      const rec = { ...(existing || {}), id: existing ? existing.id : undefined, name: v('name').trim(), cat: v('cat'), state: v('state'), per100: per, allergen: v('allergen') || null,
        choke: Number(v('choke')), minM: parseNum(v('minM')) || 6, prep: v('prep'), serve: v('serve'), srcText: v('srcText'), inPlan: api.el.querySelector('[name=inPlan]').checked, src: [] };
      if (!rec.id) delete rec.id;
      const saved = await saveRec('customFoods', rec);
      if (!existing) saved.id = saved.id || '';
      api.close(); toast('Potravina uložená'); refresh();
    }),
  });
}

// ------------------------------------------------------------ recepty
export function renderRecipes() {
  return {
    title: 'Recepty', back: true,
    html: `<div class="card tint-sky small">Zadajte všetky ingrediencie a ich množstvo a <b>výslednú hmotnosť</b> hotového jedla (po uvarení). Aplikácia prepočíta živiny na 100 g hotového jedla a pri zázname z neho vypočíta, čo dieťa skutočne zjedlo.</div>
      <button class="btn block" data-act="new" style="margin-bottom:12px">${icon('plus')} Nový recept</button>
      ${S.recipes.length ? `<div class="list">${S.recipes.map((r) => { const p = recipePer100(r); return `<button class="li" data-act="edit" data-id="${r.id}"><span class="ic">🍲</span><span class="txt"><span class="t">${esc(r.name)}</span><span class="s">${r.items.length} ingrediencií · ${num(p.per100.kcal, 0)} kcal / 100 g · Fe ${num(p.per100.fe, 2)} mg</span></span>${icon('chev')}</button>`; }).join('')}</div>` : '<div class="card empty">Zatiaľ žiadne recepty.</div>'}`,
    actions: {
      new: () => recipeForm(),
      edit: (el) => recipeForm(S.recipes.find((r) => r.id === el.dataset.id)),
    },
  };
}

export function recipeForm(existing = null) {
  const r = existing ? JSON.parse(JSON.stringify(existing)) : { name: '', items: [], finalWeight: null, note: '' };
  const drawSum = (api) => {
    const calc = recipePer100(r);
    api.el.querySelector('[data-sum]').innerHTML = `<div class="kv"><span>Hmotnosť surovín</span><b>${num(calc.rawWeight, 0)} g</b></div>
      <div class="kv"><span>Výsledná hmotnosť</span><b>${num(calc.finalWeight, 0)} g</b></div>
      <div class="kv"><span>Energia celého receptu</span><b>${num(calc.totals.kcal, 0)} kcal</b></div>
      <div class="kv"><span>Na 100 g hotového jedla</span><b>${num(calc.per100.kcal, 0)} kcal · B ${num(calc.per100.protein)} g · S ${num(calc.per100.carbs)} g · T ${num(calc.per100.fat)} g · Fe ${num(calc.per100.fe, 2)} mg</b></div>`;
  };
  const draw = (api) => {
    api.el.querySelector('[data-items]').innerHTML = r.items.map((it, i) => {
      const f = getFood(it.foodId);
      const states = f && f.nut ? Object.keys(f.nut) : [];
      return `<div class="ing" style="padding:8px 0"><span class="em">${foodEmoji(f)}</span><div class="nm"><b>${esc(f ? f.name : it.foodId)}</b>${states.length > 1 ? '' : `<div class="r">${esc(stateLabel(f, it.state))}</div>`}</div>
        <input class="in" style="width:76px" inputmode="decimal" data-g="${i}" value="${esc(it.grams)}" aria-label="gramy"><span class="small">g</span>
        <button class="icon-btn" data-rm="${i}" aria-label="Odstrániť">${icon('trash', 16)}</button>
        ${states.length > 1 ? `<div class="st"><select class="in" style="min-height:38px;padding:6px 30px 6px 10px;font-size:14px" data-st="${i}" aria-label="Stav potraviny">${states.map((s) => `<option value="${s}" ${s === it.state ? 'selected' : ''}>${esc(stateLabel(f, s))}</option>`).join('')}</select></div>` : ''}</div>`;
    }).join('') || '<p class="small muted">Pridajte ingrediencie.</p>';
    drawSum(api);
  };
  openSheet({
    title: existing ? 'Upraviť recept' : 'Nový recept',
    body: `<label class="f"><span>Názov *</span><input class="in" name="name" value="${esc(r.name)}"></label>
      <div class="card" style="padding:10px 14px"><div data-items></div><button class="btn small secondary block" style="margin-top:8px" data-add>${icon('plus', 18)} Pridať ingredienciu</button></div>
      <label class="f"><span>Výsledná hmotnosť hotového jedla (g) – po uvarení</span><input class="in" inputmode="decimal" name="finalWeight" value="${esc(r.finalWeight ?? '')}" placeholder="ak prázdne, použije sa súčet surovín"></label>
      <div class="card tint-mint" data-sum></div>
      <label class="f"><span>Poznámka / postup</span><textarea class="in" name="note">${esc(r.note || '')}</textarea></label>`,
    foot: `${existing ? `<button class="btn light" data-del aria-label="Vymazať">${icon('trash', 20)}</button>` : ''}<button class="btn block" data-save>Uložiť recept</button>`,
    onMount: (api) => {
      draw(api);
      api.el.addEventListener('input', (e) => {
        if (e.target.dataset.g != null) { r.items[Number(e.target.dataset.g)].grams = parseNum(e.target.value) || 0; drawSum(api); }
        if (e.target.name === 'finalWeight') { r.finalWeight = parseNum(e.target.value); drawSum(api); }
      });
      api.el.addEventListener('change', (e) => { if (e.target.dataset.st != null) { r.items[Number(e.target.dataset.st)].state = e.target.value; draw(api); } });
      api.el.addEventListener('click', async (e) => {
        const rm = e.target.closest('[data-rm]');
        if (rm) { r.items.splice(Number(rm.dataset.rm), 1); draw(api); return; }
        if (e.target.closest('[data-add]')) {
          const p = await pickFood({ title: 'Ingrediencia', includeWater: true });
          if (p) { const f = getFood(p.id); r.items.push({ foodId: f.id, state: f.default, grams: 50 }); draw(api); }
          return;
        }
        if (e.target.closest('[data-save]')) {
          r.name = api.el.querySelector('[name=name]').value.trim();
          if (!r.name) { toast('Zadajte názov receptu'); return; }
          if (!r.items.length) { toast('Pridajte aspoň jednu ingredienciu'); return; }
          await saveRec('recipes', r);
          api.close(); toast('Recept uložený'); refresh();
          return;
        }
        if (e.target.closest('[data-del]')) {
          if (!(await confirmSheet('Vymazať recept?', 'Záznamy v denníku zostanú (majú uložené vlastné hodnoty).', 'Vymazať', true))) return;
          await delRec('recipes', existing.id); api.close(); toast('Recept vymazaný'); refresh();
        }
      });
    },
  });
}
void NUTRIENT_KEYS; void saveBatch;
