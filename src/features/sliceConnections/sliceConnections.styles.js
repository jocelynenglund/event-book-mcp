// SLICE CONNECTIONS - the feature's CSS (feature: slice-connections)
// Kept in this folder, not in styles.css, so removing the folder removes the look too. Only opacity changes (no reflow): a slice's
// parts fade in 120 ms and come back in 200 ms.

const CSS = `
[data-component="Board slice header"], [data-component="Board lane"], [data-component="Board scenarios"], [data-component="Board comments"],
[data-component="Outline desk row"], [data-component="Outline row"] { transition: opacity 200ms ease-out; }
.conn-focus [data-conn="off"] { opacity: .35; transition-duration: 120ms; transition-timing-function: ease-in; }
@media (prefers-reduced-motion: reduce) { .conn-focus [data-conn], [data-component="Board slice header"], [data-component="Board lane"] { transition: none; } }
.bd-focus[aria-pressed="true"] { background: var(--accent, var(--surface-hover)); color: var(--accent-text, var(--text)); border-color: var(--accent, var(--border)); }
@media (hover: none) { .bd-focus { display: none; } }
#connChip { position: fixed; top: calc(var(--header-h, 56px) + 10px); left: 50%; transform: translateX(-50%); z-index: 60; pointer-events: none; max-width: calc(100vw - 32px); }
.sc-chip { pointer-events: auto; display: inline-flex; align-items: center; gap: 8px; background: var(--surface-elevated, var(--surface)); color: var(--text); border: 1px solid var(--border);
  border-radius: 999px; padding: 4px 6px 4px 14px; font: 700 13px var(--font-body); box-shadow: 0 2px 10px rgba(0,0,0,.18); }
.sc-chip-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sc-chip-x { border: 0; background: var(--surface-hover); color: var(--text); width: 26px; height: 26px; border-radius: 50%; font-size: 13px; cursor: pointer; }
`;

export function ensureConnectionStyles() {
  if (typeof document === 'undefined' || document.getElementById('scStyles')) return;
  const style = document.createElement('style');
  style.id = 'scStyles';
  style.textContent = CSS;
  document.head.appendChild(style);
}
