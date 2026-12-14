// Výpočet Z-skóre a percentilov podľa WHO Child Growth Standards (metóda LMS).
// Medzi mesačnými hodnotami LMS sa lineárne interpoluje (WHO publikuje aj denné tabuľky;
// rozdiel interpolácie je zanedbateľný pre domáce sledovanie).
import { WHO_LMS } from './data/growth-who.js';

export const INDICATORS = {
  wfa: { label: 'Hmotnosť k veku', unit: 'kg', field: 'weight', x: 'age' },
  lfa: { label: 'Dĺžka k veku', unit: 'cm', field: 'length', x: 'age' },
  hcfa: { label: 'Obvod hlavy k veku', unit: 'cm', field: 'head', x: 'age' },
  wfl: { label: 'Hmotnosť k dĺžke', unit: 'kg', field: 'weight', x: 'length' },
};

export function lmsAt(sex, ind, x) {
  const t = WHO_LMS[sex] && WHO_LMS[sex][ind];
  if (!t) return null;
  if (x < t[0][0] || x > t[t.length - 1][0]) return null;
  for (let i = 0; i < t.length - 1; i++) {
    const a = t[i], b = t[i + 1];
    if (x >= a[0] && x <= b[0]) {
      const f = b[0] === a[0] ? 0 : (x - a[0]) / (b[0] - a[0]);
      return { L: a[1] + f * (b[1] - a[1]), M: a[2] + f * (b[2] - a[2]), S: a[3] + f * (b[3] - a[3]) };
    }
  }
  const last = t[t.length - 1];
  return { L: last[1], M: last[2], S: last[3] };
}

function zRaw(y, { L, M, S }) {
  return Math.abs(L) < 1e-9 ? Math.log(y / M) / S : (Math.pow(y / M, L) - 1) / (L * S);
}
function yAtZ(z, { L, M, S }) {
  return Math.abs(L) < 1e-9 ? M * Math.exp(S * z) : M * Math.pow(1 + L * S * z, 1 / L);
}

// WHO: pre hmotnostné ukazovatele sa pri |z| > 3 používa upravený výpočet (restricted LMS)
export function zScore(sex, ind, x, y) {
  const lms = lmsAt(sex, ind, x);
  if (!lms || !(y > 0)) return null;
  let z = zRaw(y, lms);
  if ((ind === 'wfa' || ind === 'wfl') && Math.abs(z) > 3) {
    const sd3 = yAtZ(3, lms), sd2 = yAtZ(2, lms), sdm3 = yAtZ(-3, lms), sdm2 = yAtZ(-2, lms);
    if (z > 3) z = 3 + (y - sd3) / (sd3 - sd2);
    else z = -3 + (y - sdm3) / (sdm2 - sdm3);
  }
  return z;
}

// Štandardná normálna distribučná funkcia (Abramowitz–Stegun 26.2.17, presnosť ~1e-7)
export function normCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp(-z * z / 2);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - p : p;
}
export function percentile(z) { return z == null ? null : normCdf(z) * 100; }

// Krivky pre graf: P3, P15, P50, P85, P97 (z = ±1,881; ±1,036; 0)
export const CURVE_Z = [
  { z: -1.881, label: 'P3' }, { z: -1.036, label: 'P15' }, { z: 0, label: 'P50' }, { z: 1.036, label: 'P85' }, { z: 1.881, label: 'P97' },
];
export function curves(sex, ind, xFrom, xTo, step) {
  return CURVE_Z.map((c) => {
    const pts = [];
    for (let x = xFrom; x <= xTo + 1e-9; x += step) {
      const lms = lmsAt(sex, ind, x);
      if (lms) pts.push([x, yAtZ(c.z, lms)]);
    }
    return { ...c, pts };
  });
}

export function interpretZ(z) {
  if (z == null) return '';
  if (z < -3) return 'výrazne pod normou – konzultujte s pediatrom';
  if (z < -2) return 'pod −2 Z – prebrať s pediatrom';
  if (z > 3) return 'výrazne nad normou – konzultujte s pediatrom';
  if (z > 2) return 'nad +2 Z – prebrať s pediatrom';
  return 'v rozmedzí ±2 Z';
}
