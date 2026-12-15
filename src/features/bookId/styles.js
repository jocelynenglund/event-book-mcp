// BOOK ID - the feature's CSS (feature: book-id). Kept in the feature's folder so removing the folder removes the look. Added to the page once.
const CSS = `
.bkid-line { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin: -4px 0 8px; font: 12px var(--font-mono, monospace); color: var(--text-muted); min-width: 0; }
.bkid-label { font-family: var(--font-body, sans-serif); font-size: 11px; opacity: .85; }
.bkid-id { font: 12px var(--font-mono, monospace); user-select: all; overflow-wrap: anywhere; min-width: 0; }
.bkid-copy { font: 600 11px var(--font-body, sans-serif); color: var(--text-muted); background: transparent; border: 1px solid var(--border, rgba(120,110,90,.4)); border-radius: 6px; padding: 5px 10px; min-height: 28px; cursor: pointer; }
.bkid-copy:focus-visible { outline: 2px solid var(--accent, #6b6258); outline-offset: 2px; }
`;

export function ensureBookIdStyles() {
  if (typeof document === 'undefined' || document.getElementById('bookIdStyles')) return;
  const el = document.createElement('style');
  el.id = 'bookIdStyles';
  el.textContent = CSS;
  document.head.appendChild(el);
}
