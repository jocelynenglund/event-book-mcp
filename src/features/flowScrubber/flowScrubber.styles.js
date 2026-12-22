// FLOW SCRUBBER - the feature's CSS (feature: flow-scrubber)
// Kept in the feature's folder, not in styles.css, so removing the folder removes the look too. Added to the page once, when the sheet module loads.

const CSS = `
.flowsc-btn { display: inline-flex; align-items: center; justify-content: center; min-width: 28px; min-height: 28px; margin: 4px 0 0; padding: 0 6px; border-radius: 14px; background: #fbf8f1; color: #26221c; border: 1px solid rgba(38,34,28,.25); font-size: 15px; line-height: 1; cursor: pointer; }
.flowsc-btn:hover, .flowsc-btn:focus-visible { background: #fbf8f1; outline: 2px solid #26221c; outline-offset: 1px; }
@media (pointer: coarse) { .flowsc-btn { min-width: 44px; min-height: 44px; } }
.flowsc-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 10px; }
.flowsc-chip { min-height: 44px; padding: 0 14px; border: 1px solid var(--border); border-radius: 22px; background: var(--surface); color: var(--text); font: 700 13px var(--font-body); cursor: pointer; }
.flowsc-chip.on { background: var(--text); color: var(--surface); border-color: var(--text); }
.flowsc-grid { display: grid; grid-template-columns: 1fr; gap: 10px; }
.flowsc-scrubber { display: contents; }
.flowsc-bar { order: 1; display: flex; align-items: center; gap: 8px; }
.flowsc-bar .sheet-btn { flex: 0 0 44px; width: 44px; min-width: 44px; height: 44px; margin: 0; padding: 0; font-size: 22px; line-height: 1; }
.flowsc-bar .sheet-btn:disabled { opacity: .35; cursor: default; }
.flowsc-range { flex: 1 1 auto; width: auto; min-width: 0; margin: 0; height: 44px; accent-color: var(--text); }
.flowsc-count { order: 2; font: 700 13px var(--font-body); color: var(--text-muted); text-align: center; }
.flowsc-story { order: 3; }
.flowsc-rm { order: 4; padding: 8px 10px; border-radius: 8px; background: var(--note-readmodel, #cdeac3); color: var(--text); border-left: 4px solid var(--readmodel); }
@media (min-width: 640px) {
  .flowsc-grid { grid-template-columns: 1fr 1fr; align-items: start; }
  .flowsc-bar, .flowsc-count { grid-column: 1 / -1; }
  .flowsc-story { order: 3; } .flowsc-rm { order: 4; }
}
.flowsc-story-name, .flowsc-rm-name { font: 700 13px var(--font-body); margin-bottom: 4px; }
.flowsc-events { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; }
.flowsc-event { padding: 6px 8px; border-radius: 8px; border-left: 4px solid var(--border); font: 400 13px var(--font-body); overflow-wrap: anywhere; }
.flowsc-n { display: inline-block; min-width: 1.4em; color: var(--text-muted); font-weight: 700; }
.flowsc-slice { display: block; font-weight: 700; }
.flowsc-event.before { border-left-style: dashed; }
.flowsc-event.done { color: var(--text); border-left-color: var(--event); }
.flowsc-event.now { background: var(--note-event); color: var(--note-event-text); border-left-color: var(--event); }
.flowsc-event.later { color: var(--text-muted); opacity: .6; }
.flowsc-fields { margin: 0; display: flex; flex-direction: column; gap: 2px; }
.flowsc-field { display: flex; gap: 8px; font: 400 13px var(--font-body); overflow-wrap: anywhere; }
.flowsc-field dt { font-weight: 700; flex: 0 0 auto; }
.flowsc-field dt::after { content: ':'; }
.flowsc-field dd { margin: 0; }
.flowsc-field.waiting { color: var(--text-muted); font-style: italic; opacity: .75; }
.flowsc-field.waiting dt::after { content: ''; }
.flowsc-check { margin: 6px 0 0; font: 700 13px var(--font-body); }
.flowsc-check.ok { color: #1f5a2c; }
.flowsc-check.off { color: #9a3412; }
.flowsc-note, .flowsc-left { margin: 6px 0 0; font: 400 12px var(--font-body); color: var(--text-muted); }
.flowsc-disagree { margin: 6px 0 0; padding: 0; list-style: none; font: 700 13px var(--font-body); color: var(--status-error); }
`;

let added = false;
export function ensureFlowScrubberStyles() {
  if (added || typeof document === 'undefined' || !document.head) return;
  added = true;
  const style = document.createElement('style');
  style.dataset.feature = 'flow-scrubber';
  style.textContent = CSS;
  document.head.appendChild(style);
}
