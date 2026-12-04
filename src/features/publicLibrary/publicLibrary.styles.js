// PUBLIC LIBRARY - the feature's own CSS (feature: public-library). Added to the page once, when the feature starts.

const CSS = `
.pl-book .pl-mark { position: absolute; top: 6px; right: 5px; padding: 0 4px; border-radius: 3px; background: var(--c-bg-f6e6bd-a09); color: var(--c-fg-2a1a06); font: 800 8px var(--font-mono); letter-spacing: .08em; text-transform: uppercase; }
.ed-public .ed-shelf { min-height: 190px; }
/* The plate stays readable: the books stand on the plank (no sinking into it, and the leaning last one clears it) and the plate is drawn above them */
.ed-public .ed-book { margin-bottom: 0; }
.ed-public .ed-plank { height: 44px; padding-top: 14px; }
.ed-public .ed-plate { position: relative; z-index: 2; }
.pl-try { position: absolute; top: -10px; left: 50%; transform: translateX(-50%) rotate(-4deg); background: var(--c-bg-e0603a); color: #fff; font: 700 9px var(--font-mono); letter-spacing: .08em; text-transform: uppercase; padding: 3px 7px; border-radius: 5px; white-space: nowrap; z-index: 3; box-shadow: 0 2px 4px rgba(0, 0, 0, .4); }
.fv { max-width: 720px; margin: 0 auto; padding: 18px 18px 110px; }
.fv-hero h1 { font: 700 24px/1.15 var(--font-body); margin: 0 0 8px; letter-spacing: -.01em; }
.fv-hero p { margin: 0; color: var(--text-muted); font-size: 14.5px; line-height: 1.4; }
.fv-sec { font: 700 11px var(--font-mono); letter-spacing: .12em; text-transform: uppercase; color: var(--text-muted); margin: 20px 2px 8px; }
.fv-choices { display: grid; gap: 10px; }
.fv-choice { display: flex; align-items: center; gap: 14px; text-align: left; padding: 10px 14px; border-radius: 16px; background: var(--surface); border: 1.5px solid var(--border); color: var(--text); font-family: var(--font-body); cursor: pointer; box-shadow: 0 2px 0 var(--border); }
.fv-choice b { display: block; font-size: 18px; margin-bottom: 2px; }
.fv-d { font-size: 14px; color: var(--text-muted); line-height: 1.3; }
.fv-go { margin-left: auto; font-size: 22px; color: var(--text-muted); }
.fv-ic { flex: 0 0 auto; width: 52px; height: 52px; border-radius: 13px; display: grid; place-items: center; position: relative; }
.fv-md { font: 700 13px var(--font-mono); color: var(--text); }
.fv-n { position: absolute; border-radius: 2px; width: 20px; height: 16px; box-shadow: 0 1px 2px rgba(0, 0, 0, .3); }
.fv-signin { margin-top: 18px; padding-left: 4px; font-size: 14px; color: var(--text-muted); }
.fv-signin a { color: var(--text); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
@media (min-width: 900px) {
  .fv { max-width: 860px; padding-top: 40px; }
  .fv-hero h1 { font-size: 36px; }
  .fv-hero p { font-size: 16px; }
  .fv-choices { grid-template-columns: repeat(3, 1fr); }
  .fv-choice { flex-direction: column; align-items: flex-start; padding: 20px; }
  .fv-go { display: none; }
  .fv-signin { text-align: center; }
}
.fv-back { display: inline-block; margin: 0 0 12px; padding: 6px 2px; background: none; border: 0; color: var(--text); font: 700 14px var(--font-body); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.fv-about { padding-top: 0; padding-bottom: 110px; }
.fv-steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; counter-reset: fvs; }
.fv-step { counter-increment: fvs; display: grid; gap: 2px; padding: 10px 14px 10px 18px; border-radius: 14px; background: var(--surface); border: 1.5px solid var(--border); position: relative; overflow: hidden; }
.fv-step::before { content: counter(fvs); position: absolute; right: 12px; top: 6px; font: 700 12px var(--font-mono); color: var(--text-muted); }
.fv-stepmark { position: absolute; left: 0; top: 0; bottom: 0; width: 6px; background: var(--note-screen); }
.fv-step[data-step="board"] .fv-stepmark { background: var(--note-command); }
.fv-step[data-step="outline"] .fv-stepmark { background: var(--note-event); }
.fv-step[data-step="build"] .fv-stepmark { background: var(--note-readModel); }
.fv-step b { font-size: 16px; }
.fv-p { margin: 0 0 10px; font-size: 14.5px; line-height: 1.45; color: var(--text); }
.fv-origin, .fv-credit { font-size: 13px; color: var(--text-muted); }
.fv-credit { margin-top: 18px; }
.fv-credit a { color: inherit; }
@media (min-width: 900px) { .fv-steps { grid-template-columns: repeat(4, 1fr); } }
.pl-sheet .pl-line { margin: 6px 0 10px; color: var(--text-muted); }
.pl-sheet .pl-in { color: var(--text); font-weight: 700; }
.pl-link { display: block; text-align: center; text-decoration: none; margin-top: 8px; }
.pl-sheet .sheet-btn[disabled] { opacity: .5; cursor: default; }
.pl-warn { margin: 10px 0; padding: 10px 12px; border-radius: 10px; background: var(--c-bg-fde9c8); color: var(--c-fg-4a2a06); font-weight: 600; font-size: 14px; }
.pl-goes { margin: 0 0 10px; font-size: 13px; color: var(--text-muted); }
.pl-goes b { display: block; color: var(--text); font-size: 12px; text-transform: uppercase; letter-spacing: .06em; }
.pl-label { display: block; margin: 8px 0 4px; font-size: 12px; font-weight: 700; color: var(--text-muted); }
.pl-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.pl-shelves { display: grid; gap: 4px; }
.pl-dons { margin: 6px 4px 14px; padding: 10px 12px 4px; border-radius: 14px; background: var(--surface); border: 1.5px solid var(--border); }
.pl-dons-waiting { border-color: var(--c-bd-e0603a); }
.pl-dons-head { margin: 0 0 6px; font: 700 11px var(--font-mono); letter-spacing: .12em; text-transform: uppercase; color: var(--text-muted); }
.pl-dons-head i { font-style: normal; margin-left: 4px; }
.pl-don-list { list-style: none; margin: 0; padding: 0; }
.pl-don { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; padding: 9px 0; border-top: 1px solid var(--border); }
.pl-don:first-child { border-top: 0; }
.pl-don-title { flex: 1 1 160px; min-width: 0; font: 700 15px var(--font-body); color: var(--text); text-align: left; background: none; border: 0; padding: 0; }
button.pl-don-title { text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.pl-don-status { flex: 1 1 100%; order: 3; font-size: 13px; color: var(--text-muted); }
.pl-don-declined .pl-don-status { color: var(--c-fg-a23b1d); }
.pl-don-accepted .pl-don-status { color: var(--c-fg-2f6a4f); }
.pl-don-note { flex: 1 1 100%; order: 4; font-size: 13px; color: var(--text); }
.pl-don-acts { flex: 1 1 100%; order: 5; display: flex; flex-wrap: wrap; gap: 8px; }
.pl-don-act { flex: 0 0 auto; }
.pl-don-stamp { flex: 1 1 100%; order: 4; }
/* A donated-by stamp: the credit's words, and a small seal in the donor's house colours */
.pl-stamp { display: inline-flex; align-items: center; gap: 8px; max-width: 100%; padding: 3px 10px 3px 4px; border: 1.5px dashed var(--c-bd-a23b1d); border-radius: 999px; color: var(--c-fg-8a2f16); background: rgba(162, 59, 29, .06); font: 700 12.5px var(--font-body); letter-spacing: .02em; transform: rotate(-.6deg); }
.pl-stamp-plain { padding-left: 10px; border-color: var(--border); color: var(--text-muted); background: transparent; }
.pl-stamp-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pl-seal { flex: 0 0 auto; display: inline-grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--sb); color: var(--si); box-shadow: inset 0 0 0 1.5px var(--sr), 0 0 0 1px rgba(0, 0, 0, .15); font: 700 9px/1 var(--font-mono); letter-spacing: .02em; }
.pl-seal-hanging { box-shadow: inset 0 0 0 1.5px var(--sb), inset 0 0 0 2.5px var(--si), 0 0 0 1px rgba(0, 0, 0, .15); }
.pl-seal-bronze { border-radius: 46% 46% 50% 50% / 55% 55% 45% 45%; }
.pl-seal-stone { border-radius: 6px; }
.pl-credit { margin: 8px 0 0; padding: 0; border: 0; min-width: 0; }
.pl-opt { display: flex; align-items: center; gap: 8px; padding: 6px 0; font-size: 14px; cursor: pointer; }
.pl-opt-off { color: var(--text-muted); cursor: default; }
.pl-stampbox { margin: 8px 0 2px; min-height: 34px; }
.pl-nudge { margin-top: 6px; }
.pl-stamps { list-style: none; margin: 2px 4px 12px; padding: 0; display: grid; gap: 6px; }
.pl-stamps li { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; font-size: 13px; }
.pl-stamps li > b { flex: 0 1 auto; }
.sc-banner:has(.sc-stamp) { flex-wrap: wrap; row-gap: 4px; padding-bottom: 6px; }
.sc-stamp { order: 5; flex: 1 1 100%; min-width: 0; margin: 0; }
.sc-stamp .pl-stamp { padding: 1px 8px 1px 3px; font-size: 11px; }
.sc-stamp .pl-seal { width: 20px; height: 20px; font-size: 7.5px; }
.sl-stamp { margin: 4px 0 8px; }
`;

let added = false;
export function ensurePublicLibraryStyles() {
  if (added || typeof document === 'undefined' || !document.head) return;
  added = true;
  const style = document.createElement('style');
  style.dataset.feature = 'public-library';
  style.textContent = CSS;
  document.head.appendChild(style);
}
