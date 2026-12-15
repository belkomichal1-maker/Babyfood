// Recepty: zbierka z aplikácie + vlastné recepty, detail receptu.
import { S, ctx, schedule } from '../store.js';
import { RECIPES, RECIPE_SAFETY } from '../data/recipes.js';
import { STAGES, METHODS } from '../data/content.js';
import { findRecipe, isBuiltin, keyItems, recipeAllergens, recipeChokeNotes, recipeIronRich, recipeFit, recipeCalc } from '../recipes.js';
import { getFood, stateLabel, NUTRIENT_META } from '../nutrition.js';
import { introducedBy, stageFor, portionG, consistencyText } from '../plan.js';
import { icon, srcLinks, rec } from '../ui.js';
import { esc, norm, num, today, diffDays, ageMonthsDecimal } from '../util.js';
import { foodEmoji, allergenName } from './common.js';
import { openEntryForm } from './diary.js';
import { recipeForm } from './foods.js';
import { refresh, go } from '../nav.js';

const METHOD_LABEL = { spoon: '🥄 lyžička', blw: '✋ kúsky (BLW)', both: '🥄✋ lyžička aj BLW' };
const STAGE_DEFAULT_G = { 1: 60, 2: 100, 3: 140, 4: 170 };
let st = { tab: 'app', stage: 'all', onlyFit: null, q: '' };

// Stav dieťaťa dnes: povolené potraviny, etapa, porcia
function todayInfo() {
  const p = S.profile, t = today();
  const started = !!(p.startDate && t >= p.startDate);
  if (!started) return { started: false, allowed: null, newToday: [], stageId: 4, method: p.method || 'combo', portion: null };
  const sched = schedule();
  const weeks = Math.floor(diffDays(p.startDate, t) / 7);
  const ageM = ageMonthsDecimal(p.birthDate, t);
  const stage = stageFor(weeks, ageM);
  const entry = sched.get(t);
  return {
    started: true, allowed: introducedBy(sched, t), newToday: [], stageId: stage.id, stage, method: p.method || 'combo',
    portion: portionG(weeks, ageM, 'obed'), todayNew: entry ? entry.newFoods : [],
  };
}

const foodNames = (ids) => ids.map((id) => (getFood(id) || { name: id }).name).join(', ');

function recipeRow(r, info) {
  const calc = recipeCalc(r);
  const fit = info.started ? recipeFit(r, { allowed: info.allowed, stageId: 4, method: 'combo' }) : null;
  const al = recipeAllergens(r);
  return `<button class="li" data-act="open" data-id="${esc(r.id)}"><span class="ic">${r.emoji || '🍲'}</span><span class="txt">
    <span class="t">${esc(r.name)}</span>
    <span class="s">Etapa ${r.stage} · ${METHOD_LABEL[r.method] || ''} · ${r.time} min · ${num(calc.per100.kcal, 0)} kcal/100 g</span>
    <span class="s">${recipeIronRich(r) ? '<span class="badge b-orange">železo</span> ' : ''}${al.map((a) => `<span class="badge b-pink">${esc(allergenName(a))}</span>`).join(' ')}${fit && fit.missing.length ? ` <span class="badge b-yellow">ešte nepozná: ${esc(foodNames(fit.missing))}</span>` : ''}</span>
  </span><span class="chev">${icon('chev', 18)}</span></button>`;
}

