// ===========================================
// CHAPTER LINKS - the taps and the landing (feature: chapter-links, see README.md)
//   a tap on a "Copy link" row copies its link and says so;
//   a book link's &chapter= / &slice= is taken out of the address (as ?book= and do= are) and, once the book is open, lands on it.
// ===========================================

import { copyText } from '../../ui/clipboard.js';
import { showToast } from '../../ui/toast.js';
import { hideAllSheets } from '../../ui/sheets.js';
import { onRender } from '../../ui/feed.js';
import { projectState } from '../../core/projections.js';
import { listModels } from '../../core/eventStore.js';
import { isChapterFolded, toggleChapterFolded } from '../board/view.js';
import { linkLanding } from './linkLanding.read.js';

const STYLES = `.bd-chapter.cl-flash { animation: bd-flash 1.6s ease-out 2; }
@media (prefers-reduced-motion: reduce) { .bd-chapter.cl-flash { animation: none; outline: 2px solid var(--accent); outline-offset: -2px; } }`;

function ensureStyles() {
  if (document.getElementById('clStyles')) return;
  const style = document.createElement('style');
  style.id = 'clStyles';
  style.textContent = STYLES;
  document.head.appendChild(style);
}

if (typeof document !== 'undefined') {
  // Capture, so the tap is ours before anything under the row sees it
  document.addEventListener('click', async e => {
    const t = e.target.closest?.('[data-copy-link]');
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    const ok = await copyText(t.dataset.copyLink);
    if (ok) hideAllSheets();
    showToast(ok ? t.dataset.copyDone || 'Link copied' : 'Could not copy the link');
  }, true);
}

// Takes the chapter and slice out of the address params (the caller writes the address back) -> { chapter, slice } or null
export function takeLinkTarget(params) {
  const chapter = params.get('chapter'), slice = params.get('slice');
  params.delete('chapter'); params.delete('slice');
  return chapter || slice ? { chapter, slice } : null;
}

// A book link naming a book only on this device (not in the library): it opens from here, no sign-in or download
export const bookOnThisDevice = id => listModels().some(m => m.id === id) ? id : null;

// The board draws again a moment after it opens (the library catching up, the fold just undone), which takes the scroll and the outline
// with it: for two seconds after landing, each draw puts the chapter (or slice) back in view.
let landed = null;   // { chapterId, sliceId, until }
const SETTLE_MS = 3000;
const headOf = l => l.sliceId
  ? document.querySelector(`.bd-head-name[data-slice="${CSS_ESC(l.sliceId)}"]`)?.closest('.bd-head')
  : document.querySelector(`.bd-chapter[data-key="${CSS_ESC(l.chapterId)}"]`);
function place(l, smooth) {
  const head = headOf(l);
  if (!head) return false;
  head.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', inline: l.sliceId ? 'center' : 'start', block: 'nearest' });
  const mark = l.sliceId ? 'bd-flash' : 'cl-flash';
  if (!head.classList.contains(mark)) {   // a header drawn again has lost it: outlined again, for what is left of the moment
    head.classList.add(mark);
    setTimeout(() => head.classList.remove(mark), Math.max(300, l.until - Date.now()));
  }
  return true;
}
let listening = false;   // started on the first landing: feed.js is not loaded yet when this file is
const afterDraw = () => {
  if (!landed || Date.now() > landed.until) { landed = null; return; }
  requestAnimationFrame(() => landed && place(landed, false));
};

// The book is open: go to the chapter or the slice it names. False when the link names neither (or neither is in the book): the
// caller opens the book as usual; a toast has said what was missing.
export function landOnLink(aim) {
  const l = linkLanding(projectState(), aim);
  if (!l) return false;
  if (l.toast) showToast(l.toast);
  if (l.kind === 'missing') return false;
  ensureStyles();
  if (!listening) { listening = true; onRender(afterDraw); }
  window.EventPad.showBoard();
  if (l.chapterId && isChapterFolded(l.chapterId)) toggleChapterFolded(l.chapterId);
  landed = { chapterId: l.chapterId, sliceId: l.kind === 'slice' ? l.sliceId : null, until: Date.now() + SETTLE_MS };
  // The board draws a moment after it is asked to: look for the header on each frame for up to a second
  const find = (tries = 60) => requestAnimationFrame(() => { if (landed && !place(landed, true) && tries) find(tries - 1); });
  find();
  return true;
}

const CSS_ESC = s => (globalThis.CSS?.escape ? globalThis.CSS.escape(s) : String(s).replace(/["\\]/g, '\\$&'));
