import { S, ctx, schedule, saveKV, byDate, saveBatch } from '../store.js';
import { dayPlan, DEFAULT_QUEUE, foodStatus, FOOD_STATUS, exposures, plannedDateOf, MEAL_LABELS } from '../plan.js';
import { getFood, stateLabel, NUTRIENT_META, isIronRich } from '../nutrition.js';
import { RESPONSIVE, METHODS, READINESS } from '../data/content.js';
import { icon, srcLinks, evBadge, openSheet, toast, confirmSheet } from '../ui.js';
import { today, addDays, fmtDate, num, esc, parseISO, iso, monthName, DOW_SHORT, diffDays, nowTime, monthYear } from '../util.js';
import { foodEmoji, allergenName } from './common.js';
import { openEntryForm } from './diary.js';
import { refresh, go } from '../nav.js';
import { suggestRecipes, recipeCalc, keyItems } from '../recipes.js';

function recipeCard(sched, day, method) {
  const rs = suggestRecipes(sched, day, method, 3);
  if (!rs.length) return '';
  return `<div class="card" id="recipe-suggestions"><div class="row"><h3 style="flex:1">🍲 Recepty na tento deň</h3><button class="chip" data-act="go" data-href="recipes">Všetky ›</button></div>
    <p class="small muted" style="margin-top:2px">Len zo surovín, ktoré dieťa už pozná${day.newFoods.length ? '. Nová potravina dňa je v recepte len samostatne alebo, ak ide o alergén, primiešaná do známeho jedla' : ''}.</p>
    <div class="list">${rs.map((r) => { const c = recipeCalc(r); const isNew = keyItems(r).some((i) => day.newFoods.includes(i.foodId)); return `<button class="li" data-act="go" data-href="recipe/${r.id}"><span class="ic">${r.emoji || '🍲'}</span><span class="txt"><span class="t">${esc(r.name)}</span><span class="s">${r.time} min · ${num(c.per100.kcal, 0)} kcal/100 g${isNew ? ' · <b>s novou potravinou dňa</b>' : ''}</span></span><span class="chev">${icon('chev', 18)}</span></button>`; }).join('')}</div></div>`;
}

function notStarted() {
  return `<div class="card tint-butter"><h3>Plán ešte nezačal</h3>
    <p>Plán príkrmov sa spúšťa až po vyhodnotení vývojovej pripravenosti dieťaťa.${S.profile.plannedStart ? ` Orientačný termín je ${esc(monthYear(S.profile.plannedStart))}.` : ''}</p>
    <button class="btn block" data-act="go" data-href="readiness">Vyhodnotiť pripravenosť</button></div>`;
}

