import { S, saveRec, delRec, byDate } from '../store.js';
import { DIGESTION_INFO } from '../data/content.js';
import { icon, srcLinks, openSheet, toast, confirmSheet, barChart } from '../ui.js';
import { today, addDays, fmtDate, fmtShort, nowTime, esc } from '../util.js';
import { refresh } from '../nav.js';

export const CONS = [['tekuta', 'Vodnatá / tekutá'], ['kasovita', 'Kašovitá'], ['makka', 'Mäkká'], ['formovana', 'Formovaná'], ['tvrda', 'Tvrdá / guľôčky']];
export const COLORS = [['zlta', 'Žltá', '#E9C46A'], ['hneda', 'Hnedá', '#8D5B3A'], ['zelena', 'Zelená', '#7A9A4A'], ['oranzova', 'Oranžová', '#E9934A'], ['cervena', 'Červenkastá (po cvikle?)', '#B5443E'], ['krv', 'S krvou', '#9E1B1B'], ['cierna', 'Čierna / dechtovitá', '#2B2321'], ['biela', 'Biela / sivá / veľmi bledá', '#E6E1D6']];
const FLAGS = [['zapcha', 'Zápcha / tlačenie'], ['hnacka', 'Hnačka'], ['nadutie', 'Nadúvanie'], ['bolest', 'Bolesti brucha'], ['hlien', 'Hlien'], ['nestravene', 'Nestrávené kúsky'], ['vracanie', 'Vracanie']];
const URGENT_COLORS = new Set(['krv', 'cierna', 'biela']);

function alertFor(r) {
  if (r.color === 'biela') return 'Biela, sivá alebo veľmi bledá stolica môže signalizovať ochorenie pečene či žlčových ciest – kontaktujte lekára ešte dnes.';
  if (r.color === 'krv') return 'Krv v stolici – kontaktujte lekára.';
  if (r.color === 'cierna') return 'Čierna dechtovitá stolica (ak nejde o čučoriedky, cviklu či železo) – kontaktujte lekára.';
  if ((r.flags || []).includes('vracanie') && (r.flags || []).includes('hnacka')) return 'Hnačka s vracaním – sledujte príznaky dehydratácie (menej mokrých plienok, apatia) a kontaktujte lekára.';
  return null;
}

function form(date, existing = null) {
  const r = existing || { date, time: nowTime(), flags: [] };
  const fl = new Set(r.flags || []);
  openSheet({
    title: existing ? 'Upraviť záznam' : 'Záznam stolice / trávenia',
    body: `<div class="grid2"><label class="f"><span>Dátum</span><input class="in" type="date" name="date" value="${esc(r.date)}"></label><label class="f"><span>Čas</span><input class="in" type="time" name="time" value="${esc(r.time || '')}"></label></div>
      <label class="f"><span>Konzistencia</span></label><div class="toggles" data-one="cons">${CONS.map(([v, l]) => `<button type="button" class="chip ${r.consistency === v ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>
      <label class="f" style="margin-top:12px"><span>Farba</span></label><div class="toggles" data-one="color">${COLORS.map(([v, l, c]) => `<button type="button" class="chip ${r.color === v ? 'on' : ''}" data-v="${v}"><span class="dot" style="background:${c};border:1px solid #0002"></span>${l}</button>`).join('')}</div>
      <label class="f" style="margin-top:12px"><span>Ďalšie pozorovania</span></label><div class="toggles" data-multi>${FLAGS.map(([v, l]) => `<button type="button" class="chip ${fl.has(v) ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>
      <div class="card danger hidden" data-alert style="margin-top:12px"></div>
      <label class="f" style="margin-top:12px"><span>Poznámka</span><textarea class="in" name="note">${esc(r.note || '')}</textarea></label>
      <p class="small muted">${esc(DIGESTION_INFO.disclaimer)}</p>`,
    foot: `${existing ? `<button class="btn light" data-del aria-label="Vymazať">${icon('trash', 20)}</button>` : ''}<button class="btn block" data-save>Uložiť</button>`,
    onMount: (api) => {
      const read = () => ({
        consistency: (api.el.querySelector('[data-one=cons] .on') || {}).dataset?.v || null,
        color: (api.el.querySelector('[data-one=color] .on') || {}).dataset?.v || null,
        flags: [...api.el.querySelectorAll('[data-multi] .on')].map((b) => b.dataset.v),
      });
      const upd = () => { const a = alertFor(read()); const el = api.el.querySelector('[data-alert]'); el.classList.toggle('hidden', !a); el.innerHTML = a ? `<b>⚠️ ${esc(a)}</b>` : ''; };
      api.el.querySelectorAll('[data-one]').forEach((g) => g.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; const was = b.classList.contains('on'); g.querySelectorAll('.chip').forEach((c) => c.classList.remove('on')); if (!was) b.classList.add('on'); upd(); }));
      api.el.querySelector('[data-multi]').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) { b.classList.toggle('on'); upd(); } });
      upd();
      api.el.querySelector('[data-save]').addEventListener('click', async () => {
        const v = read();
        await saveRec('digestion', { ...r, ...v, date: api.el.querySelector('[name=date]').value, time: api.el.querySelector('[name=time]').value, note: api.el.querySelector('[name=note]').value });
        api.close(); toast('Záznam uložený'); refresh();
      });
      const del = api.el.querySelector('[data-del]');
      if (del) del.addEventListener('click', async () => { if (await confirmSheet('Vymazať záznam?', 'Záznam sa odstráni.', 'Vymazať', true)) { await delRec('digestion', existing.id); api.close(); toast('Vymazané'); refresh(); } });
    },
  });
}

