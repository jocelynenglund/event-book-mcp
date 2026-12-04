// HOME - the feature's own CSS (feature: home). Added to the page once, when the feature starts.

const CSS = `
/* The header's own buttons for the Bookshelves: ＋ New and the items of ☰ that belong to it */
.hm-only { display: none; }
body.library-mode .hm-only { display: inline-flex; }
body.library-mode .burger-item.hm-only { display: block; }
.hm-only[hidden] { display: none !important; }
@media (max-width: 999px) { body.library-mode .header { gap: 6px; } body.library-mode .header-title { min-width: 0; } body.library-mode .hm-newbtn { padding: 0 12px; } body.library-mode .hd-brand-word { font-size: 20px; white-space: nowrap; } }
.hm-newbtn { align-items: center; gap: 4px; height: 38px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--accent); background: var(--accent); color: var(--accent-text); font: 700 14px var(--font-body); cursor: pointer; }

/* The page: a phone stacks the sign slot, the title and desk, This week, the shelves; a wide screen puts the sign and This week in a right column */
.home { display: flex; flex-direction: column; gap: 6px; }
.home-sign-slot:empty { display: none; }
.home-top { min-width: 0; order: 1; }
.hm-week, .hm-publicblock { order: 2; }
.home-shelves { min-width: 0; order: 3; }
@media (min-width: 1000px) {
  /* Two columns that flow on their own: the left (desk, filter, shelves) runs straight up under the desk, the right (sign, This week) stacks beside it, This week right under the sign whatever the left does (it comes before the left in the page, so a float starts at the top) */
  .home { display: flow-root; }
  .home-top, .home-shelves { margin-right: 412px; }
  .home-sign-slot, .hm-week, .hm-publicblock { float: right; clear: right; width: 380px; box-sizing: border-box; }
  .home-top .lb-head { margin-top: 0; }
}

.hm-bar { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.hm-h { margin: 0; font: italic 700 17px var(--font-display); color: var(--text); display: flex; align-items: center; gap: 8px; }
.hm-h3 { font-size: 15px; }
.hm-h-week { font: 700 21px var(--font-display); font-style: normal; }
.hm-dot { width: 13px; height: 13px; border-radius: 50%; border: 1.5px solid var(--text-muted); position: relative; flex: 0 0 auto; }
.hm-dot::after { content: ''; position: absolute; inset: 3px; border-radius: 50%; background: var(--text-muted); }
.hm-link { border: none; background: none; color: var(--jam-text); font: 700 13px var(--font-body); cursor: pointer; padding: 4px 0; }

/* On your desk: manuscript covers on a pad */
.hm-desk { margin: 4px 0 14px; padding: 10px 12px 14px; border-radius: 16px; background: var(--c-bg-efe5d0); border: 1px solid var(--border); }
@media (min-width: 1000px) { .hm-desk:not(.expanded) .hm-cover { flex: 1 1 0; min-width: 0; } .hm-desk:not(.expanded) .hm-covers { overflow: hidden; } }
.hm-covers { display: flex; gap: 12px; overflow-x: auto; padding: 14px 4px 6px; scrollbar-width: none; }
.hm-desk.expanded .hm-covers { flex-wrap: wrap; overflow: visible; }
.hm-cover { position: relative; flex: 0 0 150px; min-height: 126px; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 0 0 10px; border: 1px solid rgba(60, 40, 15, .22); border-radius: 6px; background: var(--surface); color: var(--text); font-family: var(--font-body); text-align: left; cursor: pointer; transform: rotate(var(--tilt, 0deg)); box-shadow: 0 2px 0 rgba(60, 40, 15, .18), 0 6px 10px -6px rgba(60, 40, 15, .5); overflow: visible; }
.hm-cover-title { align-self: stretch; padding: 12px 12px 8px; margin-bottom: 6px; border-radius: 5px 5px 0 0; background: var(--tone); color: #fff; font: 700 15px/1.15 var(--font-display); overflow-wrap: anywhere; }
.hm-tone-0 { --tone: #4f86c6; } .hm-tone-1 { --tone: #cf7a3e; } .hm-tone-2 { --tone: #4f9a5b; } .hm-tone-3 { --tone: #8a6fc4; } .hm-tone-4 { --tone: #b4524a; }
.hm-cover-app { padding: 0 12px; font: 700 13px var(--font-body); }
.hm-cover-edited { padding: 0 12px; font: 400 12px var(--font-body); color: var(--text-muted); }
.hm-stand { margin: 6px 12px 0; padding: 2px 9px; border-radius: 999px; font: 700 11.5px var(--font-body); background: var(--c-bg-e8e0cf); color: var(--text-muted); }
.hm-stand i { font-style: normal; }
.hm-stand-typesetting { background: var(--c-bg-e6dcf6); color: var(--c-fg-4b3a86); }
.hm-stand-press { background: var(--c-bg-f6dfcc); color: var(--c-fg-8a4a17); }
.hm-stand-desk { background: var(--c-bg-dcefd9); color: var(--c-fg-2c6a35); }
.hm-cover-mark { position: absolute; top: -8px; right: 14px; }
.hm-mark-typesetting, .hm-mark-press { width: 14px; height: 30px; background: var(--c-bg-8a6fc4); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%); }
.hm-mark-press { background: var(--c-bg-d86a33); }
.hm-mark-desk { width: 14px; height: 30px; border: 2px solid var(--c-bd-9aa3ad); border-radius: 8px; top: -12px; }

/* This week */
.hm-week { margin: 6px 0 14px; padding: 14px 14px 12px; border-radius: 16px; background: var(--surface); border: 1px solid var(--border); box-shadow: 0 1px 0 rgba(60, 40, 15, .06); }
.hm-range { font: 400 13px var(--font-body); color: var(--text-muted); }
.hm-sub { display: flex; align-items: center; gap: 10px; margin: 4px 0 10px; font: 700 10.5px var(--font-mono); letter-spacing: .14em; text-transform: uppercase; color: var(--text-muted); }
.hm-sub span:first-child { color: var(--c-fg-b5541c); }
.hm-sub i { flex: 1; border-top: 1px dashed var(--border-light); }
.hm-cards { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.hm-card { display: flex; flex-direction: column; gap: 2px; padding: 8px 7px 6px; min-height: 104px; border: 1px solid var(--border); border-radius: 4px; background: var(--c-bg-fffdf6); box-shadow: 1px 1px 0 var(--border-light); }
.hm-n { font: 700 22px/1 var(--font-display); }
.hm-lab { font: 400 9.5px/1.15 var(--font-mono); letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); }
.hm-delta { font: italic 600 11px var(--font-display); min-height: 14px; }
.hm-nrow { display: flex; align-items: baseline; gap: 4px; white-space: nowrap; }
.hm-sofar, .hm-last { font: 400 9px/1.2 var(--font-mono); color: var(--text-muted); letter-spacing: 0; }
.hm-last { display: block; }
.hm-up { color: var(--c-fg-2c5fa8); } .hm-down { color: var(--c-fg-b5541c); } .hm-flat { color: var(--text-muted); }
.hm-bars { margin-top: auto; fill: var(--c-bg-b9a77f); } .hm-bars rect:last-child { fill: var(--jam); } .hm-bars .hm-zero { fill: var(--border); }
.hm-blank .hm-n, .hm-nil .hm-n { color: var(--c-fg-b8ad9a); }
.hm-rule { margin-top: auto; border-top: 1px dotted var(--border-light); }
.hm-note { margin: 10px 0 2px; text-align: center; font: italic 400 15px/1.35 var(--font-display); color: var(--text-muted); }
.hm-more, .hm-tray { margin-top: 14px; }
.hm-list { list-style: none; margin: 8px 0 0; padding: 0; border: 1px solid var(--border); border-radius: 8px; background: var(--c-bg-fffdf6); }
.hm-list > li + li { border-top: 1px solid var(--border); }
.hm-run, .hm-tray-row { display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 12px; border: none; background: none; color: var(--text); font-family: var(--font-body); text-align: left; cursor: pointer; }
.hm-run-name { font: 700 14.5px var(--font-display); flex: 1 1 auto; min-width: 0; }
.hm-run .hm-bars { fill: var(--c-bg-8f7f60); flex: 0 0 auto; }
.hm-stamps { display: flex; flex-wrap: wrap; gap: 4px; justify-content: flex-end; max-width: 150px; }
.hm-stamp { padding: 0 5px; border: 1.5px solid currentColor; border-radius: 3px; font: 700 10px/1.5 var(--font-mono); letter-spacing: .05em; transform: rotate(-1.5deg); }
.hm-stamp-refined { color: var(--c-fg-b0841c); } .hm-stamp-built { color: var(--c-fg-2c7a4b); } .hm-stamp-published { color: var(--c-fg-2c5fa8); }
.hm-go { color: var(--text-muted); font-size: 18px; }
.hm-moves { list-style: none; margin: 8px 0 0; padding: 8px 10px; border-radius: 8px; background: var(--c-bg-f3ead6); border: 1px solid var(--border); font-size: 13px; }
.hm-moves li { padding: 0; }
.hm-move-open { display: flex; gap: 10px; width: 100%; padding: 4px 4px; border: none; border-radius: 6px; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.hm-move-open:hover { background: rgba(60, 40, 15, .07); }
.hm-move-open:focus-visible { outline: 2px solid var(--accent, var(--c-bd-8a6fc4)); outline-offset: 1px; }
.hm-moves, .hm-card, .hm-press-row > .hm-press-text, .hm-proof, .hm-bar { cursor: default; }
.hm-time { flex: 0 0 108px; white-space: nowrap; font: 400 12px var(--font-mono); color: var(--text-muted); }
.hm-move i { font-style: normal; }
.hm-press-row { padding: 10px 12px; font-size: 13.5px; display: flex; flex-direction: column; gap: 6px; }
.hm-press-open { all: unset; cursor: pointer; display: block; } .hm-press-open:focus-visible { outline: 2px solid var(--accent, var(--c-bd-8a6fc4)); outline-offset: 2px; }
.hm-stalled { opacity: .6; } .hm-stalled .hm-press-text { color: var(--text-muted); }
.hm-sheets { display: flex; gap: 3px; } .hm-sheets i { width: 16px; height: 12px; border-radius: 2px; background: var(--c-bg-e4dccb); border: 1px solid var(--border-light); } .hm-sheets i.on { background: var(--readModel); border-color: var(--c-bd-4f9a5b); }
.hm-press-sub { font: 400 12px var(--font-body); color: var(--text-muted); }
.hm-slips { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 8px; padding: 8px; border-radius: 10px; background: var(--c-bg-c9a56a); box-shadow: inset 0 0 0 2px #a98456; }
.hm-slip { display: flex; align-items: baseline; gap: 8px; padding: 9px 12px; border: none; border-radius: 3px; background: var(--c-bg-fffbea); color: var(--text); font: 600 14px var(--font-body); cursor: pointer; box-shadow: 0 1px 0 rgba(60, 40, 15, .3); text-align: left; }
.hm-slip span small { display: block; font: 400 11px var(--font-body); color: var(--text-muted); margin-top: 1px; }
.hm-slip b { font: 700 22px var(--font-display); color: var(--c-fg-b5541c); }
.hm-weektoggle { display: none; width: 100%; margin-top: 12px; padding: 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--text); font: 700 14px var(--font-body); cursor: pointer; }
.hm-tray-list { margin-top: 10px; }
.hm-tray-n { font: 400 12.5px var(--font-body); color: var(--text-muted); }

/* A phone: This week is a card that starts closed: three numbers and the tray; the rest opens with its button */
@media (max-width: 999px) {
  .hm-weektoggle { display: block; }
  .hm-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .hm-week[data-open="false"] .hm-extra, .hm-week[data-open="false"] .hm-more { display: none; }
  .hm-week[data-open="false"] .hm-card .hm-bars { display: none; }
  .hm-card { min-height: 84px; }
  .hm-cover { flex-basis: 140px; }
}

/* The filter */
.hm-filter { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 6px 0 10px; }
.hm-segs { display: inline-flex; padding: 3px; border-radius: 999px; background: var(--surface-hover); border: 1px solid var(--border); max-width: 100%; overflow-x: auto; scrollbar-width: none; }
.hm-seg { flex: 0 0 auto; padding: 6px 12px; border: none; border-radius: 999px; background: none; color: var(--text-muted); font: 700 13px var(--font-body); cursor: pointer; }
.hm-seg span { font: 600 11px var(--font-mono); margin-left: 3px; }
.hm-seg.on { background: var(--surface); color: var(--text); box-shadow: 0 1px 2px rgba(60, 40, 15, .25); }
.hm-filterbtn, .hm-projchip { padding: 7px 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--text); font: 700 13px var(--font-body); cursor: pointer; }
.hm-filterbtn.active, .hm-projchip { border-color: var(--text); }

/* Narrow bookcases: one row of spines, "Show all →" opens the rest */
.lb-section-bar { display: flex; align-items: baseline; gap: 12px; }
.lb-section-bar .lb-section-head { flex: 1 1 auto; width: auto; }
.lb-show-all { border: none; background: none; color: var(--jam-text); font: 700 13px var(--font-body); cursor: pointer; padding: 4px 2px; white-space: nowrap; }
.home .lb-section-body:not(.hm-open) .ed-shelf { flex-wrap: nowrap; overflow: hidden; }
.home .lb-section-body:not(.hm-open) .ed-shelf > .ed-book { flex: 0 0 auto; }

/* A library with no book of its own */
.hm-start { margin: 6px 0 14px; padding: 14px 18px 14px; border-radius: 16px; border: 1.5px dashed var(--c-bd-c9b58a); background: var(--c-bg-e8dcc0); text-align: center; }
.hm-start-card { width: 110px; margin: 0 auto 8px; padding: 8px 10px 6px; background: var(--c-bg-fffbef); border-radius: 4px; box-shadow: 4px -4px 0 #f3ead2, 0 6px 10px -6px rgba(60, 40, 15, .6); transform: rotate(-1deg); }
.hm-start-card i { display: block; height: 6px; margin: 6px 0; border-radius: 5px; background: var(--c-bg-e4d6b2); } .hm-start-card i:first-child { width: 55%; background: var(--c-bg-d8c690); }
.hm-start-title { margin: 0 0 2px; font: 700 21px var(--font-display); }
.hm-start-blurb { margin: 0 auto 10px; max-width: 34ch; color: var(--text-muted); font-size: 15px; line-height: 1.4; }
.hm-start-new { padding: 9px 22px; border-radius: 999px; border: none; background: var(--accent); color: var(--accent-text); font: 700 16px var(--font-body); cursor: pointer; }
.hm-start-sample { display: block; margin: 8px auto 0; padding: 8px 18px; border-radius: 999px; border: 1px solid var(--border-light); background: var(--surface); color: var(--text); font: 700 14.5px var(--font-body); cursor: pointer; }
.home-empty .ed-none { text-align: center; font: italic 400 16px var(--font-display); color: var(--text-muted); }
.hm-samples { list-style: none; margin: 12px 0 0; padding: 0; display: grid; gap: 10px; }
.hm-sample { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 16px; border: 1px solid var(--border); border-radius: 14px; background: var(--surface); color: var(--text); font-family: var(--font-body); text-align: left; cursor: pointer; }
.hm-sample-main { flex: 1; display: flex; flex-direction: column; gap: 2px; } .hm-sample-main b { font: 700 16px var(--font-display); } .hm-sample-main span { font-size: 13.5px; color: var(--text-muted); }
.hm-sample-go { color: var(--jam-text); font: 700 14px var(--font-body); white-space: nowrap; }
`;

let added = false;
export function ensureHomeStyles() {
  if (added || typeof document === 'undefined' || !document.head) return;
  added = true;
  const style = document.createElement('style');
  style.dataset.feature = 'home';
  style.textContent = CSS;
  document.head.appendChild(style);
}
