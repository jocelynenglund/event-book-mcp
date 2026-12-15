// SEVEN STEPS - the feature's CSS (feature: seven-steps)
// Kept in this folder, not in styles.css, so removing the folder removes the look too. Neutral tokens and the app's accent only: the Event Modeling
// sticky colours are for model content, not for this. Light and dark follow the tokens.

const CSS = `
.s7-strip { display: inline-flex; align-items: center; gap: 6px; flex: 0 0 auto; padding: 3px 6px; margin: 0 0 0 4px; border: 0; border-radius: 6px; background: transparent; color: var(--text-muted); cursor: pointer; font: 600 11px/1.2 var(--font-body, system-ui, sans-serif); vertical-align: middle; }
.s7-strip:hover, .s7-strip:focus-visible { background: var(--surface-hover); color: var(--text); }
.s7-segs { display: inline-flex; gap: 2px; }
.s7-seg { width: 9px; height: 8px; border-radius: 2px; box-sizing: border-box; border: 1px solid var(--text-muted); opacity: .55; }
.s7-seg.done { background: var(--text-muted); border-color: var(--text-muted); opacity: 1; }
.s7-seg.next { border: 2px solid var(--accent); opacity: 1; }
.s7-next { white-space: nowrap; }
.bd-chapter-title .s7-strip { align-self: center; }
.ol-ch-text .s7-strip, .od-sec .s7-strip { align-self: flex-start; margin: 2px 0; padding-left: 0; }
/* a narrow chapter or a phone: the dots stay, the name goes */
.bd-chapter-narrow .s7-next { display: none; }
/* a one-slice chapter has no room beside its name: the dots take a line under it */
.bd-chapter-narrow .bd-chapter-title { flex-wrap: wrap; }
.bd-chapter-narrow .bd-chapter-title .s7-strip { flex: 0 0 100%; margin: 0; padding: 0 0 0 6px; }
@media (max-width: 520px) { .s7-next { display: none; } .s7-seg { width: 8px; } }
.s7-pop { position: fixed; z-index: 1400; width: min(280px, calc(100vw - 16px)); box-sizing: border-box; padding: 12px 14px; border: 1px solid var(--border); border-radius: 10px; background: var(--surface-elevated, var(--surface)); color: var(--text); box-shadow: 0 8px 24px rgba(0,0,0,.22); font: 400 14px/1.35 var(--font-body, system-ui, sans-serif); }
.s7-pop-title { font-weight: 700; margin: 0 0 8px; overflow-wrap: anywhere; }
.s7-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
.s7-row { display: grid; grid-template-columns: 22px 1fr auto; align-items: center; gap: 8px; color: var(--text-muted); }
.s7-row.done { color: var(--text); }
.s7-row.next { color: var(--text); font-weight: 700; }
.s7-tick { width: 20px; height: 20px; border-radius: 50%; border: 1px solid var(--text-muted); display: inline-flex; align-items: center; justify-content: center; font-size: 11px; box-sizing: border-box; }
.s7-row.done .s7-tick { background: var(--text-muted); border-color: var(--text-muted); color: var(--surface); }
.s7-row.next .s7-tick { border: 2px solid var(--accent); }
.s7-state { font-size: 11px; color: var(--text-muted); font-weight: 400; }
.s7-hint { margin: 10px 0 0; padding-top: 8px; border-top: 1px solid var(--border); font-size: 13px; }
`;

export function ensureSevenStepsStyles() {
  if (typeof document === 'undefined' || document.getElementById('s7Styles')) return;
  const style = document.createElement('style');
  style.id = 's7Styles';
  style.textContent = CSS;
  document.head.appendChild(style);
}
