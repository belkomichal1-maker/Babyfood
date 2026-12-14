// UI pomocníci: ikony, ilustrácie, sheet, toast, grafy (SVG).
import { esc, num } from './util.js';
import { SOURCES, EVIDENCE } from './data/sources.js';

// ---------- ikony (vlastné, jednoduché čiary) ----------
const P = {
  home: '<path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1z"/>',
  plan: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/><path d="m9 15 2 2 4-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/><path d="M9 8h6M9 11h4"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  heartFill: '<path fill="currentColor" d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  phone: '<path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/>',
  share: '<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
};
export function icon(name, size = 22, stroke = 2) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
}

// ---------- ilustrácie (originálne SVG) ----------
export const ILL = {
  bunny: `<svg viewBox="0 0 140 140" aria-hidden="true">
    <ellipse cx="70" cy="128" rx="44" ry="7" fill="#EADBC8" opacity=".7"/>
    <ellipse cx="52" cy="34" rx="11" ry="30" fill="#FFFFFF" stroke="#E9DCCD" stroke-width="2" transform="rotate(-12 52 34)"/>
    <ellipse cx="52" cy="36" rx="5" ry="20" fill="#FBD3DA" transform="rotate(-12 52 36)"/>
    <ellipse cx="86" cy="34" rx="11" ry="30" fill="#FFFFFF" stroke="#E9DCCD" stroke-width="2" transform="rotate(12 86 34)"/>
    <ellipse cx="86" cy="36" rx="5" ry="20" fill="#FBD3DA" transform="rotate(12 86 36)"/>
    <ellipse cx="70" cy="98" rx="34" ry="30" fill="#FFFFFF" stroke="#E9DCCD" stroke-width="2"/>
    <circle cx="70" cy="70" r="28" fill="#FFFFFF" stroke="#E9DCCD" stroke-width="2"/>
    <circle cx="60" cy="68" r="3.4" fill="#3B3431"/><circle cx="80" cy="68" r="3.4" fill="#3B3431"/>
    <circle cx="61" cy="67" r="1" fill="#fff"/><circle cx="81" cy="67" r="1" fill="#fff"/>
    <ellipse cx="53" cy="77" rx="5" ry="3" fill="#FBC9CF"/><ellipse cx="87" cy="77" rx="5" ry="3" fill="#FBC9CF"/>
    <path d="M66 76q4 4 8 0" stroke="#3B3431" stroke-width="2" fill="none" stroke-linecap="round"/>
    <g transform="translate(88 84) rotate(25)"><path d="M0 0c6 0 9 20 0 34c-9-14-6-34 0-34z" fill="#F4A259"/><path d="M-2 2l-6-9M2 2l5-10M0 0V-10" stroke="#6BAF7B" stroke-width="3" stroke-linecap="round"/><path d="M-3 12h5M-2 20h4" stroke="#E08A3E" stroke-width="1.5"/></g>
  </svg>`,
  bear: `<svg viewBox="0 0 140 140" aria-hidden="true">
    <ellipse cx="70" cy="128" rx="40" ry="6" fill="#EADBC8" opacity=".7"/>
    <circle cx="44" cy="46" r="13" fill="#D9B48F"/><circle cx="96" cy="46" r="13" fill="#D9B48F"/>
    <circle cx="44" cy="46" r="6" fill="#F3D9BE"/><circle cx="96" cy="46" r="6" fill="#F3D9BE"/>
    <ellipse cx="70" cy="102" rx="32" ry="26" fill="#D9B48F"/>
    <circle cx="70" cy="70" r="30" fill="#E3C19D"/>
    <ellipse cx="70" cy="80" rx="13" ry="10" fill="#F6E3CF"/>
    <circle cx="59" cy="66" r="3.3" fill="#3B3431"/><circle cx="81" cy="66" r="3.3" fill="#3B3431"/>
    <ellipse cx="70" cy="76" rx="4" ry="3" fill="#3B3431"/>
    <path d="M66 83q4 3 8 0" stroke="#3B3431" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="70" cy="112" rx="16" ry="6" fill="#FFFFFF" stroke="#E9DCCD"/><path d="M58 110q12 8 24 0" fill="#F7E6A8"/>
  </svg>`,
  pear: `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 22c10 0 12 18 18 30 10 18 14 46-18 50-32-4-28-32-18-50 6-12 8-30 18-30z" fill="#CFE6A6"/><path d="M60 22c2-6 4-10 8-12" stroke="#8A6A4A" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M66 16c8-6 16-2 18 2-8 4-14 2-18-2z" fill="#7FBF8C"/><circle cx="52" cy="70" r="2.5" fill="#3B3431"/><circle cx="68" cy="70" r="2.5" fill="#3B3431"/><path d="M56 78q4 3 8 0" stroke="#3B3431" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="46" cy="76" rx="4" ry="2.5" fill="#F7C1C8"/><ellipse cx="74" cy="76" rx="4" ry="2.5" fill="#F7C1C8"/></svg>`,
  bowl: `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="102" rx="38" ry="6" fill="#EADBC8" opacity=".7"/><path d="M20 58h80c0 24-18 40-40 40S20 82 20 58z" fill="#FBE3CF"/><path d="M20 58h80" stroke="#E9C8A9" stroke-width="3"/><ellipse cx="60" cy="58" rx="40" ry="8" fill="#FFF1C2"/><circle cx="48" cy="55" r="5" fill="#F4A259"/><circle cx="62" cy="53" r="4" fill="#9ACD8E"/><circle cx="72" cy="57" r="4.5" fill="#F7C1C8"/><path d="M84 30l-14 26" stroke="#C9B6A3" stroke-width="5" stroke-linecap="round"/><ellipse cx="86" cy="26" rx="7" ry="9" fill="#E7D9C8" transform="rotate(28 86 26)"/></svg>`,
};

