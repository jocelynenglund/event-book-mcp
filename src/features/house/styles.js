// HOUSE - the feature's CSS (feature: house)
// Kept in the feature's folder, not in styles.css, so removing the folder removes the look too. Added to the page once, when the
// bookshelves first draw the sign. The deed's typewriter and handwriting fonts load only when a deed is first opened.

const CSS = `
/* ----- the sign ----- */
.hs-slot-auto { max-width: 440px; margin: 0 auto 8px; }
.hs { display: flex; flex-direction: column; align-items: center; width: 100%; margin: 6px auto 0; }
.hs-hang { width: min(400px, 100%); margin: 0 auto; }
.hs-bracket { display: block; width: 100%; height: auto; position: relative; z-index: 2; }
.hs-board { position: relative; width: 86%; margin: -16px auto 0; padding: 20px 16px 16px; text-align: center; color: var(--ink);
  background: linear-gradient(160deg, color-mix(in srgb, var(--board) 88%, #fff), var(--board) 40%, color-mix(in srgb, var(--board) 85%, #000));
  border-radius: 6px;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--board) 35%, #000), 0 0 0 4px var(--board), inset 0 0 0 3px var(--board), inset 0 0 0 4px color-mix(in srgb, var(--ink) 55%, transparent),
    inset 0 0 0 7px var(--board), inset 0 0 0 8px color-mix(in srgb, var(--ink) 30%, transparent), 0 18px 26px -12px rgba(30, 20, 10, .6); }
.hs-top, .hs-bot { font: 700 calc(12px * var(--fit, 1)) var(--font-display); letter-spacing: .34em; padding-left: .34em; white-space: nowrap; }
.hs-bot { font-size: 11px; letter-spacing: .3em; }
.hs-roundel { display: block; width: 190px; height: 190px; margin: 8px auto; color: var(--ink); overflow: visible; }
.hs-ring1, .hs-ring2 { fill: none; stroke: currentColor; stroke-width: 1.1; }
.hs-ring2 { stroke-width: .7; opacity: .85; }
.hs-arc { fill: currentColor; font-family: var(--font-display); font-weight: 600; letter-spacing: .22em; }
.hs-star { fill: currentColor; }
.hs-m { fill: currentColor; font-family: var(--font-display); font-style: italic; font-weight: 600; }
.hs-m1 { font-size: 78px; }
.hs-m2 text { font: italic 600 62px var(--font-display); fill: currentColor; }
.hs-m2 .hs-m2b { fill-opacity: .8; stroke: var(--board); stroke-width: 2; paint-order: stroke; }
.hs-m3 { font-size: 44px; }
.hs-mq { font-size: 70px; opacity: .7; }
.hs-edit { position: absolute; right: 14px; top: 12px; width: 28px; height: 28px; padding: 0; border-radius: 50%; cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--ink) 60%, transparent); background: none; color: var(--ink); font-size: 13px; opacity: .85; }
.hs-blank .hs-ring1, .hs-blank .hs-ring2 { stroke-dasharray: 3 2.4; opacity: .8; }
.hs-blank .hs-arc, .hs-blank .hs-star { opacity: .85; }
.hs-blank .hs-arc { font-weight: 500; }
.hs-blank .hs-top, .hs-blank .hs-bot { opacity: .8; }
.hs-blank { background: linear-gradient(160deg, #5b564e, #4f4b44 50%, #46423b); }
.hs-namebtn { margin-top: 12px; border: 1.5px solid #14161a; background: var(--surface); color: var(--text); border-radius: 999px; padding: 8px 16px;
  font: 700 13px var(--font-body); box-shadow: 0 2px 0 #14161a; cursor: pointer; }
@media (max-width: 600px) {
  .hs-board { padding: 12px 10px 10px; }
  .hs-roundel { width: 120px; height: 120px; margin: 4px auto; }
  .hs-top { font-size: calc(10px * var(--fit, 1)); }
  .hs-bot { font-size: 9px; }
  .hs-namebtn { margin-top: 10px; }
}
@media (min-width: 1000px) { .hs { margin: 0 0 18px; } }

/* ----- the other three styles: wrought iron, carved stone, cast bronze (the hanging board is the first) ----- */
.hs, .hs-banner { --noise: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .38  0 0 0 0 .32  0 0 0 0 .24  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.55'/></svg>"); }
.hs-iron, .hs-stonewrap, .hs-bronze { position: relative; width: min(380px, 100%); margin: 6px auto 0; }
.hs-iron .hs-fit, .hs-bronze .hs-fit { font-family: 'Cinzel', Georgia, serif; font-weight: 700; }
.hs-ph svg, .hs-ph .hs-stone > :not(.hs-edit) { opacity: .55; }
.hs-iron .hs-edit, .hs-stone .hs-edit, .hs-bronze .hs-edit { z-index: 3; }
/* wrought iron: black iron letters with a drop shadow on a pale rendered wall */
.hs-iron { --ink: #141416; border-radius: 6px; overflow: hidden;
  background: var(--noise), radial-gradient(ellipse at 30% 0, rgba(255, 255, 255, .55), transparent 60%), linear-gradient(#e9e0cf, #ddd2bd);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .6), inset 0 0 22px rgba(110, 90, 60, .25), 0 10px 18px -10px rgba(60, 40, 15, .5); }
.hs-iron svg { display: block; position: relative; width: 100%; height: 100%; }
/* carved stone: a pale slab, engraved letters (sizes follow the slab's width: --u is one design pixel of 380) */
.hs-stonewrap { container-type: inline-size; }
.hs-stone { --u: calc(100cqw / 380); --ink: #766c58; position: relative; text-align: center; min-height: calc(var(--u) * 196); padding: calc(var(--u) * 20) calc(var(--u) * 10) calc(var(--u) * 24); border-radius: 5px;
  background: var(--noise), radial-gradient(ellipse at 25% 0, rgba(255, 255, 255, .7), transparent 62%), linear-gradient(#f1ece0, #e0d8c6);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .8), inset 0 0 0 2px rgba(120, 105, 80, .18), inset 0 -14px 22px -10px rgba(110, 95, 65, .3), inset 0 12px 18px -12px rgba(255, 255, 255, .9), 0 12px 18px -10px rgba(50, 40, 20, .55); }
.hs-cap { width: calc(var(--u) * 42); height: calc(var(--u) * 42); margin: 0 auto calc(var(--u) * 10); border-radius: 50%; display: grid; place-items: center; border: 1px solid rgba(120, 105, 80, .25);
  font: 600 calc(var(--u) * 16) / 1 'Cinzel', Georgia, serif; letter-spacing: .04em; color: #766c58; text-shadow: 0 1px 0 rgba(255, 255, 255, .9), 0 -1px 0 rgba(40, 32, 18, .45);
  box-shadow: inset 0 1.5px 1.5px rgba(60, 50, 30, .4), 0 1px 0 rgba(255, 255, 255, .9); }
.hs-cap[data-n="1"] { font-size: calc(var(--u) * 20); } .hs-cap[data-n="3"] { font-size: calc(var(--u) * 12.5); }
.hs-stone-nm, .hs-stone-sm { color: #766c58; white-space: nowrap; text-shadow: 0 1px 0 rgba(255, 255, 255, .95), 0 -1px 0 rgba(40, 32, 18, .55); font-family: 'Cinzel', Georgia, serif; font-weight: 500; }
.hs-stone-nm { font-size: calc(var(--u) * 22 * var(--fit, 1)); line-height: 1.25; letter-spacing: .2em; padding-left: .2em; }
.hs-stone-sm { font-size: calc(var(--u) * 10.5 * var(--fit, 1)); letter-spacing: .3em; padding-left: .3em; }
.hs-fr { display: block; width: calc(var(--u) * 260); max-width: 90%; height: 2px; margin: calc(var(--u) * 10) auto; background: rgba(110, 98, 76, .45); box-shadow: 0 1px 0 rgba(255, 255, 255, .9); }
/* cast bronze: a raised rim and letters on a verdigris oval */
.hs-bronze { --ink: #7a5527; }
.hs-bronze svg { display: block; width: 100%; height: auto; filter: drop-shadow(0 10px 8px rgba(40, 25, 10, .45)); }

/* the slim banner in the three flat styles */
.hs-banner.hs-flat { border-bottom: 0; }
.hs-flat .hs-bn-name { font: 700 16px 'Cinzel', Georgia, serif; letter-spacing: .08em; }
.hs-banner.hs-flat small { font: 700 9px 'Cinzel', Georgia, serif; letter-spacing: .2em; opacity: 1; }
.hs-rg { flex: none; width: 32px; height: 32px; border-radius: 50%; border: 3px solid currentColor; display: grid; place-items: center; font: 700 11px/1 'Cinzel', Georgia, serif; }
.hs-rg[data-n="3"] { font-size: 9px; }
.hs-flat[data-style="iron"] { --ink: #141416; background: var(--noise), linear-gradient(#e9e0cf, #ddd2bd); color: #141416; box-shadow: 0 6px 8px -5px rgba(60, 40, 15, .5); }
.hs-flat[data-style="iron"] .hs-bn-name, .hs-flat[data-style="iron"] .hs-rg { filter: drop-shadow(1.2px 1.8px .8px rgba(60, 40, 15, .45)); }
.hs-flat[data-style="stone"] { --ink: #766c58; background: var(--noise), linear-gradient(#f1ece0, #e0d8c6); color: #766c58; box-shadow: inset 0 1px 0 rgba(255, 255, 255, .9), 0 6px 8px -5px rgba(50, 40, 20, .5); }
.hs-flat[data-style="stone"] .hs-bn-name, .hs-flat[data-style="stone"] small { text-shadow: 0 1px 0 rgba(255, 255, 255, .95), 0 -1px 0 rgba(40, 32, 18, .5); }
.hs-flat[data-style="stone"] .hs-rg { border-width: 1px; }
.hs-flat[data-style="bronze"] { --ink: #e9c985; background: linear-gradient(#a57a3e, #7a5527 45%, #5d3f1a); color: #e9c985; box-shadow: inset 0 2px 0 rgba(255, 235, 180, .45), inset 0 -2px 0 rgba(0, 0, 0, .35), 0 6px 8px -5px rgba(40, 25, 10, .6); }
.hs-flat[data-style="bronze"] .hs-bn-name, .hs-flat[data-style="bronze"] small, .hs-flat[data-style="bronze"] .hs-rg { text-shadow: 1px 1.5px 0 rgba(30, 15, 5, .75); }
.hs-flat[data-style="bronze"] .hs-rg { border-width: 2px; }
.hs-flat[data-style="bronze"]::before { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(circle at 8% 90%, rgba(106, 163, 138, .35), transparent 30%), radial-gradient(circle at 96% 10%, rgba(106, 163, 138, .3), transparent 25%); }

/* ----- the slim banner a phone keeps under its header ----- */
.hs-banner { position: fixed; left: 0; right: 0; top: var(--hs-banner-top, var(--header-h, 56px)); z-index: 7; display: flex; align-items: center; gap: 10px; height: 50px;
  padding: 0 16px; background: var(--board); color: var(--ink); border-bottom: 3px double color-mix(in srgb, var(--ink) 50%, transparent);
  box-shadow: 0 6px 10px -6px rgba(0, 0, 0, .5); transform: translateY(-100%); visibility: hidden; transition: transform .25s, visibility 0s .25s; }
.hs-banner.hs-on { transform: none; visibility: visible; transition: transform .25s; }
.hs-banner .hs-mini { flex: none; width: 34px; height: 34px; margin: 0; }
.hs-mini .hs-m1 { font-size: 104px; }
.hs-mini .hs-m2 text { font-size: 78px; }
.hs-mini .hs-m3 { font-size: 66px; }
.hs-bn-name { flex: 1; min-width: 0; font: 700 18px var(--font-display); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hs-banner small { flex: none; font: 700 9.5px var(--font-display); letter-spacing: .2em; text-transform: uppercase; opacity: .7; white-space: nowrap; }
.hs-banner .hs-edit { position: static; flex: none; width: 30px; height: 30px; }
.hs-banner .hs-edit-tap { width: auto; padding: 0 10px; border-radius: 999px; font: 700 12px var(--font-body); }
.hs-banner[data-state="blank"] .hs-bn-name { font-weight: 600; font-style: italic; opacity: .9; }
/* the chips that pin under the shelves' header wait for the banner to pass */
body.hs-banner-on .lb-jump { top: calc(var(--header-h, 56px) + var(--lb-head-h, 0px) + 50px); }
@media (min-width: 1000px) { .hs-banner { display: none; } body.hs-banner-on .lb-jump { top: calc(var(--header-h, 56px) + var(--lb-head-h, 0px)); } }

/* ----- the deed ----- */
.dd-scrim { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; overflow: auto; padding: 24px 12px; background: rgba(43, 36, 28, .55); }
.dd { --dd-ink: #1f2433; --dd-red: #b3382b; --dd-paper: #f8f0dc; --dd-type: 'Special Elite', 'Courier Prime', ui-monospace, monospace; width: min(720px, 100%); }
.dd-paper { position: relative; color: var(--dd-ink); font: 400 15.5px/2.15 var(--dd-type); padding: 84px 40px 30px; border-radius: 3px; overflow: hidden;
  background: radial-gradient(ellipse at 20% 10%, var(--c-bg-ffffff-a06), transparent 50%), radial-gradient(ellipse at 90% 95%, rgba(150, 110, 50, .18), transparent 55%),
    repeating-linear-gradient(0deg, rgba(120, 90, 40, .025) 0 1px, transparent 1px 3px), var(--dd-paper);
  box-shadow: 0 1px 0 #fff8e6 inset, 0 0 0 1px #d8c8a2, 0 2px 0 #e9dcbc, 0 3px 0 #cdbb92, 0 30px 50px -18px rgba(0, 0, 0, .65); }
.dd-paper::before { content: ""; position: absolute; inset: 12px; border: 1px solid rgba(60, 45, 25, .35); outline: 1px solid rgba(60, 45, 25, .2); outline-offset: 3px; pointer-events: none; }
.dd-paper > * { position: relative; }
.dd-paper > .dd-wm, .dd-paper > .dd-rubber, .dd-paper > .dd-done { position: absolute; }
.dd-wm { left: 50%; top: 52%; width: 430px; margin: -215px 0 0 -215px; opacity: .07; pointer-events: none; color: var(--c-fg-3a2f1e); }
.dd-wm text { fill: var(--c-bg-3a2f1e); font: italic 700 62px var(--font-display); }
.dd-sub { text-align: center; font-size: 12px; letter-spacing: .2em; color: var(--c-fg-6a5d44); line-height: 1.4; margin: 6px 0 10px; }
.dd-title { margin: 2px 0 4px; font: 400 26px/1.1 var(--dd-type); letter-spacing: .28em; text-align: center; text-transform: uppercase; color: var(--dd-ink); }
.dd-rule { height: 6px; border-top: 1px solid var(--dd-ink); border-bottom: 2px solid var(--dd-ink); margin: 6px 0 14px; opacity: .7; }
.dd-text { margin: 0 0 4px; }
.dd-f { font: 400 15.5px var(--dd-type); color: var(--c-fg-16305f); background: none; border: 0; border-bottom: 1.5px dotted var(--c-bd-6a5d44); border-radius: 0; padding: 0 3px; outline: 0; text-align: center; min-width: 0; max-width: 100%; }
.dd-f::placeholder { color: var(--c-fg-a89c80); }
.dd-f:focus { background: var(--c-bg-ffeba0-a045); }
.dd-stamps { display: inline-flex; gap: 6px; vertical-align: middle; align-items: center; flex-wrap: wrap; }
.dd-chip { box-sizing: border-box; min-width: 34px; height: 30px; border: 1.5px solid var(--c-bd-6a5d44); border-radius: 2px; padding: 0 5px; background: none; color: var(--dd-ink); display: inline-grid; place-items: center; cursor: pointer; }
.dd-letters input { width: 3.1ch; border: 0; background: none; outline: 0; padding: 0; margin: 0; text-align: center; color: inherit; font: 700 14px var(--dd-type); text-transform: uppercase; }
.dd-stamp { box-sizing: border-box; width: 30px; height: 30px; padding: 0; border-radius: 50%; border: 2px solid var(--c); background: none; display: inline-grid; place-items: center; transform: rotate(var(--r, 0deg)); cursor: pointer; }
.dd-stamp i { width: 16px; height: 16px; border-radius: 50%; background: var(--c); }
.dd-stamp[data-deed-colour="cream"] { border-color: var(--c-bd-a89868); }
.dd-stamp.on { box-shadow: 0 0 0 2px var(--dd-paper), 0 0 0 3.5px var(--dd-ink); }
.dd-preview { float: right; width: 196px; margin: 0 0 6px 14px; text-align: center; font: 400 10.5px/1.3 var(--dd-type); letter-spacing: .1em; color: var(--c-fg-6a5d44); text-transform: uppercase; --k: 1; }
.dd-pvwall { position: relative; width: 196px; height: 150px; overflow: hidden; border: 1px solid var(--c-bd-cdbb92); border-radius: 2px; background: var(--c-bg-ffffff-a035); }
.dd-pv.hs { position: absolute; left: 50%; top: 50%; width: 380px; margin: 0; --s: .5; transform: translate(-50%, -50%) scale(calc(var(--s) * var(--k)));
  font: 400 16px/1.2 var(--font-body); letter-spacing: normal; text-transform: none; color: var(--ink, inherit); pointer-events: none; }
.dd-pv[data-style="hanging"] { --s: .44; }
.dd-pvcap { margin-top: 4px; }
.dd-ths { display: inline-flex; gap: 8px; vertical-align: middle; flex-wrap: wrap; }
.dd-th { display: inline-block; text-align: center; padding: 4px 4px 2px; border: 1.5px solid var(--c-bd-cdbb92); border-radius: 3px; background: var(--c-bg-ffffff-a035); cursor: pointer;
  font: 400 10px/1.2 var(--dd-type); letter-spacing: .08em; color: var(--c-fg-6a5d44); text-transform: uppercase; }
.dd-th svg { display: block; }
.dd-th i { font-style: normal; display: block; margin-top: 2px; }
.dd-th.on { border-color: var(--c-bd-1f2433); box-shadow: 0 0 0 2px #f8f0dc, 0 0 0 3.5px #1f2433; color: var(--c-fg-1f2433); background: var(--c-bg-ffffff-a06); }
.dd-rubber { top: 26px; right: 30px; transform: rotate(8deg); border: 3px double var(--dd-red); color: var(--dd-red); font: 700 11px/1.25 'Courier Prime', var(--dd-type); letter-spacing: .14em;
  text-align: center; padding: 5px 9px; opacity: .78; mix-blend-mode: multiply; border-radius: 4px; }
.dd-rubber b { display: block; font-size: 15px; letter-spacing: .22em; }
.dd-sig { display: flex; gap: 22px; align-items: flex-end; margin-top: 34px; flex-wrap: wrap; clear: both; }
.dd-line { position: relative; flex: 1 1 220px; display: block; border-bottom: 1.5px solid var(--dd-ink); min-height: 40px; }
.dd-line span { position: absolute; left: 0; top: -14px; font: 400 11px var(--dd-type); color: var(--c-fg-7a6d52); line-height: 1.2; }
.dd-sigink { width: 100%; box-sizing: border-box; border: 0; background: none; outline: 0; padding: 0 6px; font: 400 26px/1.5 'Homemade Apple', cursive; color: var(--c-fg-16305f); transform: rotate(-3deg); transform-origin: left bottom; }
.dd-sigink::placeholder { font: 400 14px var(--dd-type); color: var(--c-fg-b3a687); transform: none; }
.dd-date { font-size: 14px; white-space: nowrap; }
.dd-why { margin: 6px 0 0; font-size: 12.5px; line-height: 1.4; color: var(--dd-red); }
.dd-acts { display: flex; gap: 12px; justify-content: flex-end; align-items: center; margin-top: 18px; }
.dd-signbtn { font: 400 22px 'Homemade Apple', cursive; padding: 8px 30px 6px; border-radius: 6px; border: 0; cursor: pointer; background: linear-gradient(var(--c-bg-1f3a6e), var(--c-bg-16285a)); color: var(--c-fg-f3e9c9);
  box-shadow: 0 3px 0 #0d1838, 0 8px 14px -6px rgba(10, 20, 60, .7), inset 0 1px 0 rgba(255, 255, 255, .2); }
.dd-signbtn:disabled { opacity: .45; cursor: not-allowed; box-shadow: 0 3px 0 #0d1838; }
.dd-notnow { font: 400 14px var(--dd-type); background: none; border: 0; color: var(--c-fg-6a5d44); text-decoration: underline dotted; cursor: pointer; padding: 8px; }
.dd-done { display: none; left: 50%; top: 62%; transform: rotate(-14deg); border: 4px solid var(--dd-red); color: var(--dd-red); font: 700 38px/1 'Courier Prime', var(--dd-type); letter-spacing: .2em;
  padding: 6px 18px; opacity: .72; mix-blend-mode: multiply; border-radius: 6px; z-index: 3; margin-left: -120px; }
.dd[data-stage="signed"] .dd-done { display: block; animation: dd-thud .35s ease-out; }
.dd[data-stage="signed"] .dd-signbtn { background: linear-gradient(var(--c-bg-3d7a4f), var(--c-bg-2c5a3a)); font: 400 17px var(--dd-type); padding: 10px 24px; box-shadow: 0 3px 0 #1c3a26; opacity: 1; cursor: default; }
@keyframes dd-thud { from { transform: rotate(-14deg) scale(1.6); opacity: 0; } to { transform: rotate(-14deg) scale(1); opacity: .72; } }
.sp { width: min(560px, 100%); }
.sp-paper { padding: 40px 34px 24px; line-height: 1.6; }
.sp-sec { clear: both; margin: 10px 0 0; }
.sp-sec h3 { margin: 0 0 4px; font: 400 13px var(--dd-type); letter-spacing: .22em; text-transform: uppercase; color: var(--c-fg-6a5d44); }
.sp-colours { margin-top: 6px; font-size: 13px; }
.sp-line { display: block; font-size: 13px; color: var(--c-fg-6a5d44); margin: 2px 0; }
.sp-line .dd-f { width: min(100%, 24ch); text-align: left; }
.sp-save, .sp-rename { font: 400 14px var(--dd-type); padding: 6px 14px; border-radius: 3px; border: 1.5px solid var(--dd-ink); background: var(--c-bg-ffffff-a05); color: var(--dd-ink); cursor: pointer; margin-top: 6px; }
.sp-save:disabled { opacity: .4; cursor: not-allowed; }
.sp-rename { margin-top: 0; }
.sp .dd-acts { justify-content: space-between; }
.hr-link { font: 400 13px var(--dd-type); background: none; border: 0; color: var(--c-fg-6a5d44); text-decoration: underline dotted; cursor: pointer; padding: 8px; }
.dd .hr-paper { padding: 78px 34px 24px; line-height: 1.7; min-height: 0; }
.hr-paper .dd-title { font-size: 20px; letter-spacing: .18em; }
.hr-lines { list-style: none; margin: 14px 0 6px; padding: 0; }
.hr-line { padding: 5px 0 5px 22px; text-indent: -22px; border-bottom: 1px dotted rgba(60, 45, 25, .3); font-size: 14.5px; line-height: 1.5; }
.hr-line::before { content: "\\2022"; display: inline-block; width: 22px; text-indent: 0; text-align: center; color: var(--dd-red); }
.hr-empty { text-align: center; margin: 22px 0 10px; }
@media (max-width: 600px) {
  .sp-paper { padding: 28px 16px 20px; min-height: 0; }

  .dd-scrim { padding: 0; place-items: start stretch; }
  .dd-paper { padding: 70px 18px 24px; font-size: 14px; line-height: 2.1; border-radius: 0; min-height: 100dvh; }
  .dd .hr-paper { padding: 70px 18px 24px; border-radius: 0; } .hr-paper .dd-title { font-size: 17px; letter-spacing: .12em; }
  .dd-f { font-size: 14px; } .dd-title { font-size: 19px; letter-spacing: .16em; margin-top: 14px; }
  .dd-preview { width: 150px; margin-left: 8px; --k: .77; } .dd-pvwall { width: 150px; height: 116px; }
  .dd-chip { min-width: 28px; height: 26px; padding: 0 3px; } .dd-ths { gap: 5px; } .dd-th { padding: 3px 3px 1px; font-size: 9px; } .dd-th svg { width: 56px; height: 36px; } .dd-stamps { gap: 4px; } .dd-stamp { width: 28px; height: 28px; }
  .dd-rubber { top: 12px; right: 12px; font-size: 9px; padding: 3px 6px; } .dd-rubber b { font-size: 12px; }
  .dd-paper::before { inset: 7px; } .dd-done { font-size: 26px; left: 50%; top: 72%; margin-left: -80px; }
  .dd-acts { flex-direction: row-reverse; justify-content: space-between; }
}

/* ----- evening paper (feature: appearance): the iron bracket gets a faint light edge on a dark page; the deed is dim parchment ----- */
:root[data-theme="dark"] .hs-bracket { filter: drop-shadow(0 0 .7px rgba(232, 214, 176, .75)); }
:root[data-theme="dark"] .dd { --dd-ink: #e9e1d0; --dd-red: #e8887c; --dd-paper: #2e2820; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .hs-bracket { filter: drop-shadow(0 0 .7px rgba(232, 214, 176, .75)); }
  :root:not([data-theme="light"]) .dd { --dd-ink: #e9e1d0; --dd-red: #e8887c; --dd-paper: #2e2820; }
}
`;

