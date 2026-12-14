import { S, saveRec, delRec, saveKV } from '../store.js';
import { zScore, percentile, curves, INDICATORS, interpretZ } from '../growth.js';
import { GROWTH_INFO } from '../data/content.js';
import { icon, srcLinks, openSheet, toast, confirmSheet, growthChart } from '../ui.js';
import { today, fmtDate, num, esc, parseNum, ageMonthsDecimal, ageText } from '../util.js';
import { refresh } from '../nav.js';

let ind = 'wfa';
const SHORT = { wfa: 'Hmotnosť / vek', lfa: 'Dĺžka / vek', hcfa: 'Hlava / vek', wfl: 'Hmotnosť / dĺžka' };

function zCell(z) {
  if (z == null) return '—';
  const p = percentile(z);
  const cls = Math.abs(z) > 2 ? 'b-orange' : 'b-green';
  return `<span class="badge ${cls}">P${p < 1 ? '<1' : p > 99 ? '>99' : num(p, 0)} · Z ${num(z, 2)}</span>`;
}

function form(existing = null) {
  const r = existing || { date: today() };
  openSheet({
    title: existing ? 'Upraviť meranie' : 'Nové meranie',
    body: `<label class="f"><span>Dátum merania *</span><input class="in" type="date" name="date" value="${esc(r.date)}" max="${today()}"></label>
      <label class="f"><span>Hmotnosť (kg)</span><input class="in" inputmode="decimal" name="weight" value="${esc(r.weight ?? '')}" placeholder="napr. 7,45"></label>
      <label class="f"><span>Dĺžka (cm) – poležiačky</span><input class="in" inputmode="decimal" name="length" value="${esc(r.length ?? '')}" placeholder="napr. 67,5"></label>
      <label class="f"><span>Obvod hlavy (cm)</span><input class="in" inputmode="decimal" name="head" value="${esc(r.head ?? '')}" placeholder="napr. 43,2"></label>
      <p class="small muted">Vyplňte aspoň jednu hodnotu. Najpresnejšie sú merania z poradne.</p>`,
    foot: `${existing ? `<button class="btn light" data-del aria-label="Vymazať">${icon('trash', 20)}</button>` : ''}<button class="btn block" data-save>Uložiť meranie</button>`,
    onMount: (api) => {
      api.el.querySelector('[data-save]').addEventListener('click', async () => {
        const v = (n) => api.el.querySelector(`[name=${n}]`).value;
        const weight = parseNum(v('weight')), length = parseNum(v('length')), head = parseNum(v('head'));
        if (!v('date')) { toast('Zadajte dátum'); return; }
        if (v('date') < S.profile.birthDate) { toast('Dátum je pred narodením'); return; }
        if (v('date') > today()) { toast('Dátum merania je v budúcnosti'); return; }
        if (weight == null && length == null && head == null) { toast('Zadajte aspoň jednu hodnotu'); return; }
        if ((weight != null && (weight < 1 || weight > 30)) || (length != null && (length < 40 || length > 120)) || (head != null && (head < 28 || head > 60))) { toast('Hodnota mimo realistického rozsahu – skontrolujte jednotky'); return; }
        await saveRec('growth', { ...r, date: v('date'), weight, length, head });
        api.close(); toast('Meranie uložené'); refresh();
      });
      const del = api.el.querySelector('[data-del]');
      if (del) del.addEventListener('click', async () => { if (await confirmSheet('Vymazať meranie?', 'Meranie sa odstráni.', 'Vymazať', true)) { await delRec('growth', existing.id); api.close(); toast('Vymazané'); refresh(); } });
    },
  });
}

