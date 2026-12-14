// Sprievodca prvým spustením: predvyplnený profil, doplnenie údajov, spôsob, zálohovanie, inštalácia.
import { S, saveKV } from '../store.js';
import { METHODS } from '../data/content.js';
import { ILL, toast } from '../ui.js';
import { esc, fmtDate, ageText, today } from '../util.js';
import { exportToFiles } from '../backup.js';
import { go, refresh } from '../nav.js';

let step = 0;
const STEPS = 5;

const opts = (list, cur) => [...new Set([...list, cur || ''])].map((o) => `<option value="${esc(o)}" ${o === (cur || '') ? 'selected' : ''}>${o ? esc(o) : '— nezadané —'}</option>`).join('');

function dots() { return `<div class="row" style="justify-content:center;gap:6px;margin:6px 0 16px">${Array.from({ length: STEPS }, (_, i) => `<span style="width:${i === step ? 22 : 8}px;height:8px;border-radius:4px;background:${i <= step ? 'var(--green)' : '#E3D8CB'};transition:width .2s"></span>`).join('')}</div>`; }

export function render() {
  const p = S.profile;
  const standalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const screens = [
    `<div style="text-align:center"><div style="width:180px;margin:0 auto">${ILL.bunny}</div><h1 style="margin-top:8px">BabyFood</h1>
      <p class="muted">Sprievodca prvými príkrmami – plán, denník, alergény, výživa a rast. Odborne podložené, offline a súkromne.</p></div>
      <div class="card tint-butter small">Aplikácia nenahrádza pediatra. Pri akýchkoľvek pochybnostiach o zdraví dieťaťa sa poraďte s lekárom.</div>`,
    `<h2>Profil dieťaťa</h2><p class="small muted">${p.birthDate ? 'Údaje sú predvyplnené – skontrolujte ich.' : 'Vyplňte základné údaje.'} Kedykoľvek ich zmeníte v Nastaveniach.</p>
      <div class="card">
        <label class="f"><span>Dátum narodenia *</span><input class="in" type="date" name="birthDate" value="${esc(p.birthDate)}" max="${today()}"></label>
        ${p.birthDate ? `<p class="small muted" style="margin:-4px 0 10px">Aktuálny vek: <b>${esc(ageText(p.birthDate, today()))}</b> (narodenie ${esc(fmtDate(p.birthDate))})</p>` : ''}
        <label class="f"><span>Narodenie</span><select class="in" name="term">${opts(['', 'V termíne', 'Predčasne', 'Po termíne'], p.term)}</select></label>
        <label class="f"><span>Zdravotný stav</span><input class="in" name="health" value="${esc(p.health)}" placeholder="napr. Zdravé dieťa"></label>
        <label class="f"><span>Spôsob výživy</span><select class="in" name="feeding">${opts(['', 'Výlučné dojčenie', 'Prevažne dojčenie', 'Dojčenie a umelá výživa', 'Umelá výživa'], p.feeding)}</select></label>
        <label class="f"><span>Plánovaný začiatok príkrmov (orientačne)</span><input class="in" type="month" name="plannedStart" value="${esc(p.plannedStart)}"></label>
        <div class="kv"><span>Krajina</span><b>${esc(p.country)}</b></div><div class="kv"><span>Jazyk</span><b>${esc(p.lang)}</b></div>
      </div>
      <label class="f"><span>Meno dieťaťa (voliteľné)</span><input class="in" name="name" value="${esc(p.name)}" placeholder="napr. Ema"></label>
      <label class="f"><span>Pohlavie (potrebné pre rastové grafy WHO)</span><select class="in" name="sex"><option value="">zadám neskôr</option><option value="F" ${p.sex === 'F' ? 'selected' : ''}>Dievča</option><option value="M" ${p.sex === 'M' ? 'selected' : ''}>Chlapec</option></select></label>
      <p class="small muted">Nezadané údaje aplikácia neodhaduje.</p>`,
    `<h2>Spôsob zavádzania</h2><p class="small muted">Dá sa kedykoľvek zmeniť. Porovnanie nájdete v sekcii Bezpečnosť → Spôsoby.</p>
      <div class="list">${['combo', 'spoon', 'blw'].map((k) => `<button class="li" data-act="method" data-v="${k}"><span class="ic">${METHODS[k].icon}</span><span class="txt"><span class="t">${METHODS[k].name}${k === 'combo' ? ' <span class="badge b-green">odporúčané na začiatok</span>' : ''}</span><span class="s" style="white-space:normal">${esc(METHODS[k].desc)}</span></span>${p.method === k ? '✅' : ''}</button>`).join('')}</div>`,
    `<h2>Zálohovanie</h2>
      <div class="card tint-mint"><b>✓ Automatická záloha po každej zmene</b><p class="small">Každý záznam sa po uložení automaticky zálohuje do samostatného úložiska v aplikácii, s kontrolou integrity a históriou verzií. Nemusíte nič robiť.</p></div>
      <div class="card warn"><b>Kópia mimo aplikácie (Súbory)</b><p class="small">iOS nedovolí webovej aplikácii zapisovať do priečinka v aplikácii Súbory bez vášho potvrdenia. Kópiu preto uložíte jedným ťuknutím: <b>Zdieľať → Uložiť do Súborov → Na mojom iPhone → BabyFood</b>. Aplikácia zobrazuje, koľko zmien ešte nie je exportovaných, a pripomenie vám to.</p>
        <button class="btn small block" data-act="export">Vyskúšať teraz – uložiť prvú kópiu</button></div>
      <p class="small muted">Údaje nikdy neopúšťajú telefón, pokiaľ ich sami neexportujete.</p>`,
    `<h2>Pridať na plochu</h2>
      ${standalone ? '<div class="card tint-mint"><b>✓ Aplikácia beží z plochy.</b></div>' : `<div class="card"><ol style="padding-left:20px;margin:0"><li>V Safari ťuknite na <b>Zdieľať</b> (štvorček so šípkou).</li><li>Zvoľte <b>Pridať na plochu</b>.</li><li>Ťuknite na <b>Pridať</b>. BabyFood sa objaví s vlastnou ikonou a bude fungovať aj offline.</li></ol></div>
      <div class="card warn small">Používajte aplikáciu vždy z ikony na ploche – údaje v Safari a v aplikácii na ploche sú v iOS oddelené.</div>`}
      <div class="card tint-butter"><b>Ďalší krok: pripravenosť na príkrmy</b><p class="small">Plán sa spustí až po vyhodnotení vývojovej pripravenosti dieťaťa.</p></div>`,
  ];
  return {
    title: '',
    html: `${dots()}${screens[step]}
      <div class="grid2" style="margin-top:18px">${step > 0 ? '<button class="btn light" data-act="prev">Späť</button>' : '<span></span>'}<button class="btn" data-act="next">${step === STEPS - 1 ? 'Začať' : 'Ďalej'}</button></div>`,
    actions: {
      prev: () => { step = Math.max(0, step - 1); refresh(); },
      next: async () => {
        if (step === 1) {
          const v = (n) => document.querySelector(`[name=${n}]`).value;
          const birthDate = v('birthDate');
          if (!birthDate) { toast('Zadajte dátum narodenia'); return; }
          if (birthDate > today()) { toast('Dátum narodenia je v budúcnosti'); return; }
          await saveKV('profile', { ...S.profile, name: v('name').trim(), sex: v('sex') || null, birthDate, term: v('term'), health: v('health').trim(), feeding: v('feeding'), plannedStart: v('plannedStart') });
        }
        if (step === STEPS - 1) {
          await saveKV('settings', { ...S.settings, onboarded: true });
          step = 0;
          go(S.profile.startDate ? 'home' : 'readiness');
          return;
        }
        step += 1; refresh();
      },
      method: async (el) => { await saveKV('profile', { ...S.profile, method: el.dataset.v }); refresh(); },
      export: async () => { try { const r = await exportToFiles(); if (r.ok) toast('Záloha pripravená'); } catch (e) { toast('Export zlyhal: ' + e.message); } },
    },
  };
}
