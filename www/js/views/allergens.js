import { S, ctx, schedule, saveKV, saveRec, delRec } from '../store.js';
import { allergenStatus, plannedDateOf } from '../plan.js';
import { getFood } from '../nutrition.js';
import { ALLERGENS, ALLERGEN_STATUSES, ALLERGY_GENERAL, REACTION_SIGNS, ANAPHYLAXIS_STEPS } from '../data/content.js';
import { icon, srcLinks, evBadge, rec, openSheet, toast, confirmSheet } from '../ui.js';
import { esc, fmtDate, today, nowTime, parseNum, num, diffDays } from '../util.js';
import { emergencyCard, foodEmoji } from './common.js';
import { SYMPTOMS, showAnaphylaxis } from './diary.js';
import { refresh, go } from '../nav.js';

const CLS = { none: 'b-gray', planned: 'b-blue', first: 'b-yellow', tolerated: 'b-green', repeated: 'b-green', suspected: 'b-orange', confirmed: 'b-red' };

function effectiveStatus(c, a, sched) {
  let st = allergenStatus(c, a.id);
  if (st === 'none') {
    const planned = a.foods.map((id) => plannedDateOf(sched, id)).filter((d) => d && d >= c.today).sort()[0];
    if (planned) return { st: 'planned', date: planned };
  }
  return { st };
}
function label(st) { return (ALLERGEN_STATUSES.find((s) => s.id === st) || {}).label || st; }

export function renderList() {
  const c = ctx(); const sched = schedule();
  const hr = S.profile.highRisk || {};
  const high = hr.eczema || hr.foodAllergy || hr.priorReaction;
  return {
    title: 'Alergény', sub: 'Register a bezpečné zavádzanie',
    html: `${emergencyCard()}
      ${high && !S.profile.doctorCleared ? `<div class="card warn"><h3>⚠️ Zvýšené riziko alergie</h3><p class="small">V profile je uvedený ťažký ekzém, známa alergia alebo predchádzajúca reakcia. Rizikové alergény plán nezaradí, kým nepotvrdíte individuálne posúdenie pediatrom alebo alergológom.</p><button class="btn small block" data-act="go" data-href="settings">Upraviť v profile</button></div>` : ''}
      <div class="list">${ALLERGENS.map((a) => {
        const { st, date } = effectiveStatus(c, a, sched);
        const logs = S.allergenLog.filter((l) => l.allergenId === a.id).length;
        return `<button class="li" data-act="go" data-href="allergen/${a.id}"><span class="ic">${a.icon}</span><span class="txt"><span class="t">${esc(a.name)}</span><span class="s"><span class="badge ${CLS[st]}">${esc(label(st))}</span> ${date ? fmtDate(date, { year: false }) : ''} ${logs ? `· ${logs} záznamov` : ''}</span></span>${icon('chev')}</button>`;
      }).join('')}</div>
      ${historyCard()}
      <div class="card"><h3>Všeobecné pravidlá</h3>${ALLERGY_GENERAL.map((r) => rec(r.text, r.ev, r.src)).join('')}</div>
      <div class="card"><h3>Ako spoznať reakciu</h3>
        <p><b>Mierne až stredné príznaky</b> (zvyčajne do 2 hodín):</p><ul>${REACTION_SIGNS.mild.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        <p><b style="color:#9A2A22">Závažné – anafylaxia, volajte 112 / 155:</b></p><ul>${REACTION_SIGNS.severe.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        <p class="small">${esc(REACTION_SIGNS.delayed)}</p><div class="row wrap">${srcLinks(REACTION_SIGNS.src)}</div></div>
      <div class="card danger"><h3>Postup pri anafylaxii</h3>${ANAPHYLAXIS_STEPS.map((s, i) => `<div class="step"><span class="n">${i + 1}</span><div>${esc(s)}</div></div>`).join('')}<div class="row wrap">${srcLinks(['EAACI2022_ANA'])}</div></div>`,
  };
}