function mealCard(m, date, isToday) {
  const items = m.items.map((it) => {
    const f = getFood(it.foodId);
    if (!f) return '';
    return `<div class="ing"><span class="em">${foodEmoji(f)}</span><div class="nm"><b>${esc(f.name)}</b>${it.isNew ? '<span class="new-ribbon">NOVÉ</span>' : ''}${f.allergen ? ` <span class="badge b-pink">alergén</span>` : ''}
      <div class="r">${esc(it.reason || '')}${f.id !== 'voda' ? ` · ${esc(stateLabel(f, it.state))}` : ''}</div></div>
      <span class="g">~${it.grams} g</span>
      ${f.id !== 'voda' ? `<button class="icon-btn" data-act="log" data-food="${f.id}" data-g="${it.grams}" data-meal="${m.type}" data-date="${date}" aria-label="Zapísať ${esc(f.name)} do denníka">${icon('plus', 18)}</button>` : ''}</div>`;
  }).join('');
  return `<div class="meal"><div class="meal-h"><h3>${esc(m.label)}</h3><span class="badge b-green">${num(m.totals.kcal, 0)} kcal · Fe ${num(m.totals.fe, 2)} mg</span></div>
    ${items}
    <details class="more"><summary>Príprava, konzistencia a bezpečnosť</summary><div class="in">
      <p><b>Konzistencia:</b> ${esc(m.consistency)}</p>
      <p><b>Spôsob podávania:</b> ${esc(m.serve)}</p>
      <p><b>Orientačné množstvo:</b> ~${m.totalG} g spolu. Je to len návrh – dieťa určuje, koľko zje. Na začiatku stačí niekoľko lyžičiek.</p>
      ${m.prep.length ? `<p><b>Príprava:</b></p><ul style="margin:4px 0 8px 18px;padding:0">${m.prep.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
      ${m.warnings.map((w) => `<div class="warn-line ${w.level}">⚠️ <span>${esc(w.text)}</span></div>`).join('')}
      <p><b>Nutričné hodnoty porcie:</b> ${num(m.totals.kcal, 0)} kcal · bielkoviny ${num(m.totals.protein)} g · sacharidy ${num(m.totals.carbs)} g · tuky ${num(m.totals.fat)} g · vláknina ${num(m.totals.fiber)} g · železo ${num(m.totals.fe, 2)} mg · zinok ${num(m.totals.zn, 2)} mg · vitamín C ${num(m.totals.vitC)} mg</p>
      <div class="row wrap">${srcLinks([...m.src, 'USDA_SR28'])}</div>
    </div></details>
    ${isToday ? '' : ''}</div>`;
}

export function renderPlan(params) {
  const p = S.profile;
  const t = today();
  if (!p.startDate) return { title: 'Plán príkrmov', html: notStarted() };
  let date = params.d || (t < p.startDate ? p.startDate : t);
  if (date < p.startDate) date = p.startDate;
  const sched = schedule();
  const day = dayPlan(ctx(), date, sched);
  const st = day.stage;
  const newFoods = day.newFoods.map(getFood).filter(Boolean);
  const logged = byDate('diary', date);
  const isPast = date < t;

  const newCard = newFoods.length ? newFoods.map((f) => `<div class="card tint-butter"><div class="row"><span style="font-size:34px">${foodEmoji(f)}</span><div style="flex:1"><div class="small muted">${isPast ? 'Prvé ochutnanie' : 'Nová potravina – prvé ochutnanie'}</div><h3>${esc(f.name)}</h3></div></div>
      <p class="small">${f.allergen ? `<b>Alergén (${esc(allergenName(f.allergen))}).</b> Podajte dopoludnia, keď je dieťa zdravé, najprv malé množstvo zamiešané do známeho jedla, a 2 hodiny sledujte. V tento deň nezavádzajte inú novú potravinu.` : 'Prvé ochutnanie je o spoznávaní chuti. Ak dieťa odmietne, je to normálne – ponúknite znova o pár dní.'}</p>
      ${f.chokeNote ? `<div class="warn-line ${f.choke >= 2 ? 'high' : 'mid'}">⚠️ ${esc(f.chokeNote)}</div>` : ''}
      ${!isPast ? `<div class="row wrap" style="gap:8px;margin-top:8px"><button class="btn small" data-act="log" data-food="${f.id}" data-g="10" data-meal="${day.meals[0] ? day.meals[0].type : 'obed'}" data-date="${date}">Zapísať ochutnanie</button>
      <button class="btn small light" data-act="refused" data-food="${f.id}" data-date="${date}">Odmietlo</button>
      <button class="btn small light" data-act="postpone" data-food="${f.id}">Odložiť</button></div>` : ''}
      <div class="row wrap" style="margin-top:6px">${srcLinks(f.src)}</div></div>`).join('') : '';

  return {
    title: 'Denný plán', sub: `${fmtDate(date, { dow: true })} · ${day.ageText}`,
    html: `
      <div class="day-nav"><button class="icon-btn" data-act="day" data-d="${addDays(date, -1)}" aria-label="Predchádzajúci deň">${icon('left')}</button>
        <div class="d"><b>${date === t ? 'Dnes' : fmtDate(date, { year: false })}</b><span class="small muted">${day.index + 1}. deň príkrmov</span></div>
        <button class="icon-btn" data-act="day" data-d="${addDays(date, 1)}" aria-label="Nasledujúci deň">${icon('right')}</button></div>
      <div class="row wrap" style="gap:8px;margin-bottom:12px"><button class="chip" data-act="go" data-href="calendar">📅 Kalendár</button><button class="chip" data-act="go" data-href="order">↕️ Poradie potravín</button><button class="chip" data-act="go" data-href="methods">${METHODS[p.method] ? METHODS[p.method].icon + ' ' + METHODS[p.method].name : 'Spôsob'}</button></div>
      <div class="card tint-mint"><div class="row"><span style="font-size:28px">${st.icon}</span><div><div class="small muted">Etapa ${st.id} · ${esc(st.ageHint)}</div><h3>${esc(st.name)}</h3></div></div>
        <p class="small"><b>Textúra:</b> ${esc(st.texture)}</p><p class="small"><b>Počet jedál:</b> ${esc(st.meals)}</p><p class="small"><b>Cieľ:</b> ${esc(st.goal)}</p>
        <div class="row wrap">${evBadge(st.ev)}${srcLinks(st.src)}</div></div>
      ${day.index >= 0 && day.index < 7 ? `<div class="card tint-sky"><b>👀 Pri prvých ochutnávkach sledujte</b><ul>${READINESS.atFirstTastes.items.map((s) => `<li class="small">${esc(s)}</li>`).join('')}</ul><p class="small">Ak jedlo vytláča jazykom von, nič nenúťte a skúste to znova o pár dní.</p><div class="row wrap">${srcLinks(READINESS.atFirstTastes.src)}</div></div>` : ''}
      ${day.isRepeat ? `<div class="card tint-sky"><b>🔁 Zopakovaný deň</b><p class="small">Rovnaké jedlá ako ${fmtDate(day.repeatOf, { year: false })}. Nová potravina sa posúva.</p><button class="btn small light" data-act="unrepeat" data-d="${date}">Zrušiť opakovanie</button></div>` : ''}
      ${newCard}
      ${day.meals.map((m) => mealCard(m, date, date === t)).join('') || '<div class="card empty">Pre tento deň nie sú naplánované jedlá.</div>'}
      ${recipeCard(sched, day, p.method)}
      <div class="card"><h3>Spolu za deň (plán)</h3>
        ${['kcal', 'protein', 'carbs', 'fat', 'fiber', 'fe', 'zn'].map((k) => `<div class="kv"><span>${NUTRIENT_META[k].label}</span><b>${num(day.totals[k], NUTRIENT_META[k].dec)} ${NUTRIENT_META[k].unit}</b></div>`).join('')}
        <p class="small muted">Plán nie je cieľ, ktorý treba „dojesť“. Rodič ponúka, dieťa rozhoduje koľko.</p></div>
      ${!isPast ? `<div class="grid2"><button class="btn light" data-act="repeat" data-d="${date}">🔁 Zopakovať deň</button><button class="btn light" data-act="go" data-href="foods?add=1">➕ Vlastná potravina</button></div>` : ''}
      ${logged.length ? `<div class="section-title"><h2>Zaznamenané v denníku</h2></div><div class="list">${logged.map((e) => `<div class="li"><span class="ic">${foodEmoji(getFood(e.foodId))}</span><span class="txt"><span class="t">${esc(e.name)}</span><span class="s">${num(e.eatenG, 0)} g${e.refused ? ' · odmietlo' : ''}</span></span></div>`).join('')}</div>` : ''}`,
    actions: {
      day: (el) => { location.hash = '#/plan?d=' + el.dataset.d; },
      log: (el) => openEntryForm({ foodId: el.dataset.food, offeredG: el.dataset.g, meal: el.dataset.meal, date: el.dataset.date }),
      refused: async (el) => {
        const f = getFood(el.dataset.food);
        await saveBatch([{ store: 'diary', op: 'put', rec: { date: el.dataset.date, time: nowTime(), meal: 'obed', kind: 'food', foodId: f.id, name: f.name, state: f.default, per100: (f.nut || {})[f.default] || null, offeredG: 10, eatenG: 0, refused: true, response: 'odmietlo' } }]);
        openSheet({ title: 'Odmietnutie je v poriadku 💛', body: `<div class="card tint-butter"><p>${esc(RESPONSIVE.refusal)}</p><p class="small">${esc(RESPONSIVE.hunger)}</p><div class="row wrap">${srcLinks(RESPONSIVE.src)}</div></div><p class="small">Potravina sa bude v pláne znova objavovať v ďalších dňoch.</p>` });
        refresh();
      },
      postpone: (el) => postponeSheet(el.dataset.food),
      repeat: async (el) => {
        const d = addDays(el.dataset.d, 1);
        const plan = { ...S.plan, repeatDays: [...new Set([...(S.plan.repeatDays || []), d])] };
        await saveKV('plan', plan);
        toast(`Deň ${fmtDate(d, { year: false })} zopakuje dnešné jedlá`);
        refresh();
      },
      unrepeat: async (el) => {
        await saveKV('plan', { ...S.plan, repeatDays: (S.plan.repeatDays || []).filter((x) => x !== el.dataset.d) });
        toast('Opakovanie zrušené'); refresh();
      },
    },
  };
}

export function postponeSheet(foodId) {
  const f = getFood(foodId);
  openSheet({
    title: `Odložiť: ${f.name}`,
    body: `<p class="small">Potravina sa presunie a plán sa automaticky prepočíta.</p>
      <div class="list">${[[3, 'o 3 dni'], [7, 'o 1 týždeň'], [14, 'o 2 týždne'], [30, 'o mesiac']].map(([d, l]) => `<button class="li" data-days="${d}"><span class="txt"><span class="t">${l}</span></span>${icon('chev')}</button>`).join('')}
      <button class="li" data-days="-1"><span class="txt"><span class="t">Vyradiť z plánu</span><span class="s">dá sa vrátiť v „Poradie potravín“</span></span>${icon('chev')}</button></div>`,
    onMount: (api) => api.el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-days]'); if (!b) return;
      const d = Number(b.dataset.days);
      const plan = { ...S.plan, postponed: { ...(S.plan.postponed || {}) }, removed: [...(S.plan.removed || [])] };
      if (d < 0) plan.removed = [...new Set([...plan.removed, foodId])];
      else plan.postponed[foodId] = addDays(today(), d);
      await saveKV('plan', plan);
      api.close(); toast('Plán aktualizovaný'); refresh();
    }),
  });
}

// ---------------------------------------------------------------- kalendár
export function renderCalendar(params) {
  const p = S.profile;
  const t = today();
  const base = params.m ? parseISO(params.m + '-01') : parseISO((p.startDate && t < p.startDate ? p.startDate : t).slice(0, 7) + '-01');
  const y = base.getFullYear(), m = base.getMonth();
  const first = new Date(y, m, 1, 12);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const sched = schedule();
  const loggedDates = new Set(S.diary.map((e) => e.date));
  const reactionDates = new Set(S.allergenLog.filter((l) => l.severity && l.severity !== 'none').map((l) => l.date));
  let cells = DOW_SHORT.map((d) => `<div class="dw">${d}</div>`).join('');
  for (let i = 0; i < offset; i++) cells += '<div class="cal-d out"></div>';
  for (let d = 1; d <= days; d++) {
    const ds = iso(new Date(y, m, d, 12));
    const e = sched.get(ds);
    const f = e && e.newFoods.length ? getFood(e.newFoods[0]) : null;
    const dots = [f && f.allergen ? '<i class="a"></i>' : '', loggedDates.has(ds) ? '<i class="l"></i>' : '', reactionDates.has(ds) ? '<i style="background:#D2463B"></i>' : ''].join('');
    const inPlan = p.startDate && ds >= p.startDate;
    cells += `<button class="cal-d ${ds === t ? 'today' : ''}" ${inPlan ? `data-act="open" data-d="${ds}"` : 'disabled'} aria-label="${fmtDate(ds)}${f ? ': ' + esc(f.name) : ''}">${d}<span class="em">${f ? foodEmoji(f) : e && e.repeat ? '🔁' : ''}</span><span class="dots">${dots}</span></button>`;
  }
  const prevM = iso(new Date(y, m - 1, 1, 12)).slice(0, 7), nextM = iso(new Date(y, m + 1, 1, 12)).slice(0, 7);
  const monthNew = [...sched].filter(([d, v]) => d.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`) && v.newFoods.length);
  return {
    title: 'Kalendár', back: true,
    html: `${!p.startDate ? notStarted() : ''}
      <div class="cal"><div class="cal-h"><button class="icon-btn" data-act="month" data-m="${prevM}" aria-label="Predchádzajúci mesiac">${icon('left')}</button><h3>${monthName(m)} ${y}</h3><button class="icon-btn" data-act="month" data-m="${nextM}" aria-label="Nasledujúci mesiac">${icon('right')}</button></div>
      <div class="cal-g">${cells}</div>
      <div class="legend"><span>🥕 nová potravina</span><span><i style="background:#C2566A"></i>alergén</span><span><i style="background:#4F74B8"></i>záznam v denníku</span><span><i style="background:#D2463B"></i>reakcia</span><span>🔁 opakovaný deň</span></div></div>
      ${monthNew.length ? `<div class="section-title"><h2>Nové potraviny v mesiaci</h2></div><div class="list">${monthNew.map(([d, v]) => { const f = getFood(v.newFoods[0]); return `<button class="li" data-act="open" data-d="${d}"><span class="ic">${foodEmoji(f)}</span><span class="txt"><span class="t">${esc(f.name)}</span><span class="s">${fmtDate(d, { dow: true })}${v.actual ? ' · zaznamenané' : ''}${f.allergen ? ' · alergén' : ''}</span></span>${icon('chev')}</button>`; }).join('')}</div>` : ''}
      <p class="small muted">Kalendár sa prepočítava automaticky pri každej zmene: zápise do denníka, odložení, zopakovaní dňa, zmene poradia alebo pridaní vlastnej potraviny.</p>`,
    actions: {
      month: (el) => { location.hash = '#/calendar?m=' + el.dataset.m; },
      open: (el) => go('plan?d=' + el.dataset.d),
    },
  };
}