// Ilustrácie prípravy potravín (správne / nesprávne)
export function prepIllustration(key, good) {
  const R = '#E7826F', G = '#8BC79A', O = '#F4A259', Y = '#F2D27A', B = '#C99B6D';
  const svg = (c) => `<svg viewBox="0 0 120 80" aria-hidden="true">${c}</svg>`;
  const quarters = (cx, cy, r, fill) => [0, 1, 2, 3].map((i) => {
    const dx = (i % 2 ? 1 : -1) * 4, dy = (i < 2 ? -1 : 1) * 4;
    const a0 = [180, 270, 90, 0][i];
    const p = (a) => [cx + dx + r * Math.cos(a * Math.PI / 180), cy + dy + r * Math.sin(a * Math.PI / 180)];
    const [x1, y1] = p(a0), [x2, y2] = p(a0 + 90);
    return `<path d="M${cx + dx} ${cy + dy}L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z" fill="${fill}" stroke="#fff" stroke-width="1.5"/>`;
  }).join('');
  switch (key) {
    case 'grape': return good ? svg(quarters(40, 40, 15, '#A58BD6') + quarters(84, 40, 15, '#B7D98B')) : svg(`<circle cx="36" cy="40" r="15" fill="#A58BD6"/><circle cx="62" cy="34" r="15" fill="#B7D98B"/><circle cx="86" cy="44" r="15" fill="#A58BD6"/>`);
    case 'tomato': return good ? svg(quarters(60, 42, 18, R)) : svg(`<circle cx="44" cy="42" r="17" fill="${R}"/><circle cx="80" cy="42" r="17" fill="${R}"/><path d="M44 25l-3-4M80 25l3-4" stroke="${G}" stroke-width="3"/>`);
    case 'carrot': return good ? svg(`<rect x="18" y="20" width="84" height="12" rx="6" fill="${O}" opacity=".8"/><rect x="18" y="38" width="84" height="12" rx="6" fill="${O}" opacity=".8"/><path d="M20 62c10-4 20 4 30 0s20 4 30 0 16 2 20 0" stroke="${O}" stroke-width="5" fill="none" stroke-linecap="round"/>`) : svg(`<ellipse cx="30" cy="40" rx="13" ry="13" fill="${O}"/><ellipse cx="30" cy="40" rx="5" ry="5" fill="#E08A3E"/><ellipse cx="62" cy="40" rx="13" ry="13" fill="${O}"/><ellipse cx="62" cy="40" rx="5" ry="5" fill="#E08A3E"/><rect x="82" y="16" width="10" height="48" rx="3" fill="${O}"/>`);
    case 'apple': return good ? svg(`<path d="M20 50q20-30 40 0" fill="#F3E6B0"/><path d="M62 50q20-30 40 0" fill="#F3E6B0"/><path d="M24 62c8-3 14 3 22 0s14 3 22 0 14 3 22 0" stroke="#EAD58A" stroke-width="5" fill="none" stroke-linecap="round"/>`) : svg(`<rect x="22" y="26" width="24" height="24" rx="4" fill="#F6E7B5" stroke="#E7826F" stroke-width="3"/><rect x="54" y="30" width="22" height="22" rx="4" fill="#F6E7B5" stroke="#E7826F" stroke-width="3"/><rect x="84" y="24" width="20" height="26" rx="4" fill="#F6E7B5" stroke="#E7826F" stroke-width="3"/>`);
    case 'nut': return good ? svg(`<ellipse cx="60" cy="50" rx="40" ry="12" fill="#FFF1C2"/><g fill="${B}">${Array.from({ length: 26 }, (_, i) => `<circle cx="${28 + (i * 37) % 64}" cy="${44 + (i * 13) % 12}" r="1.6"/>`).join('')}</g>`) : svg(`<ellipse cx="34" cy="40" rx="12" ry="16" fill="${B}"/><ellipse cx="62" cy="42" rx="12" ry="16" fill="#D9B48F"/><ellipse cx="90" cy="38" rx="12" ry="16" fill="${B}"/>`);
    case 'butter': return good ? svg(`<ellipse cx="60" cy="48" rx="40" ry="14" fill="#FFF1C2"/><path d="M34 46c10-4 18 4 28 0s18 4 24 0" stroke="#D9A45B" stroke-width="3" fill="none"/>`) : svg(`<rect x="34" y="44" width="56" height="8" rx="4" fill="#C9B6A3"/><ellipse cx="44" cy="38" rx="16" ry="12" fill="#C8894A"/>`);
    case 'meat': return good ? svg(`<path d="M22 40c14-8 30 6 44-2s24 4 32-2" stroke="#D99A8A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M22 54c14-8 30 6 44-2s24 4 32-2" stroke="#D99A8A" stroke-width="5" fill="none" stroke-linecap="round"/>`) : svg(`<rect x="24" y="26" width="26" height="24" rx="3" fill="#B86E5A"/><rect x="60" y="30" width="24" height="22" rx="3" fill="#B86E5A"/><circle cx="96" cy="40" r="10" fill="#E5A08E" stroke="#B86E5A" stroke-width="3"/>`);
    case 'fish': return good ? svg(`<g fill="#F7C7B4">${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${28 + i * 16}" cy="${40 + (i % 2) * 8}" rx="9" ry="6"/>`).join('')}</g>`) : svg(`<ellipse cx="56" cy="40" rx="34" ry="16" fill="#F7C7B4"/><path d="M28 40h56M40 30v20M52 28v24M64 28v24M76 30v20" stroke="#8A7F78" stroke-width="1.5"/><path d="M90 40l16-12v24z" fill="#F7C7B4"/>`);
    case 'veg': return good ? svg(`<rect x="18" y="24" width="84" height="12" rx="6" fill="#CFE6A6"/><rect x="18" y="44" width="84" height="12" rx="6" fill="#CFE6A6"/>`) : svg(`<rect x="22" y="28" width="22" height="22" rx="2" fill="#E7F2D0" stroke="#9DB97A" stroke-width="2"/><rect x="52" y="28" width="22" height="22" rx="2" fill="#E7F2D0" stroke="#9DB97A" stroke-width="2"/><rect x="82" y="28" width="22" height="22" rx="2" fill="#E7F2D0" stroke="#9DB97A" stroke-width="2"/>`);
    case 'round': return good ? svg(`<ellipse cx="60" cy="44" rx="40" ry="14" fill="#DCEFE2"/><g fill="#7FA8E0">${[0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${32 + i * 11}" cy="${44 + (i % 2) * 3}" rx="6" ry="3"/>`).join('')}</g>`) : svg(`<circle cx="30" cy="40" r="9" fill="${Y}"/><circle cx="52" cy="36" r="8" fill="#7FA8E0"/><circle cx="70" cy="44" r="7" fill="${G}"/><circle cx="90" cy="38" r="10" fill="#F7C1C8"/>`);
    default: return svg('');
  }
}

// ---------- komponenty ----------
export function srcLinks(ids = []) {
  return [...new Set(ids)].filter((id) => SOURCES[id]).map((id) => `<button class="src-link" data-act="source" data-id="${id}">${icon('book', 13)} ${esc(SOURCES[id].org)} ${SOURCES[id].year}</button>`).join('');
}
export function evBadge(ev) {
  if (!ev || !EVIDENCE[ev]) return '';
  return `<span class="ev ${ev}" title="${esc(EVIDENCE[ev].desc)}">${esc(EVIDENCE[ev].label)}</span>`;
}
export function rec(text, ev, src) {
  return `<div class="rec"><div>${esc(text)}</div><div class="row wrap" style="margin-top:6px;gap:4px">${evBadge(ev)}${srcLinks(src)}</div></div>`;
}

let sheetStack = [];
export function openSheet({ title, body, foot = '', onMount, wide = false }) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="grabber"></div><div class="sh-head"><h2>${esc(title)}</h2><button class="icon-btn" data-close aria-label="Zavrieť">${icon('close', 20)}</button></div><div class="sh-body">${body}</div>${foot ? `<div class="sh-foot">${foot}</div>` : ''}</div>`;
  void wide;
  document.body.appendChild(wrap);
  document.body.style.overflow = 'hidden';
  const close = () => { wrap.remove(); sheetStack = sheetStack.filter((w) => w !== wrap); if (!sheetStack.length) document.body.style.overflow = ''; };
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  sheetStack.push(wrap);
  const api = { el: wrap, body: wrap.querySelector('.sh-body'), close };
  if (onMount) onMount(api);
  return api;
}
export function closeAllSheets() { [...sheetStack].forEach((w) => w.remove()); sheetStack = []; document.body.style.overflow = ''; }

export function toast(msg) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = document.createElement('div');
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.innerHTML = `<span class="ok"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span><span>${esc(msg)}</span>`;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

export function confirmSheet(title, text, okLabel = 'Potvrdiť', danger = false) {
  return new Promise((resolve) => {
    let done = false;
    const s = openSheet({
      title, body: `<p>${text}</p>`,
      foot: `<button class="btn light block" data-no>Zrušiť</button><button class="btn ${danger ? 'danger' : ''} block" data-yes>${esc(okLabel)}</button>`,
      onMount: (api) => {
        api.el.querySelector('[data-yes]').onclick = () => { done = true; api.close(); resolve(true); };
        api.el.querySelector('[data-no]').onclick = () => { done = true; api.close(); resolve(false); };
      },
    });
    const obs = new MutationObserver(() => { if (!document.body.contains(s.el)) { obs.disconnect(); if (!done) resolve(false); } });
    obs.observe(document.body, { childList: true });
  });
}

export function bar(pct, cls = '') {
  const w = Math.max(0, Math.min(100, pct || 0));
  return `<div class="bar ${cls}" role="progressbar" aria-valuenow="${Math.round(w)}" aria-valuemin="0" aria-valuemax="100"><i data-w="${w}"></i></div>`;
}
// po vložení do DOM spusti animáciu progress barov
export function animateBars(root) {
  requestAnimationFrame(() => root.querySelectorAll('.bar > i[data-w]').forEach((i) => { i.style.width = i.dataset.w + '%'; }));
  requestAnimationFrame(() => root.querySelectorAll('.ring [data-off]').forEach((c) => { c.style.strokeDashoffset = c.dataset.off; }));
}

export function ring(value, target, { size = 132, label = 'kcal', color = '#4F9A6A' } = {}) {
  const r = size / 2 - 10, c = 2 * Math.PI * r;
  const pct = target ? Math.min(1, value / target) : 0;
  const off = c * (1 - pct);
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${Math.round(value)} ${label}${target ? ' z ' + target : ''}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#F1E8DC" stroke-width="12"/>
    ${target ? `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${off}" transform="rotate(-90 ${size / 2} ${size / 2})"/>` : ''}
    <text x="50%" y="47%" text-anchor="middle" font-size="${size / 4.4}" font-weight="800" fill="#3B3431">${Math.round(value)}</text>
    <text x="50%" y="63%" text-anchor="middle" font-size="13" fill="#8A7F78">${target ? `${Math.round(pct * 100)} % · ${label}` : label}</text>
  </svg>`;
}

// ---------- grafy ----------
// Stĺpcový graf (jedna séria). data: [{label, value, tip}]
export function barChart(data, { height = 160, color = '#4F9A6A', unit = '', target = null, targetLabel = '', dec = 0 } = {}) {
  const W = 340, H = height, padL = 34, padB = 24, padT = 14;
  const max = Math.max(1, target || 0, ...data.map((d) => d.value || 0)) * 1.12;
  const n = Math.max(1, data.length);
  const slot = (W - padL) / n;
  const bw = Math.max(4, Math.min(28, slot - 2));
  const y = (v) => padT + (H - padT - padB) * (1 - v / max);
  const ticks = [0, max / 2, max].map((v) => Math.round(v));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img">`;
  s += `<g class="axis">${ticks.map((t) => `<line class="gridl" x1="${padL}" x2="${W}" y1="${y(t)}" y2="${y(t)}"/><text x="${padL - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join('')}</g>`;
  if (target) s += `<line x1="${padL}" x2="${W}" y1="${y(target)}" y2="${y(target)}" stroke="#8A7F78" stroke-dasharray="4 4" stroke-width="1.5"/><text x="${W}" y="${y(target) - 5}" text-anchor="end" font-size="11" fill="#6B625C">${esc(targetLabel)}</text>`;
  const every = Math.ceil(n / 8);
  data.forEach((d, i) => {
    const x = padL + i * slot + (slot - bw) / 2;
    const v = d.value || 0;
    const top = y(v), h = Math.max(0, H - padB - top);
    const tip = esc(d.tip || `${d.label}: ${num(v, dec)} ${unit}`);
    if (h > 0) {
      const r = Math.min(4, bw / 2, h);
      s += `<path d="M${x} ${H - padB}V${top + r}Q${x} ${top} ${x + r} ${top}H${x + bw - r}Q${x + bw} ${top} ${x + bw} ${top + r}V${H - padB}Z" fill="${color}"/>`;
    }
    s += `<rect x="${padL + i * slot}" y="${padT}" width="${slot}" height="${H - padT - padB}" fill="transparent" data-tip="${tip}" data-tx="${x + bw / 2}" data-ty="${top}"/>`;
    if (i % every === 0) s += `<text class="axis" x="${x + bw / 2}" y="${H - 7}" text-anchor="middle" font-size="11" fill="#8A7F78">${esc(d.label)}</text>`;
  });
  s += `<line x1="${padL}" x2="${W}" y1="${H - padB}" y2="${H - padB}" stroke="#E3D8CB"/></svg>`;
  return `<div class="chart chart-box" data-chart>${s}</div>`;
}

