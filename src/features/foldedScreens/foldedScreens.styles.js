// FOLDED SCREENS - the feature's own CSS (feature: folded-screens). Added to the page once, when the parts load.

const CSS = `
/* Folded: the card keeps its label, title and badges; the rest (.bd-card-body) is hidden, so the row no longer depends on the sketch */
.bd-card[data-screen-folded] > .bd-card-body { display: none; }
.bd-card[data-screen-folded] { align-content: start; }
.bd-card[data-screen-folded]::after { content: '▾'; position: absolute; right: 10px; bottom: 5px; font-size: 11px; line-height: 1; opacity: .5; }
.bd-card[data-screen-folded].fsc-open::after { display: none; }
/* The face is the sticky's one button; its ⋮ and 🔗 are buttons beside it, at the corner where the little screen icon was */
.bd-card[data-screen-folded]::before { display: none; }
.fsc-face {
  display: grid; gap: 1px; width: 100%; margin: 0; padding: 0 40px 0 0; border: 0; background: none; color: inherit; font: inherit;
  text-align: left; cursor: pointer; min-height: 32px; align-content: start;
}
.fsc-face:focus-visible, .fsc-tools button:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; border-radius: 6px; }
.fsc-tools { position: absolute; top: 4px; right: 4px; display: flex; align-items: center; gap: 2px; }
.fsc-tools button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font-family: var(--font-body); }
.fsc-tools .bd-card-more { width: 30px; height: 30px; }
.fsc-tools .bd-card-places { padding: 1px 6px; background: rgba(0, 0, 0, 0.5); color: #fff; }
/* Open: the card's body floats over the board (fixed, so nothing underneath moves). The sticky stops tilting: a transform would make it the
   box the floating card is placed in */
.bd-card[data-screen-folded].fsc-open, .bd-card[data-screen-folded].fsc-open:active { transform: none; transition: none; z-index: 60; }
.bd-card[data-screen-folded].fsc-open > .bd-card-body {
  display: flex; flex-direction: column; gap: 3px; position: fixed; z-index: 200; box-sizing: border-box;
  -webkit-tap-highlight-color: transparent; padding: 0 12px 12px; max-height: calc(100dvh - 76px); overflow: auto; cursor: default;
  background: var(--note-screen); color: var(--note-screen-text); border: 1.5px solid var(--note-screen-stroke);
  border-radius: var(--note-radius); box-shadow: 0 12px 34px rgba(0, 0, 0, .3);
}
.fsc-bar { display: none; }
.fsc-open .fsc-bar { display: flex; align-items: center; gap: 4px; position: sticky; top: 0; margin: 0 -12px 4px; padding: 8px 10px 6px 12px; background: inherit; z-index: 1; }
.fsc-title { flex: 1; min-width: 0; font: 700 15px/1.15 var(--font-display); overflow-wrap: anywhere; }
.fsc-read, .fsc-close {
  flex: none; display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; margin: -8px 0;
  padding: 0 8px; border: 0; border-radius: 8px; background: none; color: inherit; font: 700 12px var(--font-body); cursor: pointer; text-decoration: underline;
}
.fsc-close { min-width: 44px; text-decoration: none; font-size: 15px; margin-right: -6px; }
.fsc-read:hover, .fsc-close:hover, .fsc-read:focus-visible, .fsc-close:focus-visible { background: rgba(0, 0, 0, .1); }
/* Printed: in full */
@media print { .bd-card[data-screen-folded] > .bd-card-body { display: contents; } .bd-card[data-screen-folded]::after { display: none; } }
`;

let added = false;
export function ensureFoldedScreenStyles() {
  if (added || typeof document === 'undefined' || !document.head) return;
  added = true;
  const style = document.createElement('style');
  style.dataset.feature = 'folded-screens';
  style.textContent = CSS;
  document.head.appendChild(style);
}
