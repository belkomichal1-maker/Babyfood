// Denný denník: rýchly záznam jedla + výpočet živín + väzba na register alergénov.
import { S, saveBatch, delRec, byDate } from '../store.js';
import { getFood, per100, stateLabel, entryNutrients, dayTotals, recipePer100, NUTRIENT_META } from '../nutrition.js';
import { findRecipe } from '../recipes.js';
import { openSheet, toast, confirmSheet, icon, srcLinks } from '../ui.js';
import { today, addDays, fmtDate, nowTime, num, parseNum, esc } from '../util.js';
import { pickFood, foodEmoji, allergenName, emergencyCard } from './common.js';
import { refresh } from '../nav.js';
import { RESPONSIVE, REACTION_SIGNS, ANAPHYLAXIS_STEPS } from '../data/content.js';
import { MEAL_LABELS } from '../plan.js';

export const CONSISTENCY = ['Hladké pyré', 'Hustejšie pyré', 'Roztlačené vidličkou', 'Mäkké kúsky (BLW)', 'Nasekané / prstová strava', 'Rodinná strava'];
export const MOODS = [['spokojne', '😊 Spokojné'], ['neutralne', '😐 Neutrálne'], ['mrzute', '😣 Mrzuté'], ['unavene', '😴 Unavené'], ['chore', '🤒 Choré']];
export const RESPONSES = [['chutilo', '😋 Chutilo'], ['ochutnalo', '👅 Ochutnalo'], ['hralo', '🖐️ Hralo sa'], ['odmietlo', '🙅 Odmietlo']];
export const SYMPTOMS = ['Žihľavka / pupence', 'Začervenanie okolo úst', 'Opuch pier / očí / tváre', 'Vracanie', 'Vyrážka', 'Svrbenie', 'Kašeľ', 'Výtok z nosa', 'Hnačka', 'Ťažkosti s dýchaním', 'Opuch jazyka', 'Bledosť, ochabnutosť'];
const SEVERE = new Set(['Ťažkosti s dýchaním', 'Opuch jazyka', 'Bledosť, ochabnutosť']);

function chipGroup(name, opts, val, multi = false) {
  const vals = multi ? new Set(val || []) : new Set([val]);
  return `<div class="toggles" data-group="${name}" data-multi="${multi ? 1 : 0}">${opts.map(([v, l]) => `<button type="button" class="chip ${vals.has(v) ? 'on' : ''}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`;
}
function readGroup(root, name) {
  const g = root.querySelector(`[data-group="${name}"]`);
  const on = [...g.querySelectorAll('.chip.on')].map((b) => b.dataset.v);
  return g.dataset.multi === '1' ? on : (on[0] || null);
}
function bindGroups(root, onChange) {
  root.querySelectorAll('[data-group]').forEach((g) => g.addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    if (g.dataset.multi === '1') b.classList.toggle('on');
    else { const was = b.classList.contains('on'); g.querySelectorAll('.chip').forEach((c) => c.classList.remove('on')); if (!was) b.classList.add('on'); }
    onChange && onChange();
  }));
}

export function showAnaphylaxis() {
  openSheet({
    title: '🚨 Možná anafylaxia',
    body: `${emergencyCard()}<div class="card"><h3>Čo robiť</h3>${ANAPHYLAXIS_STEPS.map((s, i) => `<div class="step"><span class="n">${i + 1}</span><div>${esc(s)}</div></div>`).join('')}
      <div class="row wrap" style="margin-top:8px">${srcLinks(['EAACI2022_ANA'])}</div></div>`,
  });
}

