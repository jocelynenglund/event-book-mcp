// CHAPTER CONTEXT - the feature's CSS (feature: chapter-context)
// Kept in this folder, not in styles.css, so removing the folder removes the look too. Neutral tokens only (the accent colour is the user's own and
// is not used here), so the light and dark looks follow. A context is a quiet tag; an external one is dashed and a little filled, and its chapter is
// lightly hatched and muted: stickies stay readable.

const CSS = `
.cc-tag { font: 700 10.5px/1.2 var(--font-mono, ui-monospace, monospace); letter-spacing: .06em; white-space: nowrap; cursor: pointer; max-width: 18em; overflow: hidden; text-overflow: ellipsis;
  border: 1px solid var(--border); border-radius: 999px; background: transparent; color: var(--text-muted); padding: 2px 8px; display: inline-block; vertical-align: middle; }
.cc-tag:hover, .cc-tag:focus-visible { color: var(--text); border-color: var(--text-muted); }
.cc-tag.external { border-style: dashed; border-color: var(--text-muted); background: var(--surface-hover); color: var(--text); }
/* the board's chapter header: after the slice count and the work item chip, inside the title that stays pinned */
.bd-chapter-title .cc-tag { align-self: center; margin-left: 4px; flex: 0 1 auto; min-width: 0; }
/* an external chapter: its name quiet, its columns lightly hatched (under the tap targets) */
.bd-chapter:has(.cc-tag.external) .bd-chapter-name { color: var(--text-muted); }
.cc-backdrop { pointer-events: none; z-index: 1; border-left: 1px dashed var(--border); border-right: 1px dashed var(--border);
  background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--text-muted) 16%, transparent) 0 1px, transparent 1px 10px); }
/* the Outline */
.ol-ch-text .cc-tag, .od-sec .cc-tag { align-self: flex-start; margin: 2px 0; }
.ol-section:has(.cc-tag.external) .ol-ch-name, .od-sec:has(.cc-tag.external) .ol-ch-name { color: var(--text-muted); }
.ol-section:has(.cc-tag.external) .ol-row, .od-sec:has(.cc-tag.external) .od-item { opacity: .8; }
.cc-group-toggle { white-space: nowrap; }
.ol-toolbar:has(.cc-group-toggle) { flex-wrap: wrap; row-gap: 6px; }
.cc-group { display: flex; align-items: baseline; gap: 10px; margin: 18px 2px 6px; padding-bottom: 4px; border-bottom: 1px solid var(--border); color: var(--text); }
.cc-group-name { font: 700 12px/1.2 var(--font-mono, ui-monospace, monospace); text-transform: uppercase; letter-spacing: .08em; }
.cc-group-count { font-size: 12px; color: var(--text-muted); }
.cc-group.external { border-bottom-style: dashed; }
.cc-group.external .cc-group-name { color: var(--text-muted); }
/* the sheet */
.cc-line { margin: 0 0 10px; color: var(--text-muted); font-size: 13px; }
.cc-error { margin: 6px 0 10px; color: var(--danger, #c0392b); font-size: 13px; }
.cc-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 12px; }
.cc-chip { border: 1px solid var(--border); border-radius: 999px; background: transparent; color: var(--text); font: 600 13px/1.2 var(--font-body, inherit); padding: 6px 12px; min-height: 36px; cursor: pointer; }
.cc-chip.picked { background: var(--ink-fill); color: var(--ink-on); border-color: var(--ink-fill); }
.cc-chip.external { border-style: dashed; }
.cc-count { color: var(--text-muted); font-weight: 500; }
.cc-chip.picked .cc-count { color: inherit; opacity: .8; }
.cc-switch { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; border: 1px solid var(--border); border-radius: 12px; background: transparent; color: var(--text); padding: 10px 12px; margin: 4px 0 12px; cursor: pointer; font: inherit; min-height: 48px; }
.cc-switch-track { flex: none; width: 38px; height: 22px; border-radius: 999px; border: 1.5px solid var(--text-muted); position: relative; background: transparent; }
.cc-switch-knob { position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: var(--text-muted); transition: transform .12s ease; }
.cc-switch.on .cc-switch-track { background: var(--ink-fill); border-color: var(--ink-fill); }
.cc-switch.on .cc-switch-knob { transform: translateX(16px); background: var(--ink-on); }
.cc-switch-text { display: flex; flex-direction: column; font-weight: 600; font-size: 14px; }
.cc-applies { font-weight: 400; font-size: 12px; color: var(--text-muted); margin-top: 2px; }
`;

export function ensureChapterContextStyles() {
  if (typeof document === 'undefined' || document.getElementById('ccStyles')) return;
  const style = document.createElement('style');
  style.id = 'ccStyles';
  style.textContent = CSS;
  document.head.appendChild(style);
}
