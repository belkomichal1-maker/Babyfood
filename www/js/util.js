// Dátumy pracujú v lokálnom čase vo formáte YYYY-MM-DD (bez posunov časových pásiem).

export function iso(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function parseISO(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0); // poludnie = bezpečné voči letnému času
}
export function today() { return iso(new Date()); }
export function addMonths(s, n) { const d = parseISO(s); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return iso(d); }
export function addDays(s, n) { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); }
export function diffDays(a, b) { return Math.round((parseISO(b) - parseISO(a)) / 86400000); }
export function nowTime() { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }

// Vek v dokončených mesiacoch a dňoch (kalendárne)
export function ageParts(birth, at) {
  const b = parseISO(birth), a = parseISO(at);
  if (a < b) return { months: -1, days: diffDays(at, birth) * -1, totalDays: diffDays(birth, at) };
  let months = (a.getFullYear() - b.getFullYear()) * 12 + (a.getMonth() - b.getMonth());
  let anchor = new Date(b); anchor.setMonth(b.getMonth() + months);
  if (anchor > a) { months -= 1; anchor = new Date(b); anchor.setMonth(b.getMonth() + months); }
  const days = Math.round((a - anchor) / 86400000);
  return { months, days, totalDays: diffDays(birth, at), weeks: Math.floor(diffDays(birth, at) / 7) };
}
// Vek v mesiacoch ako desatinné číslo (WHO: 1 mesiac = 30,4375 dňa)
export function ageMonthsDecimal(birth, at) { return diffDays(birth, at) / 30.4375; }

export function ageText(birth, at) {
  const p = ageParts(birth, at);
  if (p.totalDays < 0) return 'ešte nenarodené';
  const m = p.months, d = p.days;
  const mm = m === 1 ? 'mesiac' : m >= 2 && m <= 4 ? 'mesiace' : 'mesiacov';
  const dd = d === 1 ? 'deň' : d >= 2 && d <= 4 ? 'dni' : 'dní';
  if (m === 0) return `${d} ${dd}`;
  return d ? `${m} ${mm} ${d} ${dd}` : `${m} ${mm}`;
}

const MONTHS = ['január', 'február', 'marec', 'apríl', 'máj', 'jún', 'júl', 'august', 'september', 'október', 'november', 'december'];
const MONTHS_GEN = ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'];
const DOW = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];
export const DOW_SHORT = ['Po', 'Ut', 'St', 'Št', 'Pi', 'So', 'Ne'];
export function monthName(m) { return MONTHS[m]; }
export function monthYear(ym) { const [y, m] = String(ym).split('-').map(Number); return y && m ? `${MONTHS[m - 1]} ${y}` : String(ym || ''); }
export function fmtDate(s, opts = {}) {
  const d = parseISO(s);
  const base = `${d.getDate()}. ${MONTHS_GEN[d.getMonth()]}${opts.year === false ? '' : ' ' + d.getFullYear()}`;
  return opts.dow ? `${DOW[d.getDay()]} ${base}` : base;
}
export function fmtShort(s) { const d = parseISO(s); return `${d.getDate()}. ${d.getMonth() + 1}.`; }
export function fmtDateTime(isoStr) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function num(v, dec = 1) {
  if (v == null || Number.isNaN(v)) return '—';
  const f = Math.pow(10, dec);
  return (Math.round(v * f) / f).toLocaleString('sk-SK', { minimumFractionDigits: 0, maximumFractionDigits: dec });
}
export function parseNum(s) {
  if (s == null || s === '') return null;
  const v = parseFloat(String(s).replace(',', '.').replace(/\s/g, ''));
  return Number.isFinite(v) ? v : null;
}
export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// deterministický „hash“ pre stabilnú rotáciu jedál
export function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
