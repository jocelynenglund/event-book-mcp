// ===========================================
// SCREEN SYNTAX HELP - In the screen editor's sheet
// Adds the ⓘ to the sheet's title and the cheat sheet between the text box and the preview. The panel opens and closes inside the sheet, so what
// was typed stays; open or closed is remembered on this device. Tapping an entry adds its example at the cursor and tells the box it changed,
// so the preview redraws (screenText.sheet.js listens to the box).
// ===========================================

import { screenSyntaxToggle as toggleView, screenSyntaxHelp as helpView } from './screenSyntaxHelp.read.js';
import { screenSyntaxToggle as toggleDraw, screenSyntaxHelp as helpDraw } from './screenSyntaxHelp.parts.js';
import { insertLine } from './screenSyntaxHelp.rules.js';
import { ensureScreenSyntaxHelpStyles } from './screenSyntaxHelp.styles.js';

const KEY = 'eventpad.screenSyntaxHelp.open';
const remembered = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
const remember = open => { try { localStorage.setItem(KEY, open ? '1' : '0'); } catch { /* private mode: it just isn't remembered */ } };
const html = text => { const box = document.createElement('div'); box.innerHTML = text.trim(); return box.firstElementChild; };

export function mountScreenSyntaxHelp(box) {
  const wrap = box.closest('.stx'), title = wrap?.querySelector('.sheet-title'), live = wrap?.querySelector('[data-stx-live]');
  if (!title || !live) return;
  ensureScreenSyntaxHelpStyles();
  let open = remembered();
  const draw = () => {
    title.querySelector('[data-sxh-action]')?.remove();
    title.appendChild(html(toggleDraw(toggleView({ open }))));
    const fresh = html(helpDraw(helpView({ open }))), panel = wrap.querySelector('[data-component="Screen syntax help"]');
    if (panel) panel.replaceWith(fresh); else live.parentNode.insertBefore(fresh, live);
  };
  draw();
  const insert = key => {
    const example = helpView({ open }).entries.find(e => e.key === key)?.example;
    if (!example) return;
    const { text, caret } = insertLine(box.value, box.selectionStart, box.selectionEnd, example);
    box.value = text;
    box.focus({ preventScroll: true });
    box.setSelectionRange(caret, caret);
    box.dispatchEvent(new Event('input', { bubbles: true }));
  };
  wrap.addEventListener('click', e => {
    if (e.target.closest('[data-sxh-action="toggle"]')) { open = !open; remember(open); draw(); return; }
    const entry = e.target.closest('[data-sxh-insert]');
    if (entry) insert(entry.dataset.sxhInsert);
  });
  wrap.addEventListener('keydown', e => {
    const entry = e.target.closest?.('[data-sxh-insert]');
    if (entry && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); insert(entry.dataset.sxhInsert); }
  });
}
