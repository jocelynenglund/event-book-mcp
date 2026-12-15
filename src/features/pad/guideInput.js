// ===========================================
// PAD - The notation guide on the screen (screen glue)
// The kind card opens when the pointer has rested half a second on a colour of the strip (a computer: it is only a hint, never takes a click,
// and goes when the pointer leaves, a press, a scroll or Escape) or when a finger holds one for half a second (a phone: it stays, with its
// "Add this example", until a tap elsewhere or Escape). The ? of the toolbar
// opens the full guide in the board's sheet. It draws the views Pad Kind Card and Pad Guide the screen hands it the state for, and reads no book.
// ===========================================

import { padKindCard as cardView } from './padKindCard.read.js';
import { padGuide as guideView } from './padGuide.read.js';
import { padKindCard as cardBox, padGuide as guideBox } from './pad.parts.js';
import { openBoardSheet } from '../board/sheets/shared.js';

const HOLD_MS = 500, REST_MS = 500;
let slot = null, anchor = null, leaving = null, resting = null, restOn = null;

const mount = () => slot ||= Object.assign(document.getElementById('padView').appendChild(document.createElement('div')), { id: 'padKindSlot', className: 'pad-kind-slot' });

export function hideKindCard() {
  clearTimeout(leaving);
  anchor = null;
  if (slot) { slot.innerHTML = ''; slot.hidden = true; }
}

// The card for the colour `swatch` (a [data-pad-swatch] button) stands on, under it and kept inside the screen
export function showKindCard(swatch, state, editable, passive = false) {
  const view = cardView(state, { colour: swatch.dataset.padSwatch, editable });
  if (!view) return;
  clearTimeout(leaving);
  const box = mount();
  anchor = swatch;
  box.innerHTML = cardBox(view);
  box.hidden = false;
  box.dataset.passive = passive;   // a hover card takes no pointer (see the stylesheet); a held finger's does, for its button
  // Always under the strip, never above it (a card above would reach under the top bar), and never taller than the room left: a hover card
  // first tightens its spacing, then is cut at the room with a fade and "More in the ? guide"; a held finger's card scrolls instead
  const r = swatch.getBoundingClientRect(), top = r.bottom + 8, avail = Math.max(120, window.innerHeight - top - 8), card = box.querySelector('.pad-kind-card');
  box.dataset.compact = 'false'; box.dataset.cut = 'false'; box.dataset.scroll = 'false';
  box.style.setProperty('--kind-avail', `${avail}px`);
  const over = () => card.scrollHeight > avail + 1;
  if (over()) box.dataset.compact = 'true';
  if (over()) { if (passive) { box.dataset.cut = 'true'; box.appendChild(Object.assign(document.createElement('div'), { className: 'pad-kind-more', textContent: 'More in the ? guide' })); } else box.dataset.scroll = 'true'; }
  const w = box.offsetWidth;
  box.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - w - 8))}px`;
  box.style.top = `${top}px`;
}

export function openGuide(state, editable) {
  hideKindCard();
  openBoardSheet(guideBox(guideView(state, { editable })));
  document.querySelector('#boardSheet .sheet')?.scrollTo(0, 0);   // the sheet keeps its scroll from the last time: the guide opens at its title
}

// A press on a swatch held for HOLD_MS (touch): the card, and `held()` says the press was one, so the tap or drag it would be is not
export function holdSwatch(swatch, getState, editable) {
  let held = false;
  const timer = setTimeout(() => { held = true; showKindCard(swatch, getState(), editable()); }, HOLD_MS);
  return { cancel: () => clearTimeout(timer), held: () => held };
}

// Hover (mouse and pen) on the strip: the card waits until the pointer has rested on a colour for REST_MS, and it never takes a click: it is
// pointer-events: none, shows no "Add this example" (the ? guide has that), and goes the moment the pointer leaves the colour, anything is
// pressed or scrolled, or Escape. A held finger (touch) keeps its interactive card. getState / editable: the screen's now
export function initGuide(getState, editable) {
  const onSwatch = t => t.closest?.('[data-pad-swatch]'), onCard = t => t.closest?.('.pad-kind-card');
  const cancel = () => { clearTimeout(resting); resting = null; restOn = null; };
  const away = () => { cancel(); if (anchor) hideKindCard(); };
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    // A button held down is a drag (a new note off the strip, a move, a lasso): no card, and one showing goes
    if (e.buttons) { away(); return; }
    const s = onSwatch(e.target);
    if (!s || !document.getElementById('padView')?.offsetParent) { away(); return; }
    if (s === anchor || s === restOn) return;   // already showing, or already waiting: small moves do not restart the wait
    away();
    restOn = s;
    resting = setTimeout(() => { resting = null; restOn = null; showKindCard(s, getState(), false, true); }, REST_MS);
  });
  document.addEventListener('pointerout', e => {
    if (e.pointerType === 'touch') return;
    if (onSwatch(e.target) && !onSwatch(e.relatedTarget)) away();
  });
  document.addEventListener('pointerdown', e => { cancel(); if (anchor && !onCard(e.target)) hideKindCard(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') away(); });
  for (const type of ['wheel', 'scroll']) document.addEventListener(type, away, { capture: true, passive: true });
  window.addEventListener('resize', away);
}
