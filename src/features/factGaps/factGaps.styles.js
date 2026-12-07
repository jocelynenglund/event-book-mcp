// FACT GAPS - the feature's CSS (feature: fact-gaps)
// Kept in this folder so removing the folder removes the look too. Quiet, dashed: a point still open. Tokens only, so the light and dark looks follow.

const CSS = `
.fgp-marks { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; margin-top: 4px; }
.fgp-mark, .fgp-line { font: inherit; font-size: 11px; line-height: 1.3; cursor: pointer; text-align: left; background: transparent; color: var(--text-muted); border: 1px dashed var(--border); border-radius: 8px; padding: 2px 8px; max-width: 100%; }
.fgp-mark { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fgp-mark:hover, .fgp-mark:focus-visible, .fgp-line:hover, .fgp-line:focus-visible { color: var(--text); border-color: var(--text-muted); }
.bd-head-extras .fgp-marks { flex-direction: column; align-items: flex-start; margin: 26px 0 2px; }
.fgp-more { font-size: 11px; color: var(--text-muted); }
.fgp-lines { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; margin: 4px 0; }
.fgp-tag { font-weight: 700; }
.fgp-where { opacity: .75; }
.od-item > .fgp-lines { padding: 0 12px 6px 44px; }
.fgp-question { margin: 6px 0 12px; }
.fgp-error { color: var(--danger, #b3261e); font-size: 13px; margin: 6px 0; }
`;

export function ensureFactGapsStyles() {
  if (typeof document === 'undefined' || document.getElementById('fact-gaps-styles')) return;
  const el = document.createElement('style');
  el.id = 'fact-gaps-styles';
  el.textContent = CSS;
  document.head.appendChild(el);
}
