// WORK ITEM LINKS - the feature's CSS (feature: work-item-links)
// Kept in this folder, not in styles.css, so removing the folder removes the look too. One quiet chip: small, muted, a hairline border,
// no colour per system, no icons. Tokens only, so the light and dark looks follow.

const CSS = `
.wl-chip { font: 600 11px/1.2 var(--font-mono, ui-monospace, monospace); letter-spacing: .01em; white-space: nowrap; cursor: pointer; max-width: 15em; overflow: hidden; text-overflow: ellipsis;
  border: 1px solid var(--border); border-radius: 999px; background: transparent; color: var(--text-muted); padding: 2px 8px; display: inline-block; vertical-align: middle; }
.wl-chip:hover, .wl-chip:focus-visible { color: var(--text); border-color: var(--text-muted); }
.wl-book { display: flex; width: fit-content; align-items: center; gap: 6px; font-size: 12px; color: var(--text-muted); }
#boardSheetContent > .wl-book { margin: 10px 2px 12px; }
.wl-book-label { font: 600 11px/1 var(--font-mono, ui-monospace, monospace); text-transform: uppercase; letter-spacing: .08em; }
.wl-book-label::after { content: ":"; }
/* the board's slice header: hangs on the header's top edge at the left, level with the stage tab on the right, so no header grows or shifts */
.bd-head { position: relative; }
.bd-head .wl-chip { position: absolute; top: 3px; left: 12px; z-index: 2; max-width: calc(100% - 120px); }
/* the board's chapter header: right after the slice count, inside the title that stays pinned */
.bd-chapter-title .wl-chip { align-self: center; margin-left: 4px; flex: 0 1 auto; min-width: 0; }
/* on a phone the board shows no slice chips (the Outline and the slice page do) */
@media (max-width: 700px) { .bd-head-extras .wl-chip { display: none; } .bd-head-extras:not(:has(> :not(.wl-chip))) { display: none; } }
/* the Outline */
.ol-row .wl-chip { align-self: flex-start; margin: 2px 0; }
.ol-ch-text .wl-chip { align-self: flex-start; }
.od-row-links { display: inline-flex; align-items: center; padding: 0 8px; }
/* the slice page */
.sp-links { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin: 6px 0 2px; }
/* the list a chip opens */
.wl-list { list-style: none; margin: 0 0 12px; padding: 0; display: grid; gap: 6px; }
.wl-item { display: flex; align-items: center; gap: 8px; border: 1px solid var(--border); border-radius: 10px; padding: 8px 10px; }
.wl-link { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; color: var(--text); text-decoration: none; }
a.wl-link:hover .wl-label, a.wl-link:focus-visible .wl-label { text-decoration: underline; }
.wl-label { font: 700 14px/1.3 var(--font-mono, ui-monospace, monospace); overflow-wrap: anywhere; }
.wl-host { font-size: 12px; color: var(--text-muted); overflow-wrap: anywhere; }
.wl-remove { flex: none; border: 0; background: transparent; color: var(--text-muted); font-size: 12px; text-decoration: underline; cursor: pointer; padding: 6px; min-height: 32px; }
.wl-line { margin: 0 0 10px; color: var(--text-muted); font-size: 13px; }
.wl-error { margin: 6px 0 10px; color: var(--danger, #c0392b); font-size: 13px; }
`;

export function ensureWorkItemLinksStyles() {
  if (typeof document === 'undefined' || document.getElementById('wlStyles')) return;
  const style = document.createElement('style');
  style.id = 'wlStyles';
  style.textContent = CSS;
  document.head.appendChild(style);
}
