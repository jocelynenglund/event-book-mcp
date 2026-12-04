// LIVE BOOKS - the feature's CSS (feature: live-books)
// Kept in the feature's folder, not in styles.css, so removing the folder removes the look too. Added to the page once.
// The chip is a row in the account sheet (features/sync/view.js).

const CSS = `
.lvb-chip { display: inline-flex; align-items: center; gap: 4px; flex: none; }
.lvb-chip[data-state="live"] .lvb-icon { color: var(--c-fg-1a8f4a); }
.lvb-chip[data-state="reconnecting"] .lvb-icon { display: inline-block; animation: lvb-spin 1.2s linear infinite; }
.lvb-chip[data-state="polling"] { color: var(--text-muted); }
@keyframes lvb-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .lvb-chip[data-state="reconnecting"] .lvb-icon { animation: none; } }
`;

export function addLiveBooksStyles() {
  if (document.getElementById('lbStyles')) return;
  const el = document.createElement('style');
  el.id = 'lbStyles';
  el.textContent = CSS;
  document.head.appendChild(el);
}