export function render() {
  const p = S.profile;
  const ms = [...S.growth].sort((a, b) => (a.date < b.date ? -1 : 1));
  const sexCard = !p.sex ? `<div class="card warn"><h3>Doplňte pohlavie dieťaťa</h3><p class="small">Rastové štandardy WHO sú odlišné pre dievčatá a chlapcov. Údaj nebol zadaný, preto ho aplikácia neodhaduje.</p>
    <div class="grid2"><button class="btn light" data-act="sex" data-v="F">👧 Dievča</button><button class="btn light" data-act="sex" data-v="M">👦 Chlapec</button></div></div>` : '';
  let chart = '';
  if (p.sex) {
    const meta = INDICATORS[ind];
    const maxAge = Math.max(12, Math.ceil(ageMonthsDecimal(p.birthDate, today()) + 2));
    let pts, cv;
    if (meta.x === 'age') {
      const xTo = Math.min(ind === 'lfa' ? 24 : 36, maxAge);
      cv = curves(p.sex, ind, 0, xTo, 0.5);
      pts = ms.filter((m) => m[meta.field] != null).map((m) => { const a = ageMonthsDecimal(p.birthDate, m.date); const z = zScore(p.sex, ind, a, m[meta.field]); return [a, m[meta.field], `${fmtDate(m.date, { year: false })}: ${num(m[meta.field], 2)} ${meta.unit}${z != null ? ` · P${num(percentile(z), 0)}` : ''}`]; }).filter((x) => x[0] <= xTo);
      chart = growthChart(cv, pts, { xLabel: 'mes.', unit: meta.label.split(' ')[0], xFrom: 0, xTo });
    } else {
      const lens = ms.filter((m) => m.length && m.weight).map((m) => m.length);
      const xFrom = Math.max(45, Math.floor((Math.min(...lens, 60) - 5) / 5) * 5), xTo = Math.min(110, Math.ceil((Math.max(...lens, 75) + 5) / 5) * 5);
      cv = curves(p.sex, 'wfl', xFrom, xTo, 0.5);
      pts = ms.filter((m) => m.length && m.weight).map((m) => [m.length, m.weight, `${fmtDate(m.date, { year: false })}: ${num(m.weight, 2)} kg pri ${num(m.length, 1)} cm`]);
      chart = growthChart(cv, pts, { xLabel: 'cm', unit: 'Hmotnosť', xFrom, xTo });
    }
  }
  return {
    title: 'Rast', sub: `Vek ${ageText(p.birthDate, today())}`,
    html: `${sexCard}
      <button class="btn block" data-act="add" style="margin-bottom:14px">${icon('plus')} Pridať meranie</button>
      ${p.sex ? `<div class="card"><div class="seg grid" style="margin-bottom:10px">${Object.entries(INDICATORS).map(([k, v]) => `<button class="${k === ind ? 'on' : ''}" data-act="ind" data-v="${k}" style="font-size:14px">${esc(SHORT[k] || v.label)}</button>`).join('')}</div>
        <h3>${esc(INDICATORS[ind].label)} (WHO ${p.sex === 'F' ? 'dievčatá' : 'chlapci'})</h3>${chart}
        ${ms.length < 2 ? '<p class="small muted">Na posúdenie vývoja krivky sú potrebné aspoň 2 merania.</p>' : ''}</div>` : ''}
      <div class="section-title"><h2>Merania</h2></div>
      ${ms.length ? `<div class="list">${ms.slice().reverse().map((m) => {
        const a = ageMonthsDecimal(p.birthDate, m.date);
        const z = (i, v) => (p.sex && v != null ? zScore(p.sex, i, a, Number(v)) : null);
        const zwfl = p.sex && m.weight && m.length ? zScore(p.sex, 'wfl', m.length, m.weight) : null;
        return `<button class="li" data-act="edit" data-id="${m.id}"><span class="ic">📏</span><span class="txt"><span class="t">${fmtDate(m.date)} · ${esc(ageText(p.birthDate, m.date))}</span>
          <span class="s">${m.weight != null ? `${num(m.weight, 3)} kg ${zCell(z('wfa', m.weight))}<br>` : ''}${m.length != null ? `${num(m.length, 1)} cm ${zCell(z('lfa', m.length))}<br>` : ''}${m.head != null ? `hlava ${num(m.head, 1)} cm ${zCell(z('hcfa', m.head))}<br>` : ''}${zwfl != null ? `hmotnosť/dĺžka ${zCell(zwfl)}` : ''}</span>
          ${[z('wfa', m.weight), z('lfa', m.length), z('hcfa', m.head), zwfl].some((x) => x != null && Math.abs(x) > 2) ? `<span class="small" style="color:#8E4F0E">${esc(interpretZ([z('wfa', m.weight), z('lfa', m.length), z('hcfa', m.head), zwfl].find((x) => x != null && Math.abs(x) > 2)))}</span>` : ''}</span></button>`;
      }).join('')}</div>` : '<div class="card empty small">Zatiaľ žiadne meranie.</div>'}
      <div class="card tint-sky"><h3>Ako čítať rastové grafy</h3><ul>${GROWTH_INFO.map((t) => `<li class="small" style="margin-bottom:6px">${esc(t)}</li>`).join('')}</ul><div class="row wrap">${srcLinks(['WHO_MGRS2006', 'WHO_GROWTH_TR2006'])}</div></div>`,
    actions: {
      add: () => form(),
      edit: (el) => form(S.growth.find((m) => m.id === el.dataset.id)),
      ind: (el) => { ind = el.dataset.v; refresh(); },
      sex: async (el) => { await saveKV('profile', { ...S.profile, sex: el.dataset.v }); toast('Uložené'); refresh(); },
    },
  };
}