const FONTS = 'https://fonts.googleapis.com/css2?family=Special+Elite&family=Courier+Prime:wght@700&family=Homemade+Apple&display=swap';
const SIGN_FONTS = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&display=swap';

// Added to the page once
export function ensureHouseStyles() {
  if (document.getElementById('house-styles')) return;
  const style = Object.assign(document.createElement('style'), { id: 'house-styles', textContent: CSS });
  document.head.append(style);
}

// The deed's fonts, when it is first opened (the way a font pack loads)
export function ensureDeedFonts() {
  if (document.getElementById('house-deed-fonts')) return;
  document.head.append(Object.assign(document.createElement('link'), { id: 'house-deed-fonts', rel: 'stylesheet', href: FONTS }));
}

// The iron, stone and bronze signs are set in Cinzel: loaded only when one of them is drawn. Resolves once it is there (or has failed:
// the words then use the fallback face and still fit).
export function ensureSignFonts() {
  let link = document.getElementById('house-sign-fonts');
  if (!link) {
    link = Object.assign(document.createElement('link'), { id: 'house-sign-fonts', rel: 'stylesheet', href: SIGN_FONTS });
    link.loaded = new Promise(done => {
      link.addEventListener('load', () => done(document.fonts?.load?.('700 20px Cinzel').catch(() => null)), { once: true });
      link.addEventListener('error', () => done(), { once: true });
    });
    document.head.append(link);
  }
  return link.loaded.then(() => null, () => null);
}
