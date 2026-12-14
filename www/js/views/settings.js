import { S, saveKV, DEFAULT_PROFILE } from '../store.js';
import { getStatus, exportToFiles, listVersions, getVersionJson, verifyJson, restoreFromJson, runBackupNow } from '../backup.js';
import { replaceAll } from '../db.js';
import { METHODS } from '../data/content.js';
import { icon, toast, confirmSheet, openSheet } from '../ui.js';
import { esc, fmtDateTime, fmtDate } from '../util.js';
import { refresh, go } from '../nav.js';

const yn = (name, val) => `<div class="seg" data-yn="${name}"><button type="button" class="${val === true ? 'on' : ''}" data-v="1">Áno</button><button type="button" class="${val === false ? 'on' : ''}" data-v="0">Nie</button><button type="button" class="${val == null ? 'on' : ''}" data-v="">Neviem</button></div>`;

export function render() {
  const p = S.profile, s = S.settings;
  const hr = p.highRisk || {};
  return {
    title: 'Nastavenia', back: true,
    html: `
      <button class="li card" style="border-radius:var(--r);margin-bottom:14px" data-act="go" data-href="backup"><span class="ic">💾</span><span class="txt"><span class="t">Zálohovanie a obnova</span><span class="s" id="bk-line">načítavam…</span></span>${icon('chev')}</button>
      <div class="card"><h3>Profil dieťaťa</h3>
        <label class="f"><span>Meno (voliteľné)</span><input class="in" name="name" value="${esc(p.name)}"></label>
        <label class="f"><span>Pohlavie (pre rastové grafy WHO)</span><select class="in" name="sex"><option value="">nezadané</option><option value="F" ${p.sex === 'F' ? 'selected' : ''}>Dievča</option><option value="M" ${p.sex === 'M' ? 'selected' : ''}>Chlapec</option></select></label>
        <label class="f"><span>Dátum narodenia</span><input class="in" type="date" name="birthDate" value="${esc(p.birthDate)}"></label>
        <div class="grid2"><label class="f"><span>Narodenie</span><input class="in" name="term" value="${esc(p.term)}"></label><label class="f"><span>Zdravotný stav</span><input class="in" name="health" value="${esc(p.health)}"></label></div>
        <label class="f"><span>Spôsob výživy</span><input class="in" name="feeding" value="${esc(p.feeding)}"></label>
        <div class="grid2"><label class="f"><span>Plánovaný začiatok príkrmov</span><input class="in" type="month" name="plannedStart" value="${esc(p.plannedStart)}"></label><label class="f"><span>Krajina</span><input class="in" name="country" value="${esc(p.country)}"></label></div>
        <label class="f"><span>Spôsob zavádzania</span><select class="in" name="method">${['spoon', 'blw', 'combo'].map((k) => `<option value="${k}" ${p.method === k ? 'selected' : ''}>${METHODS[k].name}</option>`).join('')}</select></label>
        <button class="btn block" data-act="save-profile">Uložiť profil</button></div>
      <div class="card"><h3>Rizikové faktory alergie</h3>
        <p class="small">Pri ťažkom ekzéme, známej potravinovej alergii alebo predchádzajúcej reakcii je pred domácim zavádzaním rizikových alergénov potrebné individuálne posúdenie lekárom.</p>
        <label class="f"><span>Ťažký alebo pretrvávajúci ekzém</span></label>${yn('eczema', hr.eczema)}
        <label class="f" style="margin-top:10px"><span>Diagnostikovaná potravinová alergia</span></label>${yn('foodAllergy', hr.foodAllergy)}
        <label class="f" style="margin-top:10px"><span>Predchádzajúca reakcia na potravinu</span></label>${yn('priorReaction', hr.priorReaction)}
        <label class="check" style="margin-top:8px"><input type="checkbox" name="doctorCleared" ${p.doctorCleared ? 'checked' : ''}><span><b>Lekár posúdil a odporučil postup zavádzania alergénov</b><div class="small muted">až potom plán zaradí rizikové alergény</div></span></label>
        <button class="btn secondary block" data-act="save-risk">Uložiť</button></div>
      <div class="card"><h3>Plán</h3>
        <div class="grid2"><label class="f"><span>Dni medzi novými potravinami</span><select class="in" name="newFoodGap">${[1, 2, 3].map((n) => `<option ${s.newFoodGap === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label class="f"><span>Dni po novom alergéne</span><select class="in" name="allergenGap">${[2, 3, 4, 5].map((n) => `<option ${s.allergenGap === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
        <p class="small muted">Odstupy sú praktickým konsenzom (nie sú presne stanovené štúdiami); umožňujú spoľahlivo priradiť prípadnú reakciu.</p>
        <label class="f"><span>Kalorický ukazovateľ</span><select class="in" name="energyMode"><option value="orient" ${s.energyMode === 'orient' ? 'selected' : ''}>Orientačná hodnota podľa veku (PAHO/WHO)</option><option value="custom" ${s.energyMode === 'custom' ? 'selected' : ''}>Vlastný cieľ od pediatra</option><option value="none" ${s.energyMode === 'none' ? 'selected' : ''}>Bez cieľovej hodnoty</option></select></label>
        <label class="f"><span>Vlastný cieľ (kcal z príkrmov/deň)</span><input class="in" inputmode="numeric" name="customEnergy" value="${esc(s.customEnergy ?? '')}"></label>
        <label class="f"><span>Pripomenúť export do Súborov po (dňoch)</span><select class="in" name="exportReminderDays">${[1, 3, 7, 14, 30].map((n) => `<option ${s.exportReminderDays === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <button class="btn secondary block" data-act="save-settings">Uložiť nastavenia</button></div>
      <div class="card tint-sky"><h3>🔒 Súkromie</h3>
        <p class="small">Všetky údaje sú uložené <b>iba v tomto iPhone</b> – v úložisku aplikácie (IndexedDB) a v jej lokálnych zálohách. Aplikácia neodosiela žiadne údaje na servery, nepoužíva analytiku ani reklamy a nevyžaduje registráciu. Kópia mimo aplikácie vznikne iba vtedy, keď ju sami uložíte do aplikácie Súbory.</p>
        <p class="small">Upozornenie: ak aplikáciu z plochy vymažete, iOS vymaže aj jej údaje. Preto si pravidelne ukladajte kópiu do Súborov.</p></div>
      <div class="card"><h3>Ďalšie</h3><button class="btn light block" data-act="go" data-href="onboarding">Znova zobraziť sprievodcu</button>
        <button class="btn danger block" style="margin-top:10px" data-act="wipe">Vymazať všetky údaje</button></div>
      <p class="small muted" style="text-align:center">BabyFood 1.0 · offline PWA</p>`,
    mount: async (root) => {
      const st = await getStatus();
      const el = root.querySelector('#bk-line');
      if (el) el.textContent = st.lastSuccessAt ? `Posledná záloha ${fmtDateTime(st.lastSuccessAt)}${st.notExported ? ` · ${st.notExported} zmien neexportovaných` : ''}` : 'Zatiaľ bez zálohy';
      root.querySelectorAll('[data-yn]').forEach((g) => g.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; g.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); }));
    },
    actions: {
      'save-profile': async () => {
        const v = (n) => document.querySelector(`[name=${n}]`).value;
        if (!v('birthDate')) { toast('Zadajte dátum narodenia'); return; }
        await saveKV('profile', { ...S.profile, name: v('name').trim(), sex: v('sex') || null, birthDate: v('birthDate'), term: v('term'), health: v('health'), feeding: v('feeding'), plannedStart: v('plannedStart'), country: v('country'), method: v('method') });
        toast('Profil uložený'); refresh();
      },
      'save-risk': async () => {
        const read = (n) => { const b = document.querySelector(`[data-yn=${n}] .on`); return !b || b.dataset.v === '' ? null : b.dataset.v === '1'; };
        await saveKV('profile', { ...S.profile, highRisk: { eczema: read('eczema'), foodAllergy: read('foodAllergy'), priorReaction: read('priorReaction') }, doctorCleared: document.querySelector('[name=doctorCleared]').checked });
        toast('Uložené'); refresh();
      },
      'save-settings': async () => {
        const v = (n) => document.querySelector(`[name=${n}]`).value;
        const ce = v('customEnergy') ? Number(v('customEnergy')) : null;
        if (v('energyMode') === 'custom' && !(ce > 0 && ce < 2000)) { toast('Zadajte vlastný cieľ v kcal'); return; }
        await saveKV('settings', { ...S.settings, newFoodGap: Number(v('newFoodGap')), allergenGap: Number(v('allergenGap')), energyMode: v('energyMode'), customEnergy: ce, exportReminderDays: Number(v('exportReminderDays')) });
        toast('Nastavenia uložené'); refresh();
      },
      wipe: async () => {
        if (!(await confirmSheet('Vymazať všetky údaje?', 'Pred vymazaním sa automaticky vytvorí bezpečnostná záloha v histórii záloh. Údaje v aplikácii sa potom vymažú.', 'Vymazať všetko', true))) return;
        await runBackupNow('pre-wipe');
        await replaceAll({ kv: [{ id: 'profile', value: { ...DEFAULT_PROFILE } }, { id: 'settings', value: { ...S.settings, onboarded: true } }] });
        location.reload();
      },
    },
  };
}

export function renderBackup() {
  return {
    title: 'Zálohovanie', back: true,
    html: `<div id="bk-status" class="card">Načítavam…</div>
      <div class="card"><h3>💾 Kópia do aplikácie Súbory</h3>
        <p class="small">Uloží kompletnú zálohu (JSON s kontrolným súčtom) cez systémové zdieľanie → <b>„Uložiť do Súborov“</b> → napr. <i>Na mojom iPhone / BabyFood</i>. Kópia v Súboroch prežije aj odstránenie aplikácie.</p>
        <button class="btn block" data-act="export">${icon('share')} Uložiť kópiu do Súborov</button></div>
      <div class="card"><h3>♻️ Obnova zo súboru</h3><p class="small">Vyberte záložný súbor BabyFood (.json). Pred obnovou sa skontroluje integrita a automaticky sa vytvorí bezpečnostná záloha aktuálnych údajov.</p>
        <label class="btn light block" for="restore-file" style="cursor:pointer">Vybrať záložný súbor</label><input id="restore-file" type="file" accept=".json,application/json" class="hidden"></div>
      <div class="section-title"><h2>História automatických záloh</h2></div>
      <div id="bk-versions" class="list"><div class="li">Načítavam…</div></div>
      <div class="card tint-sky"><h3>Ako funguje zálohovanie</h3>
        <p class="small"><b>Automaticky po každej zmene:</b> každý uložený, upravený alebo vymazaný záznam sa najprv zapíše do hlavnej databázy, a až po úspešnom zápise aplikácia vytvorí kompletnú zálohu do samostatného lokálneho úložiska, overí jej kontrolný súčet (SHA-256) a zaznamená čas. Pri chybe sa pôvodná záloha zachová a zápis sa automaticky opakuje. Uchováva sa 20 posledných verzií + 1 verzia denne za 30 dní.</p>
        <p class="small"><b>Obmedzenie iOS:</b> webová aplikácia z plochy (PWA) nemá trvalý prístup k priečinku v aplikácii Súbory, preto do neho nemôže zapisovať sama na pozadí. Kópiu do Súborov preto potvrdíte jedným ťuknutím; aplikácia vám ukazuje, koľko zmien ešte nie je exportovaných, a pripomenie to.</p>
        <p class="small"><b>Čo ktorá záloha chráni:</b> automatická záloha je v tom istom telefóne, v úložisku aplikácie. Chráni pred chybou zápisu, poškodením údajov a omylom vymazanými záznamami. Nechráni pred odstránením aplikácie z plochy ani vymazaním údajov webových stránok v Nastaveniach iOS – pred tým chráni kópia v Súboroch. Pri strate alebo výmene telefónu pomôže len kópia prenesená mimo telefónu (napr. do počítača).</p></div>`,
    mount: async (root) => {
      const draw = async () => {
        const st = await getStatus();
        root.querySelector('#bk-status').innerHTML = `<div class="row"><span class="dot ${st.level}" style="width:14px;height:14px"></span><h3>${st.level === 'green' ? 'Automatická záloha je aktuálna' : st.level === 'orange' ? 'Prebieha zálohovanie…' : 'Chyba zálohovania'}</h3></div>
          <div class="kv"><span>Automatické zálohovanie</span><b>zapnuté (po každej zmene)</b></div>
          <div class="kv"><span>Cieľ automatickej zálohy</span><b>lokálne úložisko aplikácie</b></div>
          <div class="kv"><span>Posledná úspešná záloha</span><b>${fmtDateTime(st.lastSuccessAt)}</b></div>
          <div class="kv"><span>Čakajúce zmeny</span><b>${st.pending}</b></div>
          <div class="kv"><span>Posledný export do Súborov</span><b>${fmtDateTime(st.lastExportAt)}</b></div>
          <div class="kv"><span>Zmeny od posledného exportu</span><b>${st.notExported}</b></div>
          <div class="kv"><span>Trvalé úložisko (persist)</span><b>${st.persisted ? 'udelené' : 'neudelené / nepodporované'}</b></div>
          ${st.lastError ? `<div class="warn-line high">⚠️ ${esc(st.lastError)} (${fmtDateTime(st.lastErrorAt)}) – opakujem automaticky</div>` : ''}`;
        const vs = await listVersions();
        root.querySelector('#bk-versions').innerHTML = vs.map((v) => `<div class="li"><span class="ic">${v.reason === 'auto' ? '🕒' : '🛟'}</span><span class="txt"><span class="t">${fmtDateTime(v.createdAt)}</span><span class="s">${v.reason === 'auto' ? 'automatická' : v.reason === 'pre-restore' ? 'pred obnovou' : v.reason === 'pre-wipe' ? 'pred vymazaním' : v.reason} · ${(v.size / 1024).toFixed(1)} kB · ${v.counts ? v.counts.diary : 0} záznamov denníka</span></span>
          <button class="btn small light" data-ver="${esc(v.id)}">Obnoviť</button></div>`).join('') || '<div class="li">Zatiaľ žiadne zálohy.</div>';
      };
      await draw();
      root.querySelector('#restore-file').addEventListener('change', async (e) => {
        const file = e.target.files[0]; if (!file) return;
        const text = await file.text();
        e.target.value = '';
        await restoreFlow(text, file.name);
      });
      root.querySelector('#bk-versions').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-ver]'); if (!b) return;
        const json = await getVersionJson(b.dataset.ver);
        await restoreFlow(json, 'lokálna verzia');
      });
      root.__draw = draw;
    },
    actions: {
      export: async () => {
        try {
          const r = await exportToFiles();
          if (r.ok) toast(r.method === 'share' ? 'Záloha pripravená na uloženie' : `Stiahnuté: ${r.name}`);
        } catch (e) { toast('Export zlyhal: ' + e.message); }
        refresh();
      },
    },
  };
}

async function restoreFlow(json, label) {
  const v = await verifyJson(json);
  if (!v.ok) { openSheet({ title: 'Záloha sa nedá obnoviť', body: `<div class="card danger"><b>${esc(v.error)}</b></div>` }); return; }
  const c = v.env.counts || {};
  openSheet({
    title: 'Obnoviť zálohu?',
    body: `<div class="card tint-mint"><b>✓ Kontrola integrity v poriadku</b><div class="kv"><span>Zdroj</span><b>${esc(label)}</b></div><div class="kv"><span>Dátum zálohy</span><b>${fmtDateTime(v.env.createdAt)}</b></div>
      <div class="kv"><span>Denník</span><b>${c.diary || 0}</b></div><div class="kv"><span>Alergény</span><b>${c.allergenLog || 0}</b></div><div class="kv"><span>Trávenie</span><b>${c.digestion || 0}</b></div><div class="kv"><span>Rast</span><b>${c.growth || 0}</b></div><div class="kv"><span>Recepty / vlastné potraviny</span><b>${c.recipes || 0} / ${c.customFoods || 0}</b></div></div>
      <div class="card warn small">Aktuálne údaje budú <b>prepísané</b>. Predtým sa automaticky vytvorí bezpečnostná záloha (nájdete ju v histórii ako „pred obnovou“).</div>`,
    foot: '<button class="btn light block" data-close>Zrušiť</button><button class="btn danger block" data-ok>Prepísať a obnoviť</button>',
    onMount: (api) => api.el.querySelector('[data-ok]').addEventListener('click', async () => {
      try {
        await restoreFromJson(json);
        api.close(); toast('Údaje obnovené');
        setTimeout(() => location.reload(), 600);
      } catch (e) { toast('Obnova zlyhala: ' + e.message); }
    }),
  });
}
void fmtDate; void go;
