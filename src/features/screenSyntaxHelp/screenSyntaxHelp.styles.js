// SCREEN SYNTAX HELP - the feature's CSS
// Kept in this folder, not in styles.css, so removing the folder removes the look too.

const CSS = `
.sxh-toggle { margin-left: 6px; padding: 0 4px; border: 0; background: none; color: var(--text-muted); font: 18px/1 var(--font-body); cursor: pointer; vertical-align: -2px; border-radius: 50%; }
.sxh-toggle[aria-expanded="true"] { color: var(--jam-text); }
.sxh-toggle:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.sxh { margin: 8px 0 4px; border: 1px solid var(--border, rgba(128, 128, 128, .35)); border-radius: 8px; background: var(--surface); padding: 6px 8px; max-height: 38vh; overflow-y: auto; }
.sxh[hidden] { display: none; }
.sxh-lead { margin: 2px 0 6px; font: 600 12px var(--font-body); color: var(--text-muted); }
.sxh-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.sxh-entry { display: flex; gap: 10px; align-items: center; justify-content: space-between; padding: 6px; border-radius: 6px; cursor: pointer; border: 1px solid transparent; }
.sxh-entry:hover, .sxh-entry:focus-visible { border-color: var(--accent); outline: none; }
.sxh-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1 1 50%; }
.sxh-syntax { font: 600 13px ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--text); overflow-wrap: anywhere; }
.sxh-meaning { font: 12.5px/1.35 var(--font-body); color: var(--text-muted); }
.sxh-eg { flex: 0 1 48%; min-width: 0; font-size: 10px; pointer-events: none; }
@media (max-width: 480px) { .sxh-entry { flex-direction: column; align-items: stretch; } .sxh-eg { flex-basis: auto; } }
`;

export function ensureScreenSyntaxHelpStyles() {
  if (document.getElementById('sxhStyles')) return;
  const style = document.createElement('style');
  style.id = 'sxhStyles';
  style.textContent = CSS;
  document.head.appendChild(style);
}