// ---------------------------------------------------------------- poradie
export function renderOrder() {
  const queue = (S.plan.queue && S.plan.queue.length ? S.plan.queue : DEFAULT_QUEUE).slice();
  const removed = new Set(S.plan.removed || []);
  const c = ctx();
  const sched = schedule();
  const ex = exposures(c);
  const rows = queue.map((id, i) => {
    const f = getFood(id); if (!f) return '';
    const st = foodStatus(c, id, sched, ex);
    const pd = plannedDateOf(sched, id);
    return `<div class="li"><span class="ic">${foodEmoji(f)}</span><span class="txt"><span class="t">${esc(f.name)}${f.allergen ? ' <span class="badge b-pink">alergén</span>' : ''}${isIronRich(f) ? ' <span class="badge b-orange">železo</span>' : ''}</span>
      <span class="s"><span class="badge ${FOOD_STATUS[removed.has(id) ? 'postponed' : st].cls}">${removed.has(id) ? 'Vyradená' : FOOD_STATUS[st].label}</span> ${pd && st === 'planned' ? fmtDate(pd, { year: false }) : ''}</span></span>
      <button class="icon-btn" data-act="mv" data-i="${i}" data-dir="-1" aria-label="Posunúť skôr">${icon('up', 18)}</button>
      <button class="icon-btn" data-act="mv" data-i="${i}" data-dir="1" aria-label="Posunúť neskôr">${icon('down', 18)}</button>
      <button class="icon-btn" data-act="toggle" data-id="${id}" aria-label="${removed.has(id) ? 'Vrátiť do plánu' : 'Vyradiť'}">${removed.has(id) ? '↩︎' : icon('close', 16)}</button></div>`;
  }).join('');
  return {
    title: 'Poradie potravín', back: true,
    html: `<div class="card tint-sky small">Poradie zavádzania môžete meniť. Aplikácia aj tak dodrží bezpečnostné pravidlá: vek, jedna nová potravina naraz, pozorovací odstup po alergéne, vylúčenie alergénov s podozrením na reakciu. Železom bohaté potraviny odporúčame zaradiť čo najskôr.</div>
      <div class="list">${rows}</div>
      <button class="btn light block" data-act="reset">Obnoviť odporúčané poradie</button>`,
    actions: {
      mv: async (el) => {
        const i = Number(el.dataset.i), j = i + Number(el.dataset.dir);
        if (j < 0 || j >= queue.length) return;
        [queue[i], queue[j]] = [queue[j], queue[i]];
        await saveKV('plan', { ...S.plan, queue });
        refresh();
      },
      toggle: async (el) => {
        const id = el.dataset.id;
        const r = new Set(S.plan.removed || []);
        r.has(id) ? r.delete(id) : r.add(id);
        const postponed = { ...(S.plan.postponed || {}) }; delete postponed[id];
        await saveKV('plan', { ...S.plan, removed: [...r], postponed });
        refresh();
      },
      reset: async () => {
        if (!(await confirmSheet('Obnoviť poradie?', 'Vrátia sa odporúčané poradie aj vyradené potraviny. Záznamy v denníku zostanú.'))) return;
        await saveKV('plan', { ...S.plan, queue: DEFAULT_QUEUE.slice(), removed: [], postponed: {} });
        toast('Poradie obnovené'); refresh();
      },
    },
  };
}
void MEAL_LABELS; void diffDays;