function historyCard() {
  const logs = [...S.allergenLog].sort((a, b) => ((a.date + (a.time || '')) < (b.date + (b.time || '')) ? -1 : 1));
  if (!logs.length) return '';
  const first = logs[0].date, last = logs[logs.length - 1].date;
  const span = Math.max(1, diffDays(first, last));
  const W = 340, rowH = 26, padL = 92;
  const rows = ALLERGENS.filter((a) => logs.some((l) => l.allergenId === a.id));
  let svg = `<svg viewBox="0 0 ${W} ${rows.length * rowH + 26}" role="img" aria-label="História zavádzania alergénov">`;
  rows.forEach((a, i) => {
    const y = i * rowH + 14;
    svg += `<text x="0" y="${y + 4}" font-size="12" fill="#3B3431">${a.icon} ${esc(a.name)}</text><line x1="${padL}" x2="${W - 8}" y1="${y}" y2="${y}" stroke="#F0E7DB"/>`;
    logs.filter((l) => l.allergenId === a.id).forEach((l) => {
      const x = padL + (diffDays(first, l.date) / span) * (W - padL - 16);
      const bad = l.severity && l.severity !== 'none';
      svg += bad ? `<path d="M${x - 6} ${y - 6}L${x + 6} ${y + 6}M${x + 6} ${y - 6}L${x - 6} ${y + 6}" stroke="#D2463B" stroke-width="3" stroke-linecap="round"/>` : `<circle cx="${x}" cy="${y}" r="6" fill="#4F9A6A" stroke="#fff" stroke-width="2"/>`;
      svg += `<rect x="${x - 12}" y="${y - 12}" width="24" height="24" fill="transparent" data-tip="${esc(`${a.name} ${fmtDate(l.date, { year: false })}: ${bad ? 'reakcia (' + (l.severity === 'severe' ? 'závažná' : 'mierna') + ')' : 'bez reakcie'}`)}" data-tx="${x}" data-ty="${y}"/>`;
    });
  });
  svg += `<text x="${padL}" y="${rows.length * rowH + 22}" font-size="11" fill="#8A7F78">${fmtDate(first, { year: false })}</text><text x="${W - 8}" y="${rows.length * rowH + 22}" font-size="11" fill="#8A7F78" text-anchor="end">${fmtDate(last, { year: false })}</text></svg>`;
  return `<div class="card"><h3>História zavádzania</h3><div class="chart chart-box" data-chart>${svg}</div><div class="legend"><span><i style="background:#4F9A6A"></i>podanie bez reakcie</span><span style="color:#9A2A22">✕ reakcia</span></div></div>`;
}

