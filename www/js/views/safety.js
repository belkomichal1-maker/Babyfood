import { S, saveKV } from '../store.js';
import { CHOKING, FIRST_AID, UNSAFE, METHODS, READINESS } from '../data/content.js';
import { icon, srcLinks, evBadge, rec, prepIllustration, toast, ILL } from '../ui.js';
import { esc, today, fmtDate, ageText, ageMonthsDecimal, addDays, addMonths } from '../util.js';
import { emergencyCard } from './common.js';
import { refresh, go } from '../nav.js';

export function render() {
  return {
    title: 'Bezpečnosť', sub: 'Dusenie, príprava jedla, prvá pomoc',
    html: `${emergencyCard()}
      <button class="btn danger block" data-act="go" data-href="firstaid" style="margin-bottom:14px">🆘 Prvá pomoc pri dusení dojčaťa</button>
      <div class="card"><h3>Dávenie vs. dusenie</h3>
        <div class="grid2" style="margin-top:10px"><div class="compare-card" style="background:var(--mint)"><b>Dávenie (gagging)</b><ul style="padding-left:18px;margin:6px 0">${CHOKING.gagVsChoke.gag.map((t) => `<li class="small">${esc(t)}</li>`).join('')}</ul></div>
        <div class="compare-card" style="background:var(--red-bg)"><b>Dusenie (choking)</b><ul style="padding-left:18px;margin:6px 0">${CHOKING.gagVsChoke.choke.map((t) => `<li class="small">${esc(t)}</li>`).join('')}</ul></div></div></div>
      <div class="card"><h3>Bezpečné jedenie</h3><ul>${CHOKING.rules.map((r) => `<li style="margin-bottom:6px">${esc(r)}</li>`).join('')}</ul><div class="row wrap">${evBadge('consensus')}${srcLinks(CHOKING.src)}</div></div>
      <div class="section-title"><h2>Správna a nesprávna príprava</h2></div>
      ${CHOKING.items.map((it) => `<div class="card"><h3>${esc(it.name)}</h3><div class="ill-pair">
        <div class="ill bad">${prepIllustration(it.svg, false)}<div class="lbl">✕ Nesprávne</div><div class="small">${esc(it.bad)}</div></div>
        <div class="ill good">${prepIllustration(it.svg, true)}<div class="lbl">✓ Správne</div><div class="small">${esc(it.good)}</div></div></div></div>`).join('')}
      <div class="grid2"><button class="btn light" data-act="go" data-href="unsafe">🚫 Nevhodné potraviny</button><button class="btn light" data-act="go" data-href="methods">🥄 Spôsoby príkrmov</button></div>`,
  };
}

export function renderFirstAid() {
  return {
    title: 'Prvá pomoc', back: true, sub: 'Dusenie dojčaťa (do 1 roka)',
    html: `<div class="emergency" style="margin-bottom:14px"><a class="btn danger" href="tel:112">${icon('phone')} 112</a><a class="btn danger" href="tel:155">${icon('phone')} 155</a></div>
      <div class="card warn small">${esc(FIRST_AID.intro)}</div>
      <div class="card tint-mint"><b>Účinný kašeľ</b><p class="small">${esc(FIRST_AID.effective)}</p></div>
      <div class="card">${FIRST_AID.steps.map((s, i) => `<div class="step"><span class="n">${i + 1}</span><div><b>${esc(s.t)}</b><p class="small">${esc(s.d)}</p></div></div>`).join('')}
      <div class="row wrap">${evBadge('consensus')}${srcLinks(FIRST_AID.src)}</div></div>`,
  };
}

export function renderUnsafe() {
  return {
    title: 'Nevhodné potraviny', back: true,
    html: `<div class="card tint-sky small">Rozlišujeme <b>nevhodnú potravinu</b> (do určitého veku sa nepodáva vôbec) a <b>nevhodnú formu</b> (potravina je vhodná, ale nie v tejto úprave).</div>
      ${UNSAFE.map((u) => `<div class="card"><div class="row"><h3 style="flex:1">${esc(u.name)}</h3><span class="badge ${u.kind === 'food' ? 'b-red' : 'b-orange'}">${u.kind === 'food' ? 'nevhodná potravina' : 'nevhodná forma'}</span></div>
        <p class="small"><b>Obmedzenie:</b> ${esc(u.age)}</p><p>${esc(u.why)}</p><div class="row wrap">${evBadge(u.ev)}${srcLinks(u.src)}</div></div>`).join('')}`,
  };
}

export function renderMethods() {
  const cur = S.profile.method || 'combo';
  return {
    title: 'Spôsoby zavádzania', back: true,
    html: `<div class="card"><h3>Váš spôsob</h3><div class="seg" style="margin-top:10px">${Object.entries(METHODS).filter(([k]) => k !== 'compare').map(([k, m]) => `<button class="${k === cur ? 'on' : ''}" data-act="method" data-v="${k}">${m.icon} ${k === 'combo' ? 'Kombinovaný' : k === 'blw' ? 'BLW' : 'Lyžička'}</button>`).join('')}</div>
      <p class="small" style="margin-top:8px">${esc(METHODS[cur].desc)} Spôsob môžete kedykoľvek zmeniť – plán upraví odporúčanú konzistenciu a spôsob podávania.</p></div>
      ${METHODS.compare.map((r) => `<div class="card"><div class="row"><h3 style="flex:1">${esc(r.k)}</h3>${evBadge(r.ev)}</div>
        <div class="compare-card"><div class="m">🥄 Lyžičkou</div><div class="small">${esc(r.spoon)}</div><div class="m">✋ BLW</div><div class="small">${esc(r.blw)}</div><div class="m">🤝 Kombinovaný</div><div class="small">${esc(r.combo)}</div></div>
        <div class="row wrap" style="margin-top:6px">${srcLinks(r.src)}</div></div>`).join('')}`,
    actions: { method: async (el) => { await saveKV('profile', { ...S.profile, method: el.dataset.v }); toast('Spôsob uložený'); refresh(); } },
  };
}

