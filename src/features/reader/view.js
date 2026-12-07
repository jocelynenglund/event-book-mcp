// ===========================================
// READER - Screen
// The book read one slice at a time, like pages: the left page is the slice (its story and stickies), the right page its scenarios, with "In this
// chapter" beside them and Previous / Next below (on a phone upright: one column, slice then scenarios; sideways: the two pages with ‹ › at the
// edges). Read only: nothing here edits. Turning the page is the ← → keys (not while typing), a sideways swipe, or the buttons; a slice in the
// contents turns to it; ↗ On the Board shows the slice there. Which slice is on show is this device's, in memory, not an event: opening the Reader
// starts at the slice last opened on its own page, else the book's first. The screen composes the parts and reads no state itself: it hands the
// slice on show to each view as a query, and feed.js hands it the one replay of the book per draw.
// ===========================================

import { updateSaveChip, updateCheckoutBanner } from '../sync/view.js';
import { getCurrentModelId } from '../../core/eventStore.js';
import { render, getView, onSliceOpened, showSliceOnBoard } from '../../ui/feed.js';
import { readerHeader as header } from './readerHeader.read.js';
import { readerSlicePage as slicePage } from './readerSlicePage.read.js';
import { readerScenarios as scenarios } from './readerScenarios.read.js';
import { readerChapterContents as contents } from './readerChapterContents.read.js';
import { readerTurn as turn } from './readerTurn.read.js';
import { readerHeader as drawHeader, readerSlicePage as drawSlicePage, readerScenarios as drawScenarios, readerChapterContents as drawContents, readerTurn as drawTurn, readerGlasses } from './reader.parts.js';
import { readerCss } from './reader.styles.js';

const SWIPE_MIN = 60;   // px sideways before a swipe turns the page
let on = { model: null, slice: null };   // the slice on show, in this book

const box = () => document.getElementById('readerView');
const asked = () => (on.model === getCurrentModelId() ? on.slice : null);
const goTo = slice => { on = { model: getCurrentModelId(), slice }; render(); };

// A slice to start at when the Reader is opened with one (showView('reader', { slice }))
export function focusReader(to) {
  if (to?.slice) on = { model: getCurrentModelId(), slice: to.slice };
}

export function renderReader(state) {
  updateCheckoutBanner();
  updateSaveChip();
  const root = box();
  if (!root) return;
  const at = asked();
  const page = slicePage(state, at);
  root.innerHTML = page
    ? `${drawHeader(header(state, at))}
      <div class="rd-main">
        ${drawContents(contents(state, at))}
        <div class="rd-spread">${drawSlicePage(page)}${drawScenarios(scenarios(state, at))}</div>
      </div>
      ${drawTurn(turn(state, at))}`
    : `${drawHeader(header(state, at))}<div class="rd-main"><div class="rd-spread">${drawSlicePage(page)}</div></div>`;
}

const typing = el => !!el?.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]');

function initReader() {
  const root = box();
  if (!root) return;
  // What the slice page shows when it is opened from elsewhere: the Reader starts where it was last
  onSliceOpened(slice => { on = { model: getCurrentModelId(), slice }; });
  root.addEventListener('click', e => {
    const t = e.target.closest('[data-reader]');
    if (!t || t.disabled) return;
    if (t.dataset.reader === 'board') showSliceOnBoard(t.dataset.slice);
    else if (t.dataset.slice) goTo(t.dataset.slice);
  });
  // ← → turn the page (not while typing, and not with a modifier: those are the browser's)
  document.addEventListener('keydown', e => {
    if (getView() !== 'reader' || typing(e.target) || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const dir = e.key === 'ArrowRight' ? 'next' : e.key === 'ArrowLeft' ? 'prev' : null;
    if (!dir) return;
    const btn = root.querySelector(`.rd-turn-${dir}`);
    if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
  });
  // A clearly sideways swipe turns the page; a vertical drag (scrolling) never does
  let from = null;
  root.addEventListener('touchstart', e => { from = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  root.addEventListener('touchend', e => {
    if (!from) return;
    const t = e.changedTouches[0], dx = t.clientX - from.x, dy = t.clientY - from.y;
    from = null;
    if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy) * 2 || e.target.closest?.('.rd-rows')) return;
    const btn = root.querySelector(dx < 0 ? '.rd-turn-next' : '.rd-turn-prev');
    if (btn && !btn.disabled) btn.click();
  }, { passive: true });
}

// What ui/feed.js registerView takes: the switch button (with its glasses), the ☰ item, the screen's container, its styles
export const readerView = { id: 'reader', label: 'Reader', menu: '👓 Reader', icon: readerGlasses, container: 'readerView', render: renderReader, focus: focusReader, init: initReader, css: readerCss };