export function render(params) {
  const date = params.d || today();
  const recs = byDate('digestion', date);
  const freq = [];
  for (let i = 13; i >= 0; i--) { const d = addDays(date, -i); freq.push({ label: fmtShort(d), value: byDate('digestion', d).length }); }
  const recentAlerts = S.digestion.filter((r) => r.date >= addDays(today(), -3) && alertFor(r));
  return {
    title: 'Trávenie', sub: fmtDate(date, { dow: true }),
    html: `
      ${recentAlerts.length ? `<div class="card danger"><h3>⚠️ Upozornenie</h3>${recentAlerts.map((r) => `<p>${fmtDate(r.date, { year: false })}: ${esc(alertFor(r))}</p>`).join('')}</div>` : ''}
      <div class="day-nav"><button class="icon-btn" data-act="day" data-d="${addDays(date, -1)}" aria-label="Predchádzajúci deň">${icon('left')}</button>
        <div class="d"><b>${date === today() ? 'Dnes' : fmtDate(date, { year: false })}</b><span class="small muted">frekvencia: ${recs.length}×</span></div>
        <button class="icon-btn" data-act="day" data-d="${addDays(date, 1)}" aria-label="Nasledujúci deň">${icon('right')}</button></div>
      <button class="btn block" data-act="add" style="margin-bottom:14px">${icon('plus')} Zaznamenať stolicu / pozorovanie</button>
      ${recs.length ? `<div class="list">${recs.map((r) => { const c = COLORS.find((x) => x[0] === r.color); return `<button class="li" data-act="edit" data-id="${r.id}"><span class="ic" style="background:${c ? c[2] + '55' : 'var(--beige)'}">💩</span><span class="txt"><span class="t">${esc(r.time || '')} · ${esc((CONS.find((x) => x[0] === r.consistency) || [0, '—'])[1])}</span><span class="s">${esc(c ? c[1] : '')}${(r.flags || []).length ? ' · ' + esc(r.flags.map((f) => FLAGS.find((x) => x[0] === f)[1]).join(', ')) : ''}</span></span>${URGENT_COLORS.has(r.color) ? '<span class="badge b-red">lekár</span>' : ''}</button>`; }).join('')}</div>` : '<div class="card empty small">Žiadny záznam v tento deň.</div>'}
      <div class="card"><h3>Frekvencia stolice (14 dní)</h3>${barChart(freq, { color: '#8D5B3A', unit: '×', height: 140 })}</div>
      <div class="card tint-mint"><h3>Prirodzené zmeny po príkrmoch</h3><ul>${DIGESTION_INFO.normal.map((t) => `<li class="small">${esc(t)}</li>`).join('')}</ul><p class="small"><b>Tvrdšia stolica:</b> ${esc(DIGESTION_INFO.constipation)}</p></div>
      <div class="card"><h3>Kedy kontaktovať pediatra</h3>${DIGESTION_INFO.warn.map((w) => `<div class="warn-line ${w.u === 'urgent' ? 'high' : 'mid'}"><span>${w.u === 'urgent' ? '🚩' : '⚠️'}</span><span><b>${esc(w.t)}</b> – ${esc(w.d)}</span></div>`).join('')}
        <p class="small muted">${esc(DIGESTION_INFO.disclaimer)}</p><div class="row wrap">${srcLinks(DIGESTION_INFO.src)}</div></div>`,
    actions: {
      day: (el) => { location.hash = '#/digestion?d=' + el.dataset.d; },
      add: () => form(date),
      edit: (el) => form(date, S.digestion.find((r) => r.id === el.dataset.id)),
    },
  };
}