// Formulár záznamu. preset: {date, foodId, recipeId, meal, offeredG, state}
export async function openEntryForm(preset = {}, existing = null) {
  const e = existing || {};
  let kind = e.kind || (preset.recipeId ? 'recipe' : 'food');
  let foodId = e.foodId || preset.foodId || null;
  let recipeId = e.recipeId || preset.recipeId || null;
  if (!existing && !foodId && !recipeId) {
    const p = await pickFood({ title: 'Čo dieťa jedlo?', includeRecipes: true });
    if (!p) return;
    if (p.type === 'recipe') { kind = 'recipe'; recipeId = p.id; } else { kind = 'food'; foodId = p.id; }
  }
  const food = kind === 'food' ? getFood(foodId) : null;
  const recipe = kind === 'recipe' ? findRecipe(recipeId) : null;
  if (!food && !recipe) { toast('Potravina sa nenašla'); return; }
  const states = food && food.nut ? Object.keys(food.nut) : [];
  let state = e.state || preset.state || (food ? food.default : null);
  const allergen = food ? food.allergen : null;
  const recipeAllergens = recipe ? [...new Set(recipe.items.map((i) => getFood(i.foodId)).filter((f) => f && f.allergen).map((f) => f.allergen))] : [];
  const allergens = allergen ? [allergen] : recipeAllergens;
  const name = food ? food.name : recipe.name;
  const linkedLog = existing ? S.allergenLog.find((l) => l.diaryId === existing.id) : null;

  const body = `
    <div class="row" style="margin-bottom:12px"><span class="li" style="padding:0;border:0;min-height:0"><span class="ic">${food ? foodEmoji(food) : '🍲'}</span></span><div><h3>${esc(name)}</h3><div class="small muted">${food ? (food.custom ? 'Vlastná potravina' : 'Databáza potravín') : 'Recept'}</div></div></div>
    <div class="grid2"><label class="f"><span>Dátum</span><input class="in" type="date" name="date" value="${esc(e.date || preset.date || today())}"></label>
    <label class="f"><span>Čas podania</span><input class="in" type="time" name="time" value="${esc(e.time || nowTime())}"></label></div>
    <label class="f"><span>Jedlo</span><select class="in" name="meal">${Object.entries(MEAL_LABELS).map(([k, l]) => `<option value="${k}" ${(e.meal || preset.meal) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    ${states.length > 1 ? `<label class="f"><span>Úprava (živiny sa líšia)</span><div class="seg" data-seg="state">${states.map((s) => `<button type="button" class="${s === state ? 'on' : ''}" data-v="${s}">${esc(stateLabel(food, s))}</button>`).join('')}</div></label>` : ''}
    <div class="grid2"><label class="f"><span>Ponúknuté (g)</span><input class="in" inputmode="decimal" name="offeredG" value="${esc(e.offeredG ?? preset.offeredG ?? '')}" placeholder="napr. 30"></label>
    <label class="f"><span>Zjedené (g)</span><input class="in" inputmode="decimal" name="eatenG" value="${esc(e.eatenG ?? '')}" placeholder="napr. 20"></label></div>
    <div class="row wrap" style="margin:-4px 0 12px"><button type="button" class="chip" data-eat="1">Zjedlo všetko</button><button type="button" class="chip" data-eat="0.5">Polovicu</button><button type="button" class="chip" data-eat="0.25">Trochu</button><button type="button" class="chip" data-eat="0">Nič</button></div>
    <div class="card tint-mint" data-calc></div>
    <label class="f"><span>Spôsob prípravy</span><input class="in" name="prep" value="${esc(e.prep ?? (food ? (food.prep || '') : 'podľa receptu'))}"></label>
    <label class="f"><span>Konzistencia</span><select class="in" name="consistency"><option value="">—</option>${CONSISTENCY.map((c) => `<option ${e.consistency === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
    <label class="f"><span>Nálada dieťaťa</span></label>${chipGroup('mood', MOODS, e.mood)}
    <label class="f" style="margin-top:12px"><span>Reakcia na jedlo</span></label>${chipGroup('response', RESPONSES, e.response)}
    <div class="card tint-butter hidden" data-refused style="margin-top:12px"><b>Odmietnutie je normálne 💛</b><p class="small">${esc(RESPONSIVE.refusal)}</p><div class="row wrap">${srcLinks(RESPONSIVE.src)}</div></div>
    <div class="check" style="margin-top:6px"><input type="checkbox" name="digestive" ${e.digestive ? 'checked' : ''} id="cb-dig"><label for="cb-dig"><b>Tráviace ťažkosti</b><div class="small muted">grganie, nafukovanie, vracanie, bolesti bruška…</div></label></div>
    <input class="in" name="digestiveNote" placeholder="Popis tráviacich ťažkostí" value="${esc(e.digestiveNote || '')}">
    <div class="check"><input type="checkbox" name="skin" ${e.skin ? 'checked' : ''} id="cb-skin"><label for="cb-skin"><b>Kožné reakcie</b><div class="small muted">vyrážka, začervenanie, žihľavka, opuch</div></label></div>
    <input class="in" name="skinNote" placeholder="Popis kožnej reakcie" value="${esc(e.skinNote || '')}">
    <label class="f" style="margin-top:12px"><span>Stolica (voliteľné, podrobne v module Trávenie)</span><input class="in" name="stool" value="${esc(e.stool || '')}" placeholder="napr. mäkká, oranžová"></label>
    ${allergens.length ? `<div class="card tint-pink" style="margin-top:6px"><h3>Sledovanie alergénu: ${esc(allergens.map(allergenName).join(', '))}</h3>
      <p class="small">Záznam sa uloží aj do registra alergénov.</p>
      <label class="f"><span>Príznaky (ak žiadne, nechajte prázdne)</span></label>${chipGroup('symptoms', SYMPTOMS.map((s) => [s, s]), linkedLog ? linkedLog.symptoms : [], true)}
      <div class="grid2" style="margin-top:10px"><label class="f"><span>Nástup príznakov (min)</span><input class="in" inputmode="numeric" name="onset" value="${esc(linkedLog ? linkedLog.onset ?? '' : '')}"></label>
      <label class="f"><span>Závažnosť</span><select class="in" name="severity"><option value="none">Bez reakcie</option><option value="mild" ${linkedLog && linkedLog.severity === 'mild' ? 'selected' : ''}>Mierna</option><option value="severe" ${linkedLog && linkedLog.severity === 'severe' ? 'selected' : ''}>Závažná</option></select></label></div>
      <label class="f"><span>Priebeh reakcie</span><input class="in" name="course" value="${esc(linkedLog ? linkedLog.course || '' : '')}" placeholder="napr. ustúpilo do 1 h"></label>
      <div class="card danger hidden" data-severe><b>Závažné príznaky!</b><p>Volajte 112 / 155.</p><button type="button" class="btn danger block" data-ana>Zobraziť postup pri anafylaxii</button></div>
      <p class="small">Mierne príznaky: ${esc(REACTION_SIGNS.mild.slice(0, 3).join(', '))}… Pri podozrení na reakciu potravinu znova nepodávajte bez konzultácie s lekárom.</p></div>` : ''}
    <label class="f" style="margin-top:12px"><span>Poznámka rodiča</span><textarea class="in" name="note">${esc(e.note || '')}</textarea></label>`;

  openSheet({
    title: existing ? 'Upraviť záznam' : 'Nový záznam',
    body,
    foot: `${existing ? `<button class="btn light" data-del aria-label="Vymazať">${icon('trash', 20)}</button>` : ''}<button class="btn block" data-save>Uložiť záznam</button>`,
    onMount: (api) => {
      const root = api.el;
      const calc = root.querySelector('[data-calc]');
      const getP100 = () => (food ? per100(food, state) : recipePer100(recipe).per100);
      const upd = () => {
        const eaten = parseNum(root.querySelector('[name=eatenG]').value) || 0;
        const p = getP100();
        if (!p) { calc.innerHTML = '<span class="small">Bez nutričných údajov.</span>'; return; }
        const n = entryNutrients({ per100: p, eatenG: eaten });
        calc.innerHTML = `<div class="row"><b style="font-size:24px">${num(n.kcal, 0)} kcal</b><span class="spacer"></span><span class="small muted">${num(p.kcal, 0)} kcal / 100 g</span></div>
          <div class="small" style="margin-top:4px">Bielkoviny ${num(n.protein)} g · Sacharidy ${num(n.carbs)} g · Tuky ${num(n.fat)} g · Vláknina ${num(n.fiber)} g · <b>Železo ${num(n.fe, 2)} mg</b></div>
          <div class="small muted">Výpočet: ${num(eaten, 0)} g × ${num(p.kcal, 0)} kcal / 100</div>`;
        const refused = readGroup(root, 'response') === 'odmietlo';
        root.querySelector('[data-refused]').classList.toggle('hidden', !refused);
        if (allergens.length) {
          const sym = readGroup(root, 'symptoms');
          const sev = sym.some((s) => SEVERE.has(s)) || root.querySelector('[name=severity]').value === 'severe';
          root.querySelector('[data-severe]').classList.toggle('hidden', !sev);
          if (sym.length && root.querySelector('[name=severity]').value === 'none') root.querySelector('[name=severity]').value = sev ? 'severe' : 'mild';
        }
      };
      bindGroups(root, upd);
      root.querySelectorAll('[data-seg="state"] button').forEach((b) => b.addEventListener('click', () => { state = b.dataset.v; root.querySelectorAll('[data-seg="state"] button').forEach((x) => x.classList.toggle('on', x === b)); upd(); }));
      root.querySelectorAll('[data-eat]').forEach((b) => b.addEventListener('click', () => {
        const off = parseNum(root.querySelector('[name=offeredG]').value);
        if (off == null) { toast('Najprv zadajte ponúknuté množstvo'); return; }
        root.querySelector('[name=eatenG]').value = Math.round(off * Number(b.dataset.eat));
        if (b.dataset.eat === '0') { root.querySelectorAll('[data-group=response] .chip').forEach((c) => c.classList.toggle('on', c.dataset.v === 'odmietlo')); }
        upd();
      }));
      root.querySelectorAll('input,select').forEach((i) => i.addEventListener('input', upd));
      const ana = root.querySelector('[data-ana]'); if (ana) ana.addEventListener('click', showAnaphylaxis);
      upd();
      root.querySelector('[data-save]').addEventListener('click', async () => {
        const v = (n) => root.querySelector(`[name=${n}]`).value;
        const offered = parseNum(v('offeredG')), eaten = parseNum(v('eatenG'));
        if (eaten == null) { toast('Zadajte zjedené množstvo (aj 0 g)'); return; }
        if (offered != null && eaten > offered) { toast('Zjedené množstvo je väčšie ako ponúknuté'); return; }
        const response = readGroup(root, 'response');
        const rec = {
          ...(existing || {}), date: v('date'), time: v('time'), meal: v('meal'), kind,
          foodId: kind === 'food' ? foodId : null, recipeId: kind === 'recipe' ? recipeId : null, name,
          state: kind === 'food' ? state : null, per100: getP100(),
          recipeItems: recipe ? recipe.items.map((i) => ({ foodId: i.foodId, grams: i.grams })) : null,
          offeredG: offered, eatenG: eaten, prep: v('prep'), consistency: v('consistency'),
          mood: readGroup(root, 'mood'), response, refused: response === 'odmietlo' || (eaten === 0),
          digestive: root.querySelector('[name=digestive]').checked, digestiveNote: v('digestiveNote'),
          skin: root.querySelector('[name=skin]').checked, skinNote: v('skinNote'), stool: v('stool'), note: v('note'),
        };
        const ops = [{ store: 'diary', op: 'put', rec }];
        let severe = false;
        if (allergens.length) {
          const symptoms = readGroup(root, 'symptoms');
          const severity = v('severity');
          severe = severity === 'severe';
          rec.reactionFlag = severity !== 'none';
          // id záznamu denníka musí existovať pred väzbou
          const [saved] = await saveBatch(ops);
          const logOps = allergens.map((a) => ({ store: 'allergenLog', op: 'put', rec: {
            ...(linkedLog && linkedLog.allergenId === a ? linkedLog : {}), allergenId: a, foodId: foodId || null, diaryId: saved.id,
            date: rec.date, time: rec.time, amount: eaten, prep: rec.prep, symptoms, onset: parseNum(v('onset')), course: v('course'), severity, note: rec.note,
          } }));
          await saveBatch(logOps);
        } else {
          await saveBatch(ops);
        }
        api.close();
        toast(existing ? 'Záznam upravený' : 'Záznam uložený');
        refresh();
        if (severe) showAnaphylaxis();
      });
      const del = root.querySelector('[data-del]');
      if (del) del.addEventListener('click', async () => {
        if (!(await confirmSheet('Vymazať záznam?', 'Záznam sa natrvalo odstráni (v zálohách zostane predchádzajúca verzia).', 'Vymazať', true))) return;
        const ops = [{ store: 'diary', op: 'delete', id: existing.id }];
        S.allergenLog.filter((l) => l.diaryId === existing.id).forEach((l) => ops.push({ store: 'allergenLog', op: 'delete', id: l.id }));
        await saveBatch(ops);
        api.close();
        toast('Záznam vymazaný');
        refresh();
      });
    },
  });
}

export function entryRow(e) {
  const f = e.foodId ? getFood(e.foodId) : null;
  const n = entryNutrients(e);
  const flags = [e.refused ? '<span class="badge b-pink">odmietlo</span>' : '', e.skin ? '<span class="badge b-red">koža</span>' : '', e.digestive ? '<span class="badge b-orange">trávenie</span>' : '', e.reactionFlag ? '<span class="badge b-red">reakcia</span>' : ''].join(' ');
  return `<button class="li" data-act="edit-entry" data-id="${e.id}"><span class="ic">${f ? foodEmoji(f) : '🍲'}</span><span class="txt"><span class="t">${esc(e.name)}</span><span class="s">${esc(e.time || '')} · ${esc(MEAL_LABELS[e.meal] || '')} · ${num(e.eatenG, 0)} z ${num(e.offeredG, 0)} g</span><span>${flags}</span></span><b>${num(n.kcal, 0)}<span class="small muted"> kcal</span></b></button>`;
}

export function render(params) {
  const date = params.d || today();
  const entries = byDate('diary', date);
  const tot = dayTotals(entries);
  const dig = byDate('digestion', date);
  return {
    title: 'Denník', sub: fmtDate(date, { dow: true }),
    html: `
      <div class="day-nav"><button class="icon-btn" data-act="day" data-d="${addDays(date, -1)}" aria-label="Predchádzajúci deň">${icon('left')}</button>
        <div class="d"><b>${date === today() ? 'Dnes' : fmtDate(date, { year: false })}</b><span class="small muted">${entries.length} záznamov</span></div>
        <button class="icon-btn" data-act="day" data-d="${addDays(date, 1)}" aria-label="Nasledujúci deň">${icon('right')}</button></div>
      <button class="btn block" data-act="add" style="margin-bottom:14px">${icon('plus')} Pridať jedlo</button>
      ${entries.length ? `<div class="list">${entries.map(entryRow).join('')}</div>
      <div class="card"><h3>Súhrn dňa (iba príkrmy)</h3>
        ${['kcal', 'protein', 'carbs', 'fat', 'fiber', 'fe'].map((k) => `<div class="kv"><span>${NUTRIENT_META[k].label}</span><b>${num(tot[k], NUTRIENT_META[k].dec)} ${NUTRIENT_META[k].unit}</b></div>`).join('')}
        <p class="small muted">Materské mlieko sa nezapočítava – jeho množstvo nie je možné presne určiť.</p></div>`
      : `<div class="card empty"><div style="font-size:44px">📔</div><p>Na tento deň zatiaľ nie je záznam.</p></div>`}
      <div class="card"><div class="row"><h3>Stolica a trávenie</h3><span class="spacer"></span><button class="btn small secondary" data-act="go" data-href="digestion?d=${date}">Otvoriť</button></div>
      <p class="small muted">${dig.length ? `${dig.length} záznam(y) stolice v tento deň.` : 'Žiadny záznam stolice.'}</p></div>`,
    actions: {
      day: (el) => { location.hash = '#/diary?d=' + el.dataset.d; },
      add: () => openEntryForm({ date }),
      'edit-entry': (el) => { const e = S.diary.find((x) => x.id === el.dataset.id); if (e) openEntryForm({}, e); },
    },
  };
}

export async function deleteEntry(id) { await delRec('diary', id); }
