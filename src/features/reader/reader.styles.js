// The styles of the Reader feature, handed to the app when the view is registered (ui/feed.js registerView): the folder is the whole feature, so
// there is no stylesheet to link and nothing in styles.css. Three layouts of one screen: a desktop spread (contents at the left, two pages, Previous /
// Next below), a phone upright (one column: the slice, then its scenarios) and a phone sideways (the two pages, ‹ › at the edges).
export const readerCss = `
/* Reader: the book read one slice at a time, like pages */
.view-switch button[data-view-switch="reader"] { display: inline-flex; align-items: center; gap: 6px; }
.view-switch button[data-view-switch="reader"] svg { width: 18px; height: 18px; flex: none; }
/* On a phone the switch is tight: the glasses alone (the name stays for screen readers) */
@media (max-width: 480px) {
  .view-switch button[data-view-switch="reader"] svg { width: 17px; height: 17px; }
  .view-switch button[data-view-switch="reader"] span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
}
.reader-view { height: calc(100dvh - var(--header-h, 56px)); display: flex; flex-direction: column; overflow: hidden; position: relative; }
.rd-head { flex: none; position: relative; display: flex; align-items: baseline; gap: 16px; padding: 10px 24px 12px; border-bottom: 1px solid var(--border); }
.rd-head-text { flex: 1; min-width: 0; }
.rd-title { font: 700 18px/1.25 var(--font-body); color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rd-chapter { font: 400 14px/1.3 var(--font-body); color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rd-position { flex: none; font: 400 14px var(--font-body); color: var(--text-muted); }
.rd-progress { position: absolute; left: 0; right: 0; bottom: -1px; height: 3px; background: var(--border); }
.rd-progress-bar { height: 3px; background: var(--ink-fill); }

.rd-main { flex: 1; min-height: 0; display: flex; gap: 24px; padding: 20px 32px 8px; }
.rd-toc { flex: none; width: 220px; display: flex; flex-direction: column; gap: 4px; padding-top: 4px; overflow-y: auto; }
.rd-toc-headrow { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.rd-toc-head { font: 400 14px var(--font-body); color: var(--text-muted); }
.rd-toc-hide, .rd-toc-show { min-width: 44px; min-height: 44px; border: 0; border-radius: 8px; background: none; color: var(--text-muted); font: 700 22px var(--font-body); cursor: pointer; }
.rd-toc-hide:hover, .rd-toc-show:hover { background: var(--surface-hover); color: var(--text); }
.rd-toc-hide:focus-visible, .rd-toc-show:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
.rd-toc-show { display: none; }
.rd-sheet .rd-toc-hide, .rd-sheet .rd-toc-show { display: none; }
.rd-toc-chap { width: 100%; min-height: 44px; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 1px; padding: 6px 12px; border: 0; border-radius: 8px; background: none; color: var(--text); font: 700 15px/1.25 var(--font-body); text-align: left; cursor: pointer; }
.rd-toc-chap:hover:not(:disabled) { background: var(--surface-hover); }
.rd-toc-chap:disabled { cursor: default; color: var(--text-muted); font-weight: 400; }
.rd-toc-chap:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
.rd-toc-count { font: 400 13px var(--font-body); color: var(--text-muted); }
.rd-toc-slices { display: flex; flex-direction: column; gap: 2px; margin: 2px 0 6px 12px; }
.rd-toc-slices .rd-toc-item { width: 100%; }
.rd-toc-item { min-height: 40px; padding: 8px 12px; border: 0; border-radius: 8px; background: none; color: var(--text); font: 400 15px/1.25 var(--font-body); text-align: left; cursor: pointer; }
.rd-toc-item:hover { background: var(--surface-hover); }
.rd-toc-item[aria-current] { background: var(--ink-fill); color: var(--ink-on); font-weight: 700; }
.rd-toc-ref { font-weight: 700; margin-right: 4px; }
.rd-toc-item:focus-visible, .rd-turn:focus-visible, .rd-link:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }

/* The open book: two pages, each scrolling on its own */
.rd-spread { flex: 1; min-width: 0; display: flex; border-radius: 4px; box-shadow: 0 1px 0 rgba(0, 0, 0, 0.04), 0 18px 40px -18px rgba(80, 55, 20, 0.45); overflow: hidden; }
.rd-page { flex: 1; min-width: 0; overflow-y: auto; background: var(--surface); padding: 28px 40px 20px; display: flex; flex-direction: column; gap: 16px; }
.rd-page-left { background-image: linear-gradient(to left, rgba(80, 55, 20, 0.10), transparent 36px); border-radius: 4px 0 0 4px; }
.rd-page-right { background-image: linear-gradient(to right, rgba(80, 55, 20, 0.10), transparent 36px); border-left: 1px solid var(--border); border-radius: 0 4px 4px 0; gap: 14px; }
.rd-runhead { flex: none; margin: -12px 0 -4px; min-height: 16px; font: 400 12px var(--font-body); color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rd-page-right .rd-runhead { text-align: right; }
.rd-kicker { font: 700 15px var(--font-body); color: var(--text-muted); }
.rd-name { margin: -8px 0 0; font: 700 34px/1.18 var(--font-body); color: var(--text); overflow-wrap: anywhere; }
.rd-story { max-width: 46ch; font: 400 18px/1.55 var(--font-body); color: var(--text); white-space: pre-wrap; }
.rd-steps { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 10px; margin-top: 6px; }
.rd-step { display: flex; align-items: center; gap: 10px; }   /* an arrow and the sticky it points to wrap together */
.rd-flow::before { content: "→"; color: var(--arrow); font-size: 20px; }
.rd-step-mock { flex: 1 0 100%; max-width: 100%; }   /* the screen's window takes a row to itself, its arrow at the start of the row it follows */
.rd-step-mock { flex-direction: column; align-items: flex-start; gap: 4px; }
.rd-step-mock .rd-flow::before { content: "↓"; font-size: 18px; }
.rd-mock { margin: 0; width: min(100%, 320px); }
.rd-mock .pad-wire { border: 1px solid var(--c-bd-b4ad9e); border-radius: 5px; overflow: hidden; background: var(--c-bg-ffffff); pointer-events: none; }
.rd-note { width: 168px; padding: 10px 12px; border-radius: var(--note-radius); box-shadow: var(--note-shadow); }
.rd-note[data-type="screen"] { background: var(--note-screen); color: var(--note-screen-text); border: 1.5px solid var(--note-screen-stroke); }
.rd-note[data-type="command"] { background: var(--note-command); color: var(--note-command-text); }
.rd-note[data-type="event"] { background: var(--note-event); color: var(--note-event-text); }
.rd-note[data-type="readModel"] { background: var(--note-readModel); color: var(--note-readModel-text); }
.rd-note[data-type="processor"] { background: var(--note-processor); color: var(--note-processor-text); }
.rd-note-kind { font: 700 12px var(--font-body); opacity: 0.75; }
.rd-note-name { margin: 2px 0 6px; font: 700 16px/1.25 var(--font-body); overflow-wrap: anywhere; }
.rd-field { font: 400 13px/1.4 var(--font-body); overflow-wrap: anywhere; }
.rd-field-name { opacity: 0.75; }
.rd-foot { margin-top: auto; display: flex; align-items: center; justify-content: space-between; gap: 12px; font: 400 13px var(--font-body); color: var(--text-muted); }
.rd-link { min-height: 32px; padding: 0 4px; border: 0; background: none; color: var(--text-muted); font: 700 13px var(--font-body); cursor: pointer; text-decoration: underline; }
.rd-empty { margin: 40px 24px; max-width: 460px; font: 500 18px/1.5 var(--font-body); color: var(--text-muted); }

.rd-scn-head { font: 700 22px var(--font-body); color: var(--text); }
.rd-scn { display: grid; grid-template-columns: 64px minmax(0, 1fr); row-gap: 6px; column-gap: 12px; padding-top: 12px; border-top: 1px solid var(--border); font: 400 15px/1.45 var(--font-body); }
.rd-scn-name { grid-column: 1 / -1; font: 700 16px var(--font-body); }
.rd-lbl { color: var(--text-muted); }
.rd-body { min-width: 0; overflow-wrap: anywhere; }
.rd-chip { display: inline-block; padding: 1px 6px; border-radius: var(--note-radius); font-weight: 700; }
.rd-chip[data-kind="event"] { background: var(--note-event); color: var(--note-event-text); }
.rd-chip[data-kind="command"] { background: var(--note-command); color: var(--note-command-text); }
.rd-chip[data-kind="view"] { background: var(--note-readModel); color: var(--note-readModel-text); }
.rd-chip.rd-refused { padding: 0 6px; border: 1.5px solid var(--c-fg-a8322a); color: var(--c-fg-a8322a); }
.rd-quiet { color: var(--text-muted); font-style: italic; }
.rd-rows { margin-top: 6px; border-collapse: collapse; font-size: 14px; }
.rd-rows th { text-align: left; padding: 2px 16px 2px 0; color: var(--text-muted); font-weight: 400; }
.rd-rows td { padding: 2px 16px 2px 0; border-top: 1px solid var(--border); }

.rd-turns { flex: none; display: flex; align-items: center; gap: 20px; padding: 6px 32px 14px 256px; }
.rd-turn { min-height: 44px; display: inline-flex; align-items: center; gap: 6px; padding: 0 18px; border-radius: 8px; font: 700 16px var(--font-body); cursor: pointer; }
.rd-turn-prev { border: 1px solid var(--border-light); background: var(--surface); color: var(--text); }
.rd-turn-next { border: 0; background: var(--ink-fill); color: var(--ink-on); }
.rd-turn:disabled { visibility: hidden; }   /* no page that way: nothing to tap, and nothing shifts */
.rd-hint { flex: 1; text-align: center; font: 400 14px var(--font-body); color: var(--text-muted); }

/* The Contents button (a phone's way to the contents): hidden where the left column shows */
.rd-contents-btn { display: none; flex: none; align-items: center; gap: 6px; min-height: 44px; padding: 0 12px; border: 1px solid var(--border-light); border-radius: 8px; background: var(--surface); color: var(--text); font: 700 14px var(--font-body); cursor: pointer; }
.rd-contents-btn:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
.rd-sheet .rd-toc { display: flex; width: auto; overflow: visible; padding-top: 0; }

/* Contents folded away (a desk only, this device's choice): the book takes the width, centred; a slim » tab stays at the left edge */
@media (min-width: 901px) and (not ((orientation: landscape) and (max-height: 520px))) {
  .reader-view[data-contents="hidden"] .rd-main { position: relative; justify-content: center; }
  .reader-view[data-contents="hidden"] .rd-toc { position: absolute; left: 0; top: 20px; width: auto; padding: 0; overflow: visible; }
  .reader-view[data-contents="hidden"] .rd-toc > :not(.rd-toc-show) { display: none; }
  .reader-view[data-contents="hidden"] .rd-toc .rd-toc-show { display: block; width: 32px; min-width: 32px; min-height: 64px; padding: 0; border-radius: 0 8px 8px 0; border: 1px solid var(--border-light); border-left: 0; background: var(--surface); }
  .reader-view[data-contents="hidden"] .rd-spread { max-width: 1280px; margin: 0 auto; }
  .reader-view[data-contents="hidden"] .rd-turns { padding-left: 32px; }
  .reader-view[data-contents="hidden"] .rd-contents-btn { display: inline-flex; align-self: center; }
}

/* Narrower than a desk: the contents go, the book fills the width */
@media (max-width: 900px) {
  .rd-main { padding: 16px 16px 8px; }
  .rd-main .rd-toc { display: none; }
  .rd-contents-btn { display: inline-flex; align-self: center; }
  .rd-page { padding: 22px 24px 18px; }
  .rd-turns { padding: 6px 16px 14px; }
}

/* A phone upright: one column, the slice, then its scenarios; Previous and Next in a bar at the bottom */
@media (max-width: 640px) {
  .rd-head { padding: 8px 14px 10px; gap: 8px; }
  .rd-title { font-size: 16px; }
  .rd-main { padding: 0; }
  .rd-spread { display: block; overflow-y: auto; border-radius: 0; box-shadow: none; }
  .rd-page { overflow: visible; padding: 18px 20px 20px; gap: 12px; }
  .rd-runhead { display: none; }   /* the header strip already says both */
  .rd-page-left { border-radius: 0; background-image: none; }
  .rd-page-right { border-radius: 0; border-left: 0; background-image: none; padding-top: 4px; }
  .rd-name { font-size: 28px; }
  .rd-story { font-size: 17px; line-height: 1.5; }
  .rd-steps { flex-direction: column; flex-wrap: nowrap; align-items: stretch; gap: 8px; }
  .rd-flow::before { content: "↓"; font-size: 16px; }
  .rd-step { display: block; }
  .rd-flow { line-height: 12px; padding: 0 0 8px 16px; }
  .rd-note { width: auto; padding: 8px 12px; }
  .rd-scn { grid-template-columns: minmax(0, 1fr); }
  .rd-scn .rd-lbl { margin-top: 2px; }
  .rd-turns { padding: 8px 12px calc(10px + env(safe-area-inset-bottom, 0px)); border-top: 1px solid var(--border); background: var(--bg); }
  .rd-hint { display: none; }
  .rd-turn { flex: 1; justify-content: center; }
}

/* A phone sideways: two pages, a ‹ and a › at the edges in place of the bar */
@media (orientation: landscape) and (max-height: 520px) {
  .rd-head { padding: 3px 14px 6px; align-items: center; }
  .rd-title { font-size: 15px; }
  .rd-head-text { display: flex; align-items: baseline; gap: 8px; } .rd-chapter { font-size: 13px; }
  .rd-main { padding: 8px 52px 10px; gap: 0; }
  .rd-main .rd-toc { display: none; }
  .rd-contents-btn { display: inline-flex; align-self: center; min-height: 44px; }
  .rd-spread { display: flex; overflow: hidden; border-radius: 3px; box-shadow: 0 12px 28px -14px rgba(80, 55, 20, 0.45); }
  .rd-page { overflow-y: auto; padding: 12px 20px 10px; gap: 8px; }
  .rd-page-left { border-radius: 0; background-image: linear-gradient(to left, rgba(80, 55, 20, 0.10), transparent 26px); }
  .rd-page-right { border-radius: 0; background-image: linear-gradient(to right, rgba(80, 55, 20, 0.10), transparent 26px); }
  .rd-runhead { display: block; margin: -6px 0 -2px; min-height: 0; font-size: 11px; }
  .rd-kicker { font-size: 12px; }
  .rd-name { margin-top: -4px; font-size: 21px; }
  .rd-story { font-size: 14px; line-height: 1.4; }
  .rd-steps { flex-direction: row; flex-wrap: wrap; align-items: flex-start; gap: 6px; }
  .rd-flow { display: none; }
  .rd-note { width: 112px; padding: 6px 8px; }
  .rd-note-kind { font-size: 11px; } .rd-note-name { font-size: 13px; margin: 1px 0 3px; } .rd-field { font-size: 11px; line-height: 1.25; }
  .rd-scn-head { font-size: 14px; } .rd-scn { grid-template-columns: 52px minmax(0, 1fr); font-size: 13px; line-height: 1.35; row-gap: 3px; padding-top: 6px; }
  .rd-scn-name { font-size: 14px; }
  .rd-turns { position: absolute; inset: 48px 0 0 0; padding: 0; pointer-events: none; border: 0; background: none; display: block; }
  .rd-turn { position: absolute; top: 0; bottom: 0; width: 44px; min-height: 0; padding: 0; justify-content: center; border: 0; background: none; color: var(--text-muted); pointer-events: auto; }
  .rd-turn-prev { left: 0; } .rd-turn-next { right: 0; background: none; color: var(--text-muted); }
  .rd-turn-label, .rd-hint { display: none; }
  .rd-arrow { font-size: 26px; }
}

/* Like Pages: the top switch has it on every screen, so ☰ does not repeat it */
.burger-item.burger-reader { display: none; }
`;