export function renderReadiness() {
  const p = S.profile;
  const r = p.readiness || {};
  const all = READINESS.items.every((i) => r[i.id]);
  const t = today();
  const ageM = ageMonthsDecimal(p.birthDate, t);
  const weeksOld = Math.floor((ageM * 30.4375) / 7);
  const sixM = addMonths(p.birthDate, 6); // orientačne 6. mesiac (WHO)
  const defStart = p.startDate || (t > sixM ? t : sixM);
  return {
    title: 'Pripravenosť', back: true, sub: `Vek: ${ageText(p.birthDate, t)} (${weeksOld} týždňov)`,
    html: `<div class="card tint-butter"><div class="row"><div style="width:90px;flex:none">${ILL.bear}</div><p class="small">Príkrmy nezačínajú podľa kalendára, ale podľa vývoja dieťaťa. Všetky znaky sa zvyčajne objavia spoločne okolo 6. mesiaca.</p></div></div>
      ${weeksOld < 17 ? '<div class="card warn"><b>Dieťa má menej ako 17 týždňov.</b><p class="small">Pred 17. týždňom sa príkrmy nezačínajú (ESPGHAN).</p></div>' : ''}
      <div class="card"><h3>Znaky pripravenosti</h3><p class="small muted" style="margin-top:-4px">${esc(READINESS.itemsNote)}</p>${READINESS.items.map((i) => `<label class="check"><input type="checkbox" data-act="ready" data-id="${i.id}" ${r[i.id] ? 'checked' : ''}><span>${esc(i.text)}</span></label>`).join('')}
        ${p.readinessCheckedAt ? `<p class="small muted">Naposledy hodnotené ${fmtDate(p.readinessCheckedAt)}</p>` : ''}<div class="row wrap">${srcLinks(READINESS.src)}</div></div>
      <div class="card tint-sky"><h3>${esc(READINESS.atFirstTastes.title)}</h3><ul>${READINESS.atFirstTastes.items.map((s) => `<li class="small" style="margin-bottom:4px">${esc(s)}</li>`).join('')}</ul>${rec(READINESS.atFirstTastes.text, READINESS.atFirstTastes.ev, READINESS.atFirstTastes.src)}</div>
      <div class="card tint-pink"><h3>Toto samo osebe NIE JE znak pripravenosti</h3><ul>${READINESS.notSigns.map((s) => `<li>${esc(s)}</li>`).join('')}</ul><p class="small">${esc(READINESS.notSignsText)}</p></div>
      <div class="card"><h3>Kedy začať – čo hovoria odborníci</h3>${READINESS.timing.map((x) => rec(x.text, x.ev, x.src)).join('')}</div>
      <div class="card ${all ? 'tint-mint' : ''}"><h3>${p.startDate ? 'Začiatok plánu' : 'Spustiť plán príkrmov'}</h3>
        ${all ? `<p class="small">Všetky znaky pripravenosti sú splnené. Vyberte deň začiatku (dojčenie pokračuje).</p>` : '<p class="small">Plán sa dá spustiť, keď sú splnené všetky znaky pripravenosti. Ak si nie ste istí, poraďte sa s pediatrom.</p>'}
        <label class="f"><span>Dátum začiatku</span><input class="in" type="date" name="start" value="${esc(defStart)}" min="${esc(addDays(p.birthDate, 17 * 7))}" ${all ? '' : 'disabled'}></label>
        <button class="btn block" data-act="start" ${all ? '' : 'disabled'}>${p.startDate ? 'Uložiť dátum začiatku' : 'Spustiť plán'}</button>
        ${p.startDate ? `<button class="btn ghost block" data-act="unstart">Pozastaviť plán (zrušiť začiatok)</button>` : ''}</div>`,
    actions: {
      ready: async (el) => {
        const rd = { ...(S.profile.readiness || {}), [el.dataset.id]: el.checked };
        await saveKV('profile', { ...S.profile, readiness: rd, readinessCheckedAt: today() });
        refresh();
      },
      start: async () => {
        const d = document.querySelector('[name=start]').value;
        if (!d) { toast('Vyberte dátum'); return; }
        if (d < addDays(S.profile.birthDate, 17 * 7)) { toast('Najskôr od 17. týždňa veku'); return; }
        await saveKV('profile', { ...S.profile, startDate: d });
        toast('Plán spustený 🎉'); go('plan');
      },
      unstart: async () => { await saveKV('profile', { ...S.profile, startDate: null }); toast('Plán pozastavený'); refresh(); },
    },
  };
}
