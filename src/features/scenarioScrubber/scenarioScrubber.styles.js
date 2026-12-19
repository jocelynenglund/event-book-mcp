// SCENARIO SCRUBBER - the feature's CSS (feature: scenario-scrubber)
// Kept in the feature's folder, not in styles.css, so removing the folder removes the look too. Added to the page once, when the sheet module loads.

const CSS = `
.scrub-wrap { flex: 1 1 100%; }
.scrub-wrap .scrub-toggle { width: 100%; }
.scrub-toggle { min-height: 44px; }
.scrub { margin: 8px 0 4px; padding: 10px; border: 1px solid var(--border); border-radius: 12px; background: var(--surface); }
.scrub-bar { display: flex; align-items: center; gap: 8px; }
.scrub-bar .sheet-btn { flex: 0 0 44px; width: 44px; min-width: 44px; height: 44px; margin: 0; padding: 0; font-size: 22px; line-height: 1; }
.scrub-bar .sheet-btn:disabled { opacity: .35; cursor: default; }
.scrub-range { flex: 1 1 auto; width: auto; min-width: 0; margin: 0; height: 44px; accent-color: var(--text); }
.scrub-count { margin: 2px 0 8px; font: 700 13px var(--font-body); color: var(--text-muted); text-align: center; }
.scrub-view { display: grid; grid-template-columns: 1fr; gap: 10px; }
@media (min-width: 560px) { .scrub-view { grid-template-columns: 1fr 1fr; } }
.scrub-events { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; }
.scrub-event { padding: 6px 8px; border-radius: 8px; border-left: 4px solid var(--border); font: 400 13px var(--font-body); overflow-wrap: anywhere; }
.scrub-event .scrub-n { display: inline-block; min-width: 1.4em; color: var(--text-muted); font-weight: 700; }
.scrub-event.done { color: var(--text); border-left-color: var(--event); }
.scrub-event.now { background: var(--note-event); color: var(--note-event-text); border-left-color: var(--event); font-weight: 700; }
.scrub-event.later { color: var(--text-muted); opacity: .6; }
.scrub-rm { padding: 8px 10px; border-radius: 8px; background: var(--note-readmodel, #cdeac3); color: var(--text); border-left: 4px solid var(--readmodel); }
.scrub-rm-name { font: 700 13px var(--font-body); margin-bottom: 4px; }
.scrub-fields { margin: 0; display: flex; flex-direction: column; gap: 2px; }
.scrub-field { display: flex; gap: 8px; font: 400 13px var(--font-body); overflow-wrap: anywhere; }
.scrub-field dt { font-weight: 700; flex: 0 0 auto; }
.scrub-field dt::after { content: ':'; }
.scrub-field dd { margin: 0; }
.scrub-field.waiting { color: var(--text-muted); font-style: italic; opacity: .75; }
.scrub-field.waiting dt::after { content: ''; }
.scrub-field.differs dd { font-weight: 700; text-decoration: underline wavy var(--status-error); }
.scrub-differs { margin: 6px 0 0; padding: 0; list-style: none; font: 700 13px var(--font-body); color: var(--status-error); }
.scrub-none { margin: 0; font: 400 13px var(--font-body); color: var(--text-muted); }
`;

let added = false;
export function ensureScenarioScrubberStyles() {
  if (added || typeof document === 'undefined' || !document.head) return;
  added = true;
  const style = document.createElement('style');
  style.dataset.feature = 'scenario-scrubber';
  style.textContent = CSS;
  document.head.appendChild(style);
}