export function renderList() {
  const info = todayInfo();
  if (st.onlyFit == null) st.onlyFit = info.started;
  let list = RECIPES.slice();
  if (st.stage !== 'all') list = list.filter((r) => String(r.stage) === st.stage);
  if (st.q) list = list.filter((r) => norm(r.name + ' ' + keyItems(r).map((i) => (getFood(i.foodId) || {}).name).join(' ')).includes(norm(st.q)));
  if (st.onlyFit && info.started) list = list.filter((r) => recipeFit(r, { allowed: info.allowed, stageId: 4, method: 'combo' }).missing.length === 0);
  const mine = S.recipes || [];
  const appTab = `
    <div class="search" style="margin-bottom:10px"><span>${icon('search', 18)}</span><input class="in" type="search" placeholder="Hľadať recept alebo surovinu…" value="${esc(st.q)}" data-q></div>
    <div class="chips">${[['all', 'Všetky etapy'], ...STAGES.map((s) => [String(s.id), `${s.icon} ${s.name}`])].map(([k, l]) => `<button class="chip ${st.stage === k ? 'on' : ''}" data-act="stage" data-v="${k}">${esc(l)}</button>`).join('')}</div>
    ${info.started ? `<div class="chips"><button class="chip ${st.onlyFit ? 'on' : ''}" data-act="fit">✅ Len zo surovín, ktoré dieťa už pozná</button></div>` : ''}
    ${list.length ? `<div class="list">${list.map((r) => recipeRow(r, info)).join('')}</div>` : `<div class="card empty small">${st.onlyFit ? 'Zatiaľ žiadny recept len zo známych surovín v tejto etape. Vypnite filter alebo pokračujte v pláne – recepty pribudnú s každou novou potravinou.' : 'Nič sa nenašlo.'}</div>`}
    <div class="card"><h3>Bezpečná príprava a skladovanie</h3>${RECIPE_SAFETY.map((x) => rec(x.text, x.ev, x.src)).join('')}</div>`;
  const mineTab = `
    <div class="card tint-sky small">Zadajte ingrediencie a <b>výslednú hmotnosť</b> hotového jedla. Aplikácia prepočíta živiny na 100 g a pri zázname vypočíta, čo dieťa skutočne zjedlo.</div>
    <button class="btn block" data-act="new" style="margin-bottom:12px">${icon('plus')} Nový recept</button>
    ${mine.length ? `<div class="list">${mine.map((r) => { const c = recipeCalc(r); return `<button class="li" data-act="edit" data-id="${r.id}"><span class="ic">🍲</span><span class="txt"><span class="t">${esc(r.name)}</span><span class="s">${r.items.length} ingrediencií · ${num(c.finalWeight, 0)} g · ${num(c.per100.kcal, 0)} kcal/100 g</span></span><span class="chev">${icon('chev', 18)}</span></button>`; }).join('')}</div>` : '<div class="card empty small">Zatiaľ nemáte vlastný recept. Môžete si aj upraviť recept z aplikácie.</div>'}`;
  return {
    title: 'Recepty', sub: `${RECIPES.length} receptov bez soli a cukru`, back: true,
    html: `<div class="seg" style="margin-bottom:12px"><button class="${st.tab === 'app' ? 'on' : ''}" data-act="rtab" data-v="app">Z aplikácie</button><button class="${st.tab === 'mine' ? 'on' : ''}" data-act="rtab" data-v="mine">Moje (${mine.length})</button></div>
      ${st.tab === 'app' ? appTab : mineTab}`,
    actions: {
      rtab: (el) => { st.tab = el.dataset.v; refresh(); },
      stage: (el) => { st.stage = el.dataset.v; refresh(); },
      fit: () => { st.onlyFit = !st.onlyFit; refresh(); },
      open: (el) => go('recipe/' + el.dataset.id),
      new: () => recipeForm(),
      edit: (el) => recipeForm(S.recipes.find((r) => r.id === el.dataset.id)),
    },
    mount: (root) => {
      const inp = root.querySelector('[data-q]');
      if (inp) inp.addEventListener('change', (e) => { st.q = e.target.value; refresh(); });
    },
  };
}

