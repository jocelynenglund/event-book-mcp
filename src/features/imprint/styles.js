// IMPRINT - the feature's CSS (feature: imprint)
// Kept in the feature's folder, not in styles.css, so removing the folder removes the look too. Added to the page once.
// Everything is small on purpose: an imprint is a quiet mark, not a banner.

const CSS = `
.im-cover { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; vertical-align: middle; }
.im-mono { display: inline-flex; align-items: center; justify-content: center; min-width: 20px; height: 20px; padding: 0 4px; border-radius: 50%;
  background: var(--im-bg); color: var(--im-ink); box-shadow: 0 0 0 1px var(--im-ring); font: italic 600 9px/1 var(--font-display, serif); letter-spacing: .02em; }
.im-words { font: 600 10px/1.2 var(--font-body, sans-serif); letter-spacing: .08em; text-transform: uppercase; color: var(--text-muted, #6b6258);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* the colophon: a rule, "Published by", the seal in the sign's style, the name, "est. · stamped", all centred in one stacked block */
.im-colophon { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 5px; box-sizing: border-box; width: 100%; cursor: pointer;
  border-top: 1px solid var(--border, rgba(120, 110, 90, .35)); padding: 12px 8px 8px; margin-top: 12px; color: var(--text-muted, #6b6258); }
.im-colophon[data-key="outline"] { width: auto; max-width: 420px; margin: 10px 16px 0; align-self: center; }
.im-colophon:focus-visible { outline: 2px solid var(--accent, #6b6258); outline-offset: 2px; border-radius: 6px; }
.im-by { font: 500 9px/1 var(--font-body, sans-serif); letter-spacing: .16em; text-transform: uppercase; opacity: .8; }
.im-sealdisc { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; flex: none;
  background: var(--im-bg); color: var(--im-ink); box-shadow: 0 0 0 1px var(--im-ring); }
.im-sealdisc .im-mono { all: unset; display: block; width: 100%; text-align: center; font: 600 15px/44px 'Cinzel', Georgia, serif; white-space: nowrap; overflow: hidden; }
/* each style as its sign: stone engraved, iron a black ring with cream letters, bronze raised, hanging the board's colour */
:is(.im-colophon, .im-card)[data-style="stone"] .im-sealdisc { background: radial-gradient(circle at 35% 30%, #f1ece0, #d9d2c2); box-shadow: inset 0 1px 2px rgba(60, 50, 30, .35), 0 0 0 1px #a39a86; }
:is(.im-colophon, .im-card)[data-style="stone"] .im-mono { color: #766c58; text-shadow: 0 1px 0 rgba(255, 255, 255, .95), 0 -1px 0 rgba(40, 32, 18, .55); }
:is(.im-colophon, .im-card)[data-style="iron"] .im-sealdisc { background: #141416; box-shadow: 0 0 0 3px #141416, 0 0 0 4px #8a8a8e; width: 38px; height: 38px; margin: 3px 0; }
:is(.im-colophon, .im-card)[data-style="iron"] .im-mono { color: #f1e8d0; line-height: 38px; }
:is(.im-colophon, .im-card)[data-style="bronze"] .im-sealdisc { background: linear-gradient(#a57a3e, #7a5527 45%, #5d3f1a); box-shadow: inset 0 2px 0 rgba(255, 235, 180, .45), inset 0 -2px 0 rgba(0, 0, 0, .35), 0 0 0 1px #5d3f1a; }
:is(.im-colophon, .im-card)[data-style="bronze"] .im-mono { color: #e9c985; text-shadow: 1px 1.5px 0 rgba(30, 15, 5, .75); }
.im-name { font: 600 11px/1.3 var(--font-body, sans-serif); letter-spacing: .18em; padding-left: .18em; text-transform: uppercase; color: var(--text, #2a2218); overflow-wrap: anywhere; }
.im-line { font: 400 11px/1.3 var(--font-body, sans-serif); }
.im-card { display: flex; align-items: center; gap: 14px; padding: 8px 4px 4px; }
.im-card .im-sealdisc { flex: none; }
.im-cardtext { font: 500 14px/1.4 var(--font-body, sans-serif); color: var(--text, #2a2218); }
.ed-sheet-card .im-colophon { margin: 8px 0 10px; }
.im-spine { position: absolute; left: 50%; bottom: 6px; transform: translateX(-50%); display: inline-flex; align-items: center; justify-content: center;
  min-width: 17px; height: 17px; padding: 0 3px; border-radius: 50%; background: var(--im-bg); color: var(--im-ink); box-shadow: 0 0 0 1px var(--im-ring);
  font: italic 600 7px/1 var(--font-display, serif); pointer-events: none; opacity: .92; }
.ed-spine.flat .im-spine, .ed-cover .im-spine { left: auto; right: 8px; bottom: 8px; transform: none; }
.im-cover { padding: 4px 12px 0; }
.im-cover .im-words { font-size: 9px; }
`;

export function ensureImprintStyles() {
  if (document.getElementById('imprint-styles')) return;
  document.head.append(Object.assign(document.createElement('style'), { id: 'imprint-styles', textContent: CSS }));
}