// Horizontálne pruhy (zastúpenie kategórií)
export function hbars(rows, { color = '#4F9A6A', unit = '' } = {}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return rows.map((r) => `<div style="margin:8px 0"><div class="row" style="font-size:14px"><span>${esc(r.label)}</span><span class="spacer"></span><b>${num(r.value, 0)}${unit}</b></div><div class="bar" style="height:10px"><i data-w="${(r.value / max) * 100}" style="background:${color}"></i></div></div>`).join('');
}

// Rastový graf: percentilové krivky (sivé) + merania dieťaťa (zelená)
export function growthChart(curves, points, { xLabel = 'mesiace', unit = '', xFrom, xTo } = {}) {
  const W = 340, H = 230, padL = 36, padB = 28, padT = 12, padR = 30;
  const ys = curves.flatMap((c) => c.pts.map((p) => p[1])).concat(points.map((p) => p[1]));
  const ymin = Math.floor(Math.min(...ys) * 0.95), ymax = Math.ceil(Math.max(...ys) * 1.02);
  const X = (x) => padL + ((x - xFrom) / (xTo - xFrom)) * (W - padL - padR);
  const Y = (v) => padT + (H - padT - padB) * (1 - (v - ymin) / (ymax - ymin));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Rastový graf">`;
  const yt = 5;
  for (let i = 0; i <= yt; i++) { const v = ymin + ((ymax - ymin) * i) / yt; s += `<line class="gridl" x1="${padL}" x2="${W - padR}" y1="${Y(v)}" y2="${Y(v)}"/><text class="axis" x="${padL - 5}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#8A7F78">${num(v, 1)}</text>`; }
  const xstep = (xTo - xFrom) > 30 ? 10 : (xTo - xFrom) > 12 ? 3 : 1;
  for (let x = Math.ceil(xFrom / xstep) * xstep; x <= xTo; x += xstep) s += `<text x="${X(x)}" y="${H - 9}" text-anchor="middle" font-size="11" fill="#8A7F78">${x}</text>`;
  s += `<text x="2" y="${H - 9}" text-anchor="start" font-size="10" fill="#8A7F78">${esc(xLabel)}</text>`;
  // pásmo P15–P85
  const c15 = curves.find((c) => c.label === 'P15'), c85 = curves.find((c) => c.label === 'P85');
  if (c15 && c85) s += `<path d="M${c15.pts.map((p) => `${X(p[0])} ${Y(p[1])}`).join('L')}L${c85.pts.slice().reverse().map((p) => `${X(p[0])} ${Y(p[1])}`).join('L')}Z" fill="#EEF6F0"/>`;
  for (const c of curves) {
    s += `<path d="M${c.pts.map((p) => `${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('L')}" fill="none" stroke="${c.label === 'P50' ? '#9C9088' : '#C9BDB2'}" stroke-width="${c.label === 'P50' ? 1.6 : 1.1}" ${c.label === 'P3' || c.label === 'P97' ? 'stroke-dasharray="4 3"' : ''}/>`;
    const last = c.pts[c.pts.length - 1];
    if (last) s += `<text x="${X(last[0]) + 3}" y="${Y(last[1]) + 4}" font-size="10" fill="#8A7F78">${c.label}</text>`;
  }
  if (points.length > 1) s += `<path d="M${points.map((p) => `${X(p[0])} ${Y(p[1])}`).join('L')}" fill="none" stroke="#3C7D54" stroke-width="2"/>`;
  for (const p of points) s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="5" fill="#3C7D54" stroke="#fff" stroke-width="2"/><rect x="${X(p[0]) - 12}" y="${Y(p[1]) - 12}" width="24" height="24" fill="transparent" data-tip="${esc(p[2] || '')}" data-tx="${X(p[0])}" data-ty="${Y(p[1])}"/>`;
  s += `<line x1="${padL}" x2="${W - padR}" y1="${H - padB}" y2="${H - padB}" stroke="#E3D8CB"/></svg>`;
  return `<div class="chart chart-box" data-chart>${s}</div>
    <div class="legend"><span><i style="background:#3C7D54"></i>${esc(unit)} dieťaťa</span><span><i style="background:#9C9088"></i>P50 (medián WHO)</span><span><i style="background:#C9BDB2"></i>P3 · P15 · P85 · P97</span></div>`;
}

// Tooltip pre grafy (ťuknutie / hover)
export function bindChartTips(root) {
  root.querySelectorAll('[data-chart]').forEach((box) => {
    const svg = box.querySelector('svg');
    let tip = null;
    const show = (el) => {
      if (!el || !el.dataset.tip) return;
      const vb = svg.viewBox.baseVal, rect = svg.getBoundingClientRect();
      const sx = rect.width / vb.width, sy = rect.height / vb.height;
      if (!tip) { tip = document.createElement('div'); tip.className = 'tip'; box.appendChild(tip); }
      tip.textContent = el.dataset.tip;
      tip.style.left = Math.max(40, Math.min(rect.width - 40, Number(el.dataset.tx) * sx)) + 'px';
      tip.style.top = (Number(el.dataset.ty) * sy) + 'px';
    };
    box.addEventListener('pointerdown', (e) => show(e.target.closest('[data-tip]')));
    box.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') show(e.target.closest('[data-tip]')); });
    box.addEventListener('pointerleave', () => { if (tip) { tip.remove(); tip = null; } });
  });
}
