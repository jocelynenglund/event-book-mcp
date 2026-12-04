// EXPORT SHEET - its CSS, added to the page once when the sheet first opens.

const CSS = `
.xs-sec { margin: 14px 0 0; padding-top: 12px; border-top: 1px solid var(--border); }
.xs .sheet-title + .xs-sec { border-top: none; padding-top: 0; margin-top: 4px; }
.xs-h { font: 700 11px var(--font-mono); letter-spacing: .1em; text-transform: uppercase; color: var(--text-muted); margin: 0 0 8px; }
.xs-seg { display: flex; border: 1.5px solid var(--border); border-radius: 12px; overflow: hidden; background: var(--surface); }
.xs-seg-btn { flex: 1 1 0; padding: 10px 6px; border: none; border-left: 1px solid var(--border); background: transparent; color: var(--text); font: 600 14px var(--font-body); cursor: pointer; }
.xs-seg-btn:first-child { border-left: none; }
.xs-seg-btn.on { background: var(--accent); color: var(--accent-text); }
.xs-desc { margin: 8px 2px 10px; font-size: 13px; line-height: 1.35; color: var(--text-muted); }
.xs-opt { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin: 0 2px 10px; font-size: 13px; }
.xs-opt span:nth-child(2) { font-weight: 700; }
.xs-hint { color: var(--text-muted); }
.xs-line { display: block; width: 100%; text-align: left; padding: 10px 12px; border-radius: 12px; border: 1.5px solid var(--border); background: var(--surface); color: var(--text); font-family: var(--font-body); cursor: pointer; margin-bottom: 6px; }
.xs-line-title { display: block; font-weight: 700; font-size: 15px; }
.xs-line-desc { display: block; font-size: 12.5px; color: var(--text-muted); margin-top: 2px; line-height: 1.3; }
`;

let added = false;
export function ensureExportSheetStyles() {
  if (added || typeof document === 'undefined' || !document.head) return;
  added = true;
  const style = document.createElement('style');
  style.dataset.feature = 'export-sheet';
  style.textContent = CSS;
  document.head.appendChild(style);
}
