// EMD - the feature's CSS (feature: emd)
// Kept in the feature's folder, not in styles.css, so removing the folder removes the look too. Added to the page once.

const CSS = `
.emd-section { margin: 10px 0; }
.emd-where { font-weight: 700; overflow-wrap: anywhere; }
.emd-clean { margin: 10px 0; font: 500 14px var(--font-body); }
`;

let added = false;
export function ensureEmdStyles() {
  if (added || typeof document === 'undefined' || !document.head) return;
  added = true;
  const style = document.createElement('style');
  style.dataset.feature = 'emd';
  style.textContent = CSS;
  document.head.appendChild(style);
}