export function renderDetail(params) {
  const a = ALLERGENS.find((x) => x.id === params.id);
  if (!a) return { title: 'Alergén', back: true, html: 'Nenájdené' };
  const c = ctx(); const sched = schedule();
  const { st, date } = effectiveStatus(c, a, sched);
  const manual = (S.allergenStatus || {})[a.id];
  const logs = S.allergenLog.filter((l) => l.allergenId === a.id).sort((x, y) => ((x.date + (x.time || '')) < (y.date + (y.time || '')) ? 1 : -1));
  const blocked = st === 'suspected' || st === 'confirmed';
  return {
    title: `${a.icon} ${a.name}`, back: true,
    html: `
      <div class="card ${blocked ? 'warn' : 'tint-mint'}"><div class="row"><div style="flex:1"><div class="small muted">Stav</div><h3>${esc(label(st))}</h3>${date ? `<div class="small">Naplánované: ${fmtDate(date)}</div>` : ''}${manual && manual.manual ? `<div class="small muted">Nastavené ručne ${manual.date ? fmtDate(manual.date) : ''}${manual.note ? ' – ' + esc(manual.note) : ''}</div>` : '<div class="small muted">Stav sa odvodzuje zo záznamov</div>'}</div>
        <button class="btn small light" data-act="set-status">Zmeniť</button></div>
        ${blocked ? '<p class="small"><b>Potravinu znova nepodávajte bez konzultácie s lekárom.</b> Plán ju automaticky vynecháva.</p>' : ''}</div>
      <button class="btn block" data-act="add-log" style="margin-bottom:14px">${icon('plus')} Zaznamenať podanie</button>
      <div class="card"><h3>Postup zavádzania</h3>
        <div class="kv"><span>Vhodné obdobie</span></div><p>${esc(a.when)}</p>
        <div class="kv"><span>Bezpečná forma</span></div><p>${esc(a.form)}</p>
        <div class="kv"><span>Príprava</span></div><p>${esc(a.prep)}</p>
        <div class="kv"><span>Počiatočné množstvo</span></div><p>${esc(a.start)}</p>
        <div class="kv"><span>Sledovanie reakcií</span></div><p>Podajte dopoludnia, keď je dieťa zdravé, a sledujte ho aspoň 2 hodiny. Zapíšte čas, množstvo a prípadné príznaky.</p>
        <div class="kv"><span>Pravidelné zaraďovanie</span></div><p>${esc(a.regular)}</p>
        <div class="kv"><span>Rizikové faktory</span></div><p>Ťažký ekzém, už diagnostikovaná potravinová alergia (napr. na vajce), predchádzajúca reakcia. V takom prípade najprv individuálne posúdenie pediatrom/alergológom.</p>
        <div class="kv"><span>Kedy kontaktovať lekára</span></div><p>Pri akejkoľvek reakcii (žihľavka, opuch, vracanie). Pri ťažkostiach s dýchaním, opuchu jazyka, ochabnutosti okamžite 112 / 155.</p>
        <div class="row wrap" style="margin-top:8px">${evBadge(a.ev)}${srcLinks(a.src)}</div><p class="small muted">${esc(a.evNote)}</p></div>
      <div class="card"><h3>Potraviny s týmto alergénom</h3><div class="row wrap" style="gap:6px;margin-top:8px">${a.foods.map(getFood).filter(Boolean).map((f) => `<button class="chip" data-act="go" data-href="food/${f.id}">${foodEmoji(f)} ${esc(f.name)}</button>`).join('')}</div></div>
      <div class="section-title"><h2>Záznamy (${logs.length})</h2></div>
      ${logs.length ? `<div class="list">${logs.map((l) => `<button class="li" data-act="edit-log" data-id="${l.id}"><span class="ic">${l.severity && l.severity !== 'none' ? '⚠️' : '✅'}</span><span class="txt"><span class="t">${fmtDate(l.date)} ${esc(l.time || '')}</span><span class="s">${l.amount != null ? num(l.amount, 0) + ' g · ' : ''}${esc(l.prep || '')}${l.symptoms && l.symptoms.length ? ' · ' + esc(l.symptoms.join(', ')) : ' · bez príznakov'}</span></span>${icon('chev')}</button>`).join('')}</div>` : '<div class="card empty small">Zatiaľ žiadny záznam. Podanie môžete zapísať aj cez denník – uloží sa sem automaticky.</div>'}`,
    actions: {
      'add-log': () => logForm(a),
      'edit-log': (el) => logForm(a, S.allergenLog.find((l) => l.id === el.dataset.id)),
      'set-status': () => statusForm(a),
    },
  };
}

function statusForm(a) {
  const cur = (S.allergenStatus || {})[a.id] || {};
  openSheet({
    title: `Stav: ${a.name}`,
    body: `<p class="small">Bežne sa stav odvodzuje zo záznamov automaticky. Ručné nastavenie použite napr. pri lekárskej diagnóze.</p>
      <div class="list">${ALLERGEN_STATUSES.map((s) => `<button class="li" data-st="${s.id}"><span class="txt"><span class="t">${esc(s.label)}</span></span>${cur.manual && cur.status === s.id ? icon('check') : ''}</button>`).join('')}
      <button class="li" data-st="auto"><span class="txt"><span class="t">Automaticky podľa záznamov</span></span>${!cur.manual ? icon('check') : ''}</button></div>
      <label class="f"><span>Poznámka (napr. kto a kedy diagnostikoval)</span><input class="in" name="note" value="${esc(cur.note || '')}"></label>`,
    onMount: (api) => api.el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-st]'); if (!b) return;
      const note = api.el.querySelector('[name=note]').value;
      if (b.dataset.st === 'confirmed' && !note.trim()) { toast('Pri potvrdenej alergii uveďte poznámku o lekárskej diagnóze'); return; }
      const all = { ...(S.allergenStatus || {}) };
      if (b.dataset.st === 'auto') delete all[a.id];
      else all[a.id] = { status: b.dataset.st, manual: true, note, date: today() };
      await saveKV('allergenStatus', all);
      api.close(); toast('Stav uložený'); refresh();
    }),
  });
}

