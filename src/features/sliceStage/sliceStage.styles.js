// SLICE STAGE - the feature's CSS (feature: slice-stage)
// Kept in this folder, not in styles.css, so removing the folder removes the look too. A small folder tab on the top edge, to the right.

const CSS = `
:root { --stage-muted: var(--text-muted); --stage-refined: var(--ink-fill); --stage-building: #1d6fa5; --stage-done: #1a8f4a; --stage-look: #c0392b; --stage-partly: #b45f06; --stage-partly-ink: #fff; --stage-ink: var(--ink-on); }
.ss-tab { font: 700 10px/1 var(--font-mono); letter-spacing: 0.1em; text-transform: uppercase; white-space: nowrap; cursor: pointer;
  border: 1px solid var(--stage-c, var(--stage-muted)); border-radius: 0 0 6px 6px; border-top: 0; background: var(--surface); color: var(--stage-c, var(--stage-muted));
  padding: 3px 8px 3px; display: inline-flex; align-items: center; gap: 4px; }
.ss-tab[data-stage="sketch"], .ss-tab[data-stage="toRefine"] { --stage-c: var(--stage-muted); border-style: dashed; }
.ss-tab[data-stage="refined"] { --stage-c: var(--stage-refined); background: var(--stage-refined); color: var(--stage-ink); }
.ss-tab[data-stage="building"] { --stage-c: var(--stage-building); background: var(--stage-building); color: var(--stage-on, #fff); }
.ss-tab[data-stage="built"], .ss-tab[data-stage="verified"] { --stage-c: var(--stage-done); background: var(--stage-done); color: var(--stage-on, #fff); }
.ss-tab[data-stage="partlyBuilt"] { --stage-c: var(--stage-partly); background: var(--stage-partly); color: var(--stage-partly-ink); }
.ss-tab[data-stage="notBuilt"] { --stage-c: var(--stage-muted); border-style: dashed; }
.ss-tab[data-stage="needsLook"] { --stage-c: var(--stage-look); background: var(--stage-look); color: var(--stage-on, #fff); }
/* The partly built tab says its count too: it wraps to two lines instead of running into its neighbours, and the places it hangs from make room */
.ss-tab[data-stage="partlyBuilt"] { white-space: normal; text-align: left; line-height: 1.3; width: max-content; max-width: 132px; }
.board:has(.ss-tab[data-stage="partlyBuilt"]) .bd-head { padding-top: 42px; }   /* every header on the board, so the titles stay in line */
.board:has(.ss-tab[data-stage="partlyBuilt"]) .bd-head .bd-head-tools { top: 40px; }
.bd-head .ss-tab[data-stage="partlyBuilt"] { overflow: visible; }
.ol-row:has(.ss-tab[data-stage="partlyBuilt"]), .od-row:has(.ss-tab[data-stage="partlyBuilt"]) { padding-top: 46px; }
.ss-mark { font-weight: 700; opacity: .85; }
/* On the board: hangs down from the top edge of the slice's header, inside it, at the right (Jocelyn: it stuck out over the chapter's name) */
.bd-head { position: relative; }
.bd-head:has(.ss-tab) { padding-top: 30px; }
.bd-head:has(.ss-tab) .bd-head-tools { top: 28px; }
.bd-head .ss-tab { position: absolute; top: 0; right: 18px; max-width: calc(100% - 36px); overflow: hidden; text-overflow: ellipsis; z-index: 2; } /* clear of the chapter bracket's end tick, which sits 10px in */
/* In the Outline: hangs from the row's top edge, inside it, at the right */
.ol-row .ss-tab, .od-row .ss-tab { position: absolute; top: 0; right: 10px; z-index: 2; }
.ol-row:has(.ss-tab), .od-row:has(.ss-tab) { padding-top: 22px; }
.od-row { position: relative; }
.ol-row:has(.ss-tab) .ol-step { top: 28px; }   /* the row's own step buttons sit under the tab, not behind it */
.ol-row:has(.ss-tab[data-stage="partlyBuilt"]) .ol-step { top: 52px; }
/* On the slice page: beside the kicker */
.sp-head { position: relative; }
.sp-head .ss-tab { position: absolute; top: 0; right: 0; }
.sp-head:has(.ss-tab[data-stage="partlyBuilt"]) .sp-kicker { padding-right: 140px; }
.ss-pop-word { font: 700 12px var(--font-mono); letter-spacing: 0.1em; text-transform: uppercase; padding: 3px 8px; border-radius: 6px; border: 1px solid var(--stage-muted); margin-right: 6px; }
.ss-pop-word[data-stage="refined"] { background: var(--stage-refined); color: var(--stage-ink); }
.ss-pop-word[data-stage="building"] { background: var(--stage-building); color: #fff; border-color: transparent; }
.ss-pop-word[data-stage="built"], .ss-pop-word[data-stage="verified"] { background: var(--stage-done); color: #fff; border-color: transparent; }
.ss-pop-word[data-stage="partlyBuilt"] { background: var(--stage-partly); color: var(--stage-partly-ink); border-color: transparent; }
.ss-pop-word[data-stage="needsLook"] { background: var(--stage-look); color: #fff; border-color: transparent; }
.ss-note { color: var(--text-muted); }
`;

export function ensureSliceStageStyles() {
  if (typeof document === 'undefined' || document.getElementById('ssStyles')) return;
  const style = document.createElement('style');
  style.id = 'ssStyles';
  style.textContent = CSS;
  document.head.appendChild(style);
}
