import { esc } from '../util.js';

const TILES = [
  ['calendar', '📅', 'Kalendár', 'var(--sky)'],
  ['foods', '🥦', 'Potraviny', 'var(--mint)'],
  ['allergens', '🥜', 'Alergény', 'var(--pink)'],
  ['nutrition', '🔥', 'Výživa a kalórie', 'var(--apricot)'],
  ['digestion', '💩', 'Trávenie', 'var(--beige)'],
  ['growth', '📏', 'Rast', 'var(--butter)'],
  ['safety', '🛡️', 'Bezpečnosť', 'var(--red-bg)'],
  ['firstaid', '🆘', 'Prvá pomoc', 'var(--red-bg)'],
  ['recipes', '🍲', 'Recepty', 'var(--apricot)'],
  ['nutrients', '📚', 'Živiny', 'var(--mint)'],
  ['unsafe', '🚫', 'Nevhodné potraviny', 'var(--pink)'],
  ['methods', '🥄', 'Spôsoby (BLW…)', 'var(--sky)'],
  ['readiness', '🧸', 'Pripravenosť', 'var(--butter)'],
  ['sources', '🔬', 'Odborné zdroje', 'var(--sky)'],
  ['settings', '⚙️', 'Nastavenia a záloha', 'var(--beige)'],
];

export function render() {
  return {
    title: 'Viac',
    html: `<div class="menu-grid">${TILES.map(([r, e, l, bg]) => `<button class="menu-tile" data-act="go" data-href="${r}"><span class="em" style="background:${bg}">${e}</span>${esc(l)}</button>`).join('')}</div>`,
  };
}