export function renderDetail(params) {
  const r = findRecipe(params.id);
  if (!r) return { title: 'Recept', back: true, html: '<div class="card">Recept sa nenašiel.</div>' };
  if (!isBuiltin(r)) { setTimeout(() => recipeForm(r), 30); return renderList(); }
  const info = todayInfo();
  const calc = recipeCalc(r);
  const al = recipeAllergens(r);
  const chokes = [r.choke, ...recipeChokeNotes(r)].filter(Boolean);
  const method = S.profile.method || 'combo';
  const portion = info.portion || STAGE_DEFAULT_G[r.stage] || 100;
  const P = (k) => (calc.per100[k] || 0) * portion / 100;
  let status = '';
  if (info.started) {
    const fit = recipeFit(r, { allowed: info.allowed, stageId: info.stageId, method });
    if (fit.missing.length) status = `<div class="card warn"><b>Ešte nezavedené: ${esc(foodNames(fit.missing))}</b><p class="small">Novú potravinu ponúknite najprv samostatne podľa plánu. Recept zaraďte, keď ju dieťa už pozná.</p></div>`;
    else if (fit.stageTooHigh) status = `<div class="card tint-butter small"><b>Textúra pre neskoršiu etapu (${esc(STAGES[r.stage - 1].name)}).</b> Ak ho chcete podať už teraz, upravte konzistenciu – rozmixujte alebo roztlačte.</div>`;
    else status = '<div class="card tint-mint small"><b>✓ Všetky suroviny už dieťa pozná.</b> Recept je vhodný pre aktuálnu etapu.</div>';
  } else status = '<div class="card tint-sky small">Plán príkrmov ešte nezačal. Recept zaraďte, až keď dieťa pozná všetky suroviny.</div>';
  const nutRows = ['kcal', 'protein', 'carbs', 'fat', 'fiber', 'fe', 'zn', 'ca', 'vitC', 'vitA'].filter((k) => NUTRIENT_META[k]);
  return {
    title: r.name, back: true, sub: `Etapa ${r.stage} · ${STAGES[r.stage - 1].name}`,
    html: `
      <div class="card tint-butter"><div class="row"><span style="font-size:44px;line-height:1">${r.emoji || '🍲'}</span><div class="row wrap" style="gap:6px">
        <span class="badge">${METHOD_LABEL[r.method] || ''}</span><span class="badge">⏱ ${r.time} min</span><span class="badge">≈ ${num(r.finalWeight, 0)} g hotového jedla</span>
        ${r.freeze ? '<span class="badge b-blue">❄️ dá sa zamraziť</span>' : '<span class="badge">podávajte čerstvé</span>'}${r.family ? '<span class="badge b-green">👪 pre celú rodinu</span>' : ''}${recipeIronRich(r) ? '<span class="badge b-orange">🩸 zdroj železa</span>' : ''}</div></div></div>
      ${status}
      <div class="card"><h3>Suroviny</h3>
        ${keyItems(r).concat((r.items || []).filter((i) => i.foodId === 'voda')).map((i) => { const f = getFood(i.foodId); return `<div class="ing" style="padding:8px 0"><span class="em">${foodEmoji(f)}</span><div class="nm"><b>${esc(f ? f.name : i.foodId)}</b><div class="r">${esc(f && f.id !== 'voda' ? stateLabel(f, i.state) : 'na zriedenie')}</div></div><span class="g">${num(i.grams, 0)} g</span>${f && f.id !== 'voda' ? `<button class="icon-btn" data-act="go" data-href="food/${f.id}" aria-label="Detail potraviny">${icon('chev', 16)}</button>` : ''}</div>`; }).join('')}
        <p class="small muted" style="margin-top:8px">Hmotnosti sú v stave pre výpočet živín (napr. uvarené mäso, suché vločky). Koľko pripraviť, je v postupe.</p></div>
      <div class="card"><h3>Postup</h3><ol class="steps">${r.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        ${r.tip ? `<p class="small" style="margin-top:8px">💡 ${esc(r.tip)}</p>` : ''}</div>
      <div class="card"><h3>Ako podať (${esc(METHODS[method] ? METHODS[method].name : '')})</h3><p class="small">${esc(consistencyText(info.started ? info.stageId : r.stage, method))}</p>
        <p class="small muted">Dieťa sedí vzpriamene a pri jedle je vždy pod dohľadom. Nič nenúťte – množstvo určuje dieťa.</p></div>
      ${chokes.length ? `<div class="card warn"><h3>⚠️ Dusenie</h3>${chokes.map((c) => `<p class="small">${esc(c)}</p>`).join('')}<div class="row wrap">${srcLinks(['CDC_CHOKING'])}</div></div>` : ''}
      <div class="card"><h3>Alergény</h3>${al.length ? `<div class="row wrap" style="gap:6px">${al.map((a) => `<button class="chip" data-act="go" data-href="allergen/${a}">${esc(allergenName(a))} ›</button>`).join('')}</div><p class="small" style="margin-top:6px">Recept podávajte až vtedy, keď dieťa daný alergén už toleruje.</p>` : '<p class="small">Neobsahuje žiadny z 9 hlavných alergénov.</p>'}</div>
      <div class="card"><h3>Živiny v porcii ${num(portion, 0)} g</h3><p class="small muted" style="margin-top:-4px">${info.started ? 'Orientačná porcia podľa veku a etapy plánu.' : 'Orientačná porcia pre túto etapu.'} Celý recept: ${num(calc.totals.kcal, 0)} kcal.</p>
        ${nutRows.map((k) => `<div class="kv"><span>${esc(NUTRIENT_META[k].label)}</span><b>${num(P(k), NUTRIENT_META[k].dec)} ${esc(NUTRIENT_META[k].unit)}${k === 'fe' ? ' 🩸' : ''}</b></div>`).join('')}
        <div class="kv"><span>Na 100 g</span><b>${num(calc.per100.kcal, 0)} kcal · Fe ${num(calc.per100.fe, 2)} mg</b></div>
        <p class="small muted" style="margin-top:6px">Výpočet z USDA SR28 podľa surovín a výslednej hmotnosti. Materské mlieko sa nepočíta.</p></div>
      <div class="card"><h3>Skladovanie</h3>${(r.freeze ? [RECIPE_SAFETY[3], RECIPE_SAFETY[4], RECIPE_SAFETY[5], RECIPE_SAFETY[6]] : [RECIPE_SAFETY[3], RECIPE_SAFETY[5], RECIPE_SAFETY[6]]).map((x) => rec(x.text, x.ev, x.src)).join('')}</div>
      <div class="card"><h3>Zdroje</h3><div class="row wrap">${srcLinks([...new Set(['USDA_SR28', 'NHS_AVOID', ...(r.src || [])])])}</div></div>
      <div class="grid2" style="margin-bottom:12px"><button class="btn" data-act="log">${icon('plus')} Do denníka</button><button class="btn secondary" data-act="copy">${icon('edit', 18)} Upraviť</button></div>`,
    actions: {
      log: () => openEntryForm({ recipeId: r.id, date: today(), offeredG: portion }),
      copy: () => recipeForm(null, { name: r.name + ' (moja verzia)', items: r.items.map((i) => ({ ...i })), finalWeight: r.finalWeight, note: r.steps.join('\n') }),
    },
  };
}
void ctx;
