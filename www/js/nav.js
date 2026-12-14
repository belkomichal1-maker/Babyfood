// Navigácia bez cyklických importov: views volajú go()/refresh(), app.js počúva udalosti.
export function go(path) {
  if (location.hash !== '#/' + path) location.hash = '#/' + path;
  else document.dispatchEvent(new CustomEvent('babyfood:changed'));
}
export function refresh() { document.dispatchEvent(new CustomEvent('babyfood:changed')); }