function logForm(a, existing = null) {
  const l = existing || {};
  const sym = new Set(l.symptoms || []);
  openSheet({
    title: existing ? 'Upraviť záznam alergénu' : `Podanie: ${a.name}`,
    body: `<div class="grid2"><label class="f"><span>Dátum</span><input class="in" type="date" name="date" value="${esc(l.date || today())}"></label><label class="f"><span>Čas</span><input class="in" type="time" name="time" value="${esc(l.time || nowTime())}"></label></div>
      <label class="f"><span>Potravina</span><select class="in" name="foodId">${a.foods.map(getFood).filter(Boolean).map((f) => `<option value="${f.id}" ${l.foodId === f.id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>
      <div class="grid2"><label class="f"><span>Množstvo (g)</span><input class="in" inputmode="decimal" name="amount" value="${esc(l.amount ?? '')}"></label><label class="f"><span>Nástup príznakov (min)</span><input class="in" inputmode="numeric" name="onset" value="${esc(l.onset ?? '')}"></label></div>
      <label class="f"><span>Spôsob prípravy</span><input class="in" name="prep" value="${esc(l.prep || a.prep)}"></label>
      <label class="f"><span>Príznaky</span></label><div class="toggles" data-sym>${SYMPTOMS.map((s) => `<button type="button" class="chip ${sym.has(s) ? 'on' : ''}" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <label class="f" style="margin-top:12px"><span>Závažnosť</span><select class="in" name="severity"><option value="none">Bez reakcie</option><option value="mild" ${l.severity === 'mild' ? 'selected' : ''}>Mierna</option><option value="severe" ${l.severity === 'severe' ? 'selected' : ''}>Závažná</option></select></label>
      <label class="f"><span>Priebeh reakcie</span><input class="in" name="course" value="${esc(l.course || '')}"></label>
      <label class="f"><span>Poznámka rodiča</span><textarea class="in" name="note">${esc(l.note || '')}</textarea></label>`,
    foot: `${existing ? `<button class="btn light" data-del aria-label="Vymazať">${icon('trash', 20)}</button>` : ''}<button class="btn block" data-save>Uložiť</button>`,
    onMount: (api) => {
      api.el.querySelector('[data-sym]').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) { b.classList.toggle('on'); const sel = api.el.querySelector('[name=severity]'); if (sel.value === 'none' && api.el.querySelectorAll('[data-sym] .chip.on').length) sel.value = 'mild'; } });
      api.el.querySelector('[data-save]').addEventListener('click', async () => {
        const v = (n) => api.el.querySelector(`[name=${n}]`).value;
        const symptoms = [...api.el.querySelectorAll('[data-sym] .chip.on')].map((b) => b.dataset.v);
        const severity = v('severity');
        await saveRec('allergenLog', { ...l, allergenId: a.id, foodId: v('foodId'), date: v('date'), time: v('time'), amount: parseNum(v('amount')), onset: parseNum(v('onset')), prep: v('prep'), symptoms, severity, course: v('course'), note: v('note') });
        api.close(); toast('Záznam uložený'); refresh();
        if (severity === 'severe' || symptoms.some((s) => ['Ťažkosti s dýchaním', 'Opuch jazyka', 'Bledosť, ochabnutosť'].includes(s))) showAnaphylaxis();
      });
      const del = api.el.querySelector('[data-del]');
      if (del) del.addEventListener('click', async () => {
        if (!(await confirmSheet('Vymazať záznam?', 'Záznam sa odstráni z registra.', 'Vymazať', true))) return;
        await delRec('allergenLog', existing.id); api.close(); toast('Vymazané'); refresh();
      });
    },
  });
}
void go;
