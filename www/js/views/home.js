import { S, ctx, schedule, byDate } from '../store.js';
import { dayPlan, stageFor, foodStatus, exposures, allergenStatus } from '../plan.js';
import { dayTotals, energyTarget, drvFor, getFood } from '../nutrition.js';
import { ALLERGENS, ALLERGEN_STATUSES, STAGES } from '../data/content.js';
import { ageText, ageMonthsDecimal, today, diffDays, fmtDate, num, esc, fmtShort, monthYear } from '../util.js';
import { ring, bar, ILL, icon } from '../ui.js';
import { entryRow, openEntryForm } from './diary.js';
import { foodEmoji } from './common.js';
import { zScore, percentile } from '../growth.js';
import { getStatusSync } from '../backup.js';

const STATUS_CLS = { none: 'b-gray', planned: 'b-blue', first: 'b-yellow', tolerated: 'b-green', repeated: 'b-green', suspected: 'b-orange', confirmed: 'b-red' };

// Vek: prvá dvojica (napr. „4 mesiace“) veľkým písmom, zvyšok menším; dvojice sa nelámu
function ageHtml(txt) {
  const w = txt.split(' '), pairs = [];
  for (let i = 0; i < w.length; i += 2) pairs.push(w.slice(i, i + 2).join(' '));
  return pairs.map((p, i) => `<span class="nw${i ? ' rest' : ''}">${esc(p)}</span>`).join(' ');
}

