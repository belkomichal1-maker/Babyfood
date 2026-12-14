import { S, byDate } from '../store.js';
import { dayTotals, energyTarget, drvFor, entryNutrients, getFood, CATEGORIES, NUTRIENT_META } from '../nutrition.js';
import { CALORIE_RULES, NUTRIENTS, ENERGY_RANGES } from '../data/content.js';
import { ring, bar, barChart, hbars, icon, srcLinks, evBadge } from '../ui.js';
import { today, addDays, fmtDate, fmtShort, num, esc, ageMonthsDecimal, diffDays, parseISO, monthName } from '../util.js';
import { MEAL_LABELS } from '../plan.js';

function weekStart(d) { const x = parseISO(d); const dow = (x.getDay() + 6) % 7; return addDays(d, -dow); }

export function render(params) {
  const date = params.d || today();
  const p = S.profile;
  const ageM = ageMonthsDecimal(p.birthDate, date);
  const weeks = p.startDate && date >= p.startDate ? Math.floor(diffDays(p.startDate, date) / 7) : null;
  const entries = byDate('diary', date);
  const tot = dayTotals(entries);
  const et = energyTarget(S.settings, ageM, weeks);
  const drv = drvFor(ageM) || drvFor(7);
  // podľa jedál
  const byMeal = {};
  for (const e of entries) { const k = e.meal || 'obed'; byMeal[k] = (byMeal[k] || 0) + entryNutrients(e).kcal; }
  // denné hodnoty za posledných 14 dní
  const daily = [];
  for (let i = 13; i >= 0; i--) { const d = addDays(date, -i); daily.push({ label: fmtShort(d), value: dayTotals(byDate('diary', d)).kcal, d }); }
  // týždenné priemery (8 týždňov) – priemer iba z dní so záznamom
  const ws = weekStart(date);
  const weekly = [];
  for (let w = 7; w >= 0; w--) {
    const s = addDays(ws, -7 * w);
    let sum = 0, n = 0;
    for (let i = 0; i < 7; i++) { const d = addDays(s, i); const es = byDate('diary', d); if (es.length) { sum += dayTotals(es).kcal; n++; } }
    weekly.push({ label: fmtShort(s), value: n ? sum / n : 0, tip: `Týždeň od ${fmtShort(s)}: ${n ? num(sum / n, 0) + ' kcal/deň (' + n + ' dní so záznamom)' : 'bez záznamov'}` });
  }
  // mesačné priemery (6 mesiacov)
  const monthly = [];
  const dd = parseISO(date);
  for (let m = 5; m >= 0; m--) {
    const y = new Date(dd.getFullYear(), dd.getMonth() - m, 1, 12);
    const key = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}`;
    const days = new Map();
    for (const e of S.diary) if (e.date.startsWith(key)) days.set(e.date, (days.get(e.date) || 0) + entryNutrients(e).kcal);
    const vals = [...days.values()];
    monthly.push({ label: monthName(y.getMonth()).slice(0, 3), value: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0, tip: `${monthName(y.getMonth())}: ${vals.length ? num(vals.reduce((a, b) => a + b, 0) / vals.length, 0) + ' kcal/deň (' + vals.length + ' dní)' : 'bez záznamov'}` });
  }
  // pestrosť: počet rôznych potravín za týždeň
  const diversity = [];
  for (let w = 7; w >= 0; w--) {
    const s = addDays(ws, -7 * w);
    const set = new Set();
    for (const e of S.diary) if (e.date >= s && e.date < addDays(s, 7) && !(e.eatenG === 0)) { if (e.foodId) set.add(e.foodId); (e.recipeItems || []).forEach((i) => i.foodId !== 'voda' && set.add(i.foodId)); }
    diversity.push({ label: fmtShort(s), value: set.size, tip: `Týždeň od ${fmtShort(s)}: ${set.size} rôznych potravín` });
  }
  // zastúpenie kategórií (30 dní, podľa zjedených gramov)
  const cats = {};
  const from30 = addDays(date, -29);
  for (const e of S.diary) {
    if (e.date < from30 || e.date > date) continue;
    if (e.foodId) { const f = getFood(e.foodId); if (f) cats[f.cat] = (cats[f.cat] || 0) + (Number(e.eatenG) || 0); }
    else if (e.recipeItems) { const tw = e.recipeItems.reduce((s, i) => s + (Number(i.grams) || 0), 0) || 1; for (const i of e.recipeItems) { const f = getFood(i.foodId); if (f && f.id !== 'voda') cats[f.cat] = (cats[f.cat] || 0) + (Number(e.eatenG) || 0) * (i.grams / tw); } }
  }
  const catRows = Object.entries(cats).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: `${(CATEGORIES[k] || CATEGORIES.ostatne).icon} ${(CATEGORIES[k] || CATEGORIES.ostatne).label}`, value: v }));
  const range = ENERGY_RANGES.find((r) => ageM >= r.fromM && ageM < r.toM);
  const micro = ['fe', 'zn', 'ca', 'vitA', 'vitC', 'vitD', 'b12', 'folate'];

  return {
    title: 'Výživa a kalórie', sub: fmtDate(date, { dow: true }),
    html: `
      <div class="day-nav"><button class="icon-btn" data-act="day" data-d="${addDays(date, -1)}" aria-label="Predchádzajúci deň">${icon('left')}</button>
        <div class="d"><b>${date === today() ? 'Dnes' : fmtDate(date, { year: false })}</b><span class="small muted">${entries.length} záznamov</span></div>
        <button class="icon-btn" data-act="day" data-d="${addDays(date, 1)}" aria-label="Nasledujúci deň">${icon('right')}</button></div>
      <div class="card"><h3>Energia z príkrmov</h3>
        <div class="ring-wrap" style="margin-top:8px">${ring(tot.kcal, et.target, { size: 140 })}<div style="flex:1">
          <div class="kv"><span>Prijaté</span><b>${num(tot.kcal, 0)} kcal</b></div>
          ${et.target ? `<div class="kv"><span>Orientačne</span><b>${et.target} kcal</b></div><div class="kv"><span>Plnenie</span><b>${num((tot.kcal / et.target) * 100, 0)} %</b></div><div class="kv"><span>Zostáva</span><b>${Math.max(0, Math.round(et.target - tot.kcal))} kcal</b></div>` : '<div class="kv"><span>Cieľ</span><b>bez cieľa</b></div>'}
        </div></div>
        <p class="small" style="margin-top:10px">${esc(et.reason)}</p>
        ${range ? `<p class="small muted">Orientačný rozsah pre vek ${range.label}: ${range.low}–${range.high} kcal/deň z príkrmov (dojčené deti). ${srcLinks(['WHO_PAHO2003'])}</p>` : ''}
        <button class="btn small ghost" data-act="go" data-href="settings">Nastaviť cieľ (napr. podľa pediatra)</button></div>
      ${Object.keys(byMeal).length ? `<div class="card"><h3>Energia podľa jedál</h3>${hbars(Object.entries(byMeal).map(([k, v]) => ({ label: MEAL_LABELS[k] || k, value: v })), { unit: ' kcal' })}</div>` : ''}
      <div class="card"><h3>Makroživiny z príkrmov</h3>
        ${['protein', 'carbs', 'fat', 'fiber'].map((k) => `<div class="kv"><span>${NUTRIENT_META[k].label}</span><b>${num(tot[k], 1)} g</b></div>`).join('')}
        <p class="small muted">Pre makroživiny z príkrmov nie sú stanovené samostatné cieľové hodnoty – väčšinu potreby pokrýva materské mlieko.</p></div>
      <div class="card"><h3>🩸 Železo</h3><div class="row"><b style="font-size:26px">${num(tot.fe, 2)} mg</b><span class="spacer"></span><span class="small muted">referencia ${drv.fe} mg/deň</span></div>
        ${bar((tot.fe / drv.fe) * 100, 'iron')}
        <p class="small" style="margin-top:8px">Materské mlieko obsahuje málo železa, preto je porovnanie železa z príkrmov s referenčnou hodnotou EFSA zmysluplné. Kombinujte zdroje železa s vitamínom C. Železom obohatené obilné kaše alebo suplementáciu zvážte s pediatrom.</p>
        <div class="row wrap">${srcLinks(['EFSA2015_IRON', 'ESPGHAN2014_IRON'])}</div></div>
      <div class="card"><h3>Mikroživiny z príkrmov</h3>
        <table class="table"><tr><th>Živina</th><th>Dnes</th><th>Referencia (celkový príjem)</th></tr>
        ${micro.map((k) => `<tr><td>${NUTRIENT_META[k].label}</td><td><b>${tot._unknown[k] ? '≥ ' : ''}${num(tot[k], NUTRIENT_META[k].dec)} ${NUTRIENT_META[k].unit}</b></td><td>${drv[k] != null ? drv[k] + ' ' + NUTRIENT_META[k].unit : '—'}</td></tr>`).join('')}
        <tr><td>Jód</td><td>nepočíta sa*</td><td>${drv.iodine} µg</td></tr><tr><td>Omega-3 (DHA)</td><td>nepočíta sa*</td><td>100 mg</td></tr></table>
        <p class="small muted">Referencie EFSA platia pre celkový príjem vrátane materského mlieka, ktoré veľkú časť týchto živín pokrýva – preto pri nich nezobrazujeme percentá. *Použitá databáza USDA neobsahuje jód ani DHA. Vitamín D: odporúča sa suplementácia 400 IU denne v 1. roku.</p>
        <div class="row wrap">${srcLinks(['EFSA2017_DRV', 'ESPGHAN2013_VITD', 'USDA_SR28'])}</div></div>
      <div class="section-title"><h2>Štatistiky</h2></div>
      <div class="card"><h3>Denný príjem energie (14 dní)</h3>${barChart(daily, { unit: 'kcal', target: et.target, targetLabel: et.target ? 'orientačne' : '' })}</div>
      <div class="card"><h3>Týždenný priemer (kcal/deň)</h3>${barChart(weekly, { color: '#6B9E7E', unit: 'kcal' })}<p class="small muted">Priemer z dní, v ktorých je záznam.</p></div>
      <div class="card"><h3>Mesačný vývoj (kcal/deň)</h3>${barChart(monthly, { color: '#3C7D54', unit: 'kcal' })}</div>
      <div class="card"><h3>Pestrosť stravy</h3><p class="small muted">Počet rôznych potravín za týždeň</p>${barChart(diversity, { color: '#C26A2E', unit: 'potravín' })}</div>
      <div class="card"><h3>Zastúpenie kategórií (30 dní)</h3>${catRows.length ? hbars(catRows, { unit: ' g' }) : '<p class="small muted">Zatiaľ bez údajov.</p>'}</div>
      <div class="card"><h3>Odborné pravidlá kalorického modulu</h3><ul>${CALORIE_RULES.map((r) => `<li class="small" style="margin-bottom:6px">${esc(r)}</li>`).join('')}</ul><div class="row wrap">${srcLinks(['WHO_PAHO2003', 'EFSA2013_INF', 'ESPGHAN2017_CF', 'WHO2023'])}</div></div>
      <button class="btn light block" data-act="go" data-href="nutrients">📚 Význam živín a ich zdroje</button>`,
    actions: { day: (el) => { location.hash = '#/nutrition?d=' + el.dataset.d; } },
  };
}

export function renderEducation() {
  return {
    title: 'Nutričné potreby', back: true,
    html: NUTRIENTS.map((n) => `<div class="card"><div class="row"><span style="font-size:28px">${n.icon}</span><h3 style="flex:1">${esc(n.name)}</h3>${evBadge(n.ev)}</div>
      <p>${esc(n.why)}</p><p class="small"><b>Zdroje:</b> ${esc(n.sources)}</p>${n.combo ? `<p class="small"><b>Prakticky:</b> ${esc(n.combo)}</p>` : ''}${n.ref ? `<p class="small muted">${esc(n.ref)}</p>` : ''}
      <div class="row wrap">${srcLinks(n.src)}</div></div>`).join(''),
  };
}
