import { SOURCES, SOURCE_TYPES, EVIDENCE } from '../data/sources.js';
import { esc, norm } from '../util.js';
import { icon } from '../ui.js';
import { refresh } from '../nav.js';

let q = '';
export function render() {
  const list = Object.entries(SOURCES).filter(([, s]) => !q || norm(`${s.title} ${s.org} ${s.authors}`).includes(norm(q))).sort((a, b) => b[1].year - a[1].year);
  return {
    title: 'Odborné zdroje', sub: `${Object.keys(SOURCES).length} zdrojov`, back: true,
    html: `<div class="card tint-sky small">Každé odporúčanie v aplikácii odkazuje na konkrétny zdroj (modré štítky). Uvádzame typ dôkazu a úroveň istoty. DOI je uvedené tam, kde bolo overené; inak priamy odkaz na PubMed alebo vydavateľa.</div>
      <div class="card"><h3>Úrovne istoty</h3>${Object.entries(EVIDENCE).map(([k, e]) => `<div class="rec"><span class="ev ${k}">${esc(e.label)}</span><div class="small" style="margin-top:4px">${esc(e.desc)}</div></div>`).join('')}</div>
      <div class="search" style="margin-bottom:12px"><span>${icon('search', 18)}</span><input class="in" type="search" placeholder="Hľadať zdroj…" value="${esc(q)}" data-q></div>
      ${list.map(([id, s]) => `<div class="card" id="src-${id}"><div class="row wrap"><span class="badge b-blue">${esc(s.org)} · ${s.year}</span><span class="badge">${esc(SOURCE_TYPES[s.type] || s.type)}</span></div>
        <h3 style="margin-top:8px;font-size:16px">${esc(s.title)}</h3><p class="small muted">${esc(s.authors)} · ${esc(s.pub)}</p>
        ${s.doi ? `<p class="small">DOI: <a href="https://doi.org/${esc(s.doi)}" target="_blank" rel="noopener">${esc(s.doi)}</a></p>` : ''}
        <p class="small"><a href="${esc(s.url)}" target="_blank" rel="noopener">Otvoriť zdroj ↗</a></p>${s.note ? `<p class="small">${esc(s.note)}</p>` : ''}</div>`).join('')}
      <div class="card small muted">Rastové štandardy: WHO Child Growth Standards (LMS tabuľky). Nutričné hodnoty: USDA SR28 – pri každej potravine je NDB číslo. Postup prvej pomoci: ERC 2025.</div>`,
    mount: (root) => {
      const inp = root.querySelector('[data-q]');
      inp.addEventListener('change', (e) => { q = e.target.value; refresh(); });
    },
  };
}