export function render() {
  const t = today();
  const p = S.profile;
  const ageM = ageMonthsDecimal(p.birthDate, t);
  const started = p.startDate && p.startDate <= t;
  const sched = schedule();
  const c = ctx();
  const plan = p.startDate ? dayPlan(c, t >= p.startDate ? t : p.startDate, sched) : null;
  const entries = byDate('diary', t);
  const tot = dayTotals(entries);
  const weeks = started ? Math.floor(diffDays(p.startDate, t) / 7) : null;
  const stage = started ? stageFor(weeks, ageM) : null;
  const et = energyTarget(S.settings, ageM, weeks);
  const drv = drvFor(ageM) || drvFor(7);
  const ex = exposures(c);
  let introduced = 0, regular = 0;
  for (const id of ex.keys()) { introduced++; const st = foodStatus(c, id, null, ex); if (st === 'regular') regular++; }
  const tolerated = [...ex.keys()].filter((id) => !['reaction', 'refused'].includes(foodStatus(c, id, null, ex))).length;
  const lastGrowth = [...S.growth].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  const recent = [...S.diary].sort((a, b) => ((a.date + a.time) < (b.date + b.time) ? 1 : -1)).slice(0, 4);
  const bs = getStatusSync();
  const exportDue = bs && (bs.notExported > 0) && (!bs.lastExportAt || diffDays(bs.lastExportAt.slice(0, 10), t) >= (S.settings.exportReminderDays || 3));

  const greeting = p.name ? esc(p.name) : 'Bábätko';
  let planCard;
  if (!p.startDate) {
    planCard = `<div class="card tint-butter"><h3>Pripravení na prvé príkrmy?</h3>
      <p class="small">${p.plannedStart ? `Plán je orientačne na ${esc(monthYear(p.plannedStart))}, ale začína` : 'Príkrmy sa začínajú'} sa až podľa vývojovej pripravenosti dieťaťa – nie podľa dátumu.</p>
      <button class="btn block" data-act="go" data-href="readiness">Vyhodnotiť pripravenosť</button></div>`;
  } else if (!started) {
    planCard = `<div class="card tint-mint"><h3>Príkrmy začínajú ${fmtDate(p.startDate)}</h3><p class="small">Prvá potravina: <b>${esc(plan && plan.newFoods[0] ? getFood(plan.newFoods[0]).name : '—')}</b>. Do začiatku: ${diffDays(t, p.startDate)} dní.</p>
      <button class="btn secondary block" data-act="go" data-href="plan">Pozrieť plán</button></div>`;
  } else {
    const nf = plan && plan.newFoods.map(getFood).filter(Boolean);
    planCard = `<div class="card"><div class="row"><h3>Dnešný plán</h3><span class="spacer"></span><button class="btn small secondary" data-act="go" data-href="plan">Detail</button></div>
      ${nf && nf.length ? `<div class="card tint-butter" style="margin:10px 0 6px;padding:12px"><b>✨ Nová potravina: ${nf.map((f) => foodEmoji(f) + ' ' + esc(f.name)).join(', ')}</b>${nf.some((f) => f.allergen) ? '<div class="small">Alergén – podajte dopoludnia a 2 hodiny sledujte.</div>' : ''}</div>` : ''}
      ${plan && plan.isRepeat ? '<p class="small muted">Zopakovaný deň – rovnaké jedlá ako včera.</p>' : ''}
      ${plan ? plan.meals.map((m) => `<div class="kv"><span>${esc(m.label)}</span><b>${m.items.filter((i) => i.foodId !== 'voda').map((i) => esc(getFood(i.foodId).name)).join(', ')}</b></div>`).join('') : ''}</div>`;
  }

  const allergenChips = ALLERGENS.map((a) => {
    const st = allergenStatus(c, a.id);
    const lab = ALLERGEN_STATUSES.find((s) => s.id === st);
    return `<button class="chip ${STATUS_CLS[st] || ''}" data-act="go" data-href="allergen/${a.id}" title="${esc(lab.label)}">${a.icon} ${esc(a.name)}</button>`;
  }).join('');

  let growthHtml = '<p class="small muted">Zatiaľ bez merania.</p>';
  if (lastGrowth) {
    const am = ageMonthsDecimal(p.birthDate, lastGrowth.date);
    const zs = p.sex ? [['wfa', lastGrowth.weight, 'Hmotnosť', 'kg'], ['lfa', lastGrowth.length, 'Dĺžka', 'cm'], ['hcfa', lastGrowth.head, 'Obvod hlavy', 'cm']].filter((r) => r[1]).map(([ind, v, l, u]) => {
      const z = zScore(p.sex, ind, am, Number(v));
      return `<div class="kv"><span>${l}: ${num(v, 1)} ${u}</span><b>${z == null ? '—' : `P${num(percentile(z), 0)} · Z ${num(z, 2)}`}</b></div>`;
    }).join('') : '<p class="small">Pre percentily doplňte pohlavie v profile.</p>';
    growthHtml = `<div class="small muted">Meranie ${fmtDate(lastGrowth.date)}</div>${zs}`;
  }

  return {
    title: `Ahoj, ${greeting}`, sub: fmtDate(t, { dow: true }),
    html: `
      <div class="hero"><div class="hero-ill">${ILL.bunny}</div><div class="hero-text">
        <div class="small muted">Vek dieťaťa</div><div class="age">${ageHtml(ageText(p.birthDate, t))}</div>
        <div class="stage-pill">${stage ? `${stage.icon} ${esc(stage.name)}` : '🍼 Pred príkrmami – výlučné dojčenie'}</div></div></div>
      <div class="grid2" style="margin-bottom:14px">
        <button class="btn" data-act="add">${icon('plus')} Záznam jedla</button>
        <button class="btn secondary" data-act="go" data-href="digestion">💩 Stolica</button></div>
      ${exportDue ? `<div class="card warn"><div class="row"><span style="font-size:24px">💾</span><div style="flex:1"><b>${bs.notExported} zmien nie je v Súboroch</b><div class="small">Lokálna záloha je aktuálna. Kópiu mimo aplikácie uložíte jedným ťuknutím.</div></div></div><button class="btn small block" style="margin-top:10px" data-act="go" data-href="backup">Uložiť kópiu do Súborov</button></div>` : ''}
      ${planCard}
      <div class="card"><div class="row"><h3>Energia z príkrmov dnes</h3><span class="spacer"></span><button class="btn small ghost" data-act="go" data-href="nutrition">Výživa ${icon('chev', 16)}</button></div>
        <div class="ring-wrap" style="margin-top:8px">${ring(tot.kcal, et.target)}<div style="flex:1">
          ${et.target ? `<div class="kv"><span>Orientačne</span><b>${et.target} kcal</b></div><div class="kv"><span>Zostáva</span><b>${Math.max(0, Math.round(et.target - tot.kcal))} kcal</b></div>` : `<p class="small">${esc(et.reason)}</p>`}
          <div style="margin-top:8px"><div class="row small"><span>🩸 Železo</span><span class="spacer"></span><b>${num(tot.fe, 2)} / ${drv.fe} mg</b></div>${bar((tot.fe / drv.fe) * 100, 'iron')}</div>
        </div></div>
        <p class="small muted" style="margin-top:8px">Nižší príjem v jednom dni nie je problém. Dieťa do jedla nenúťte.</p></div>
      <div class="grid3" style="margin-bottom:14px">
        <div class="stat"><div class="v">${introduced}</div><div class="l">zavedených potravín</div></div>
        <div class="stat"><div class="v">${tolerated}</div><div class="l">tolerovaných</div></div>
        <div class="stat"><div class="v">${regular}</div><div class="l">pravidelne v strave</div></div></div>
      <div class="card"><div class="row"><h3>Alergény</h3><span class="spacer"></span><button class="btn small ghost" data-act="go" data-href="allergens">Register ${icon('chev', 16)}</button></div>
        <div class="row wrap" style="margin-top:8px;gap:6px">${allergenChips}</div></div>
      <div class="section-title"><h2>Dnešné jedlá</h2><button class="btn small ghost" data-act="go" data-href="diary">Denník</button></div>
      ${entries.length ? `<div class="list">${entries.map(entryRow).join('')}</div>` : '<div class="card empty small">Dnes zatiaľ žiadny záznam.</div>'}
      ${recent.length ? `<div class="section-title"><h2>Posledné záznamy</h2></div><div class="list">${recent.map((e) => entryRow(e).replace('<span class="s">', `<span class="s">${fmtShort(e.date)} · `)).join('')}</div>` : ''}
      <div class="card"><div class="row"><h3>📏 Rast</h3><span class="spacer"></span><button class="btn small ghost" data-act="go" data-href="growth">Grafy ${icon('chev', 16)}</button></div>${growthHtml}</div>
      <p class="small muted" style="text-align:center;margin-top:18px">Aplikácia neposkytuje diagnózu a nenahrádza pediatra. Údaje sú uložené iba v tomto zariadení.</p>`,
    actions: {
      add: () => openEntryForm({}),
      'edit-entry': (el) => { const e = S.diary.find((x) => x.id === el.dataset.id); if (e) openEntryForm({}, e); },
    },
  };
}
void STAGES;
