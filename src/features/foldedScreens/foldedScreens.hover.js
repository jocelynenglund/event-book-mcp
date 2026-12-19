// ===========================================
// FOLDED SCREENS - Opening a folded screen on the Board: the code that listens.
// Hover (a mouse or trackpad) for ~300 ms shows the screen as a floating card anchored at its sticky; leaving hides it. A click or tap pins it
// open (touch too); another click on the sticky, the card's ✕, Escape, or a click elsewhere folds it. The card is the sticky's own body made
// position: fixed (foldedScreens.styles.js), so nothing underneath moves and the taps inside it (Open, link chips) are the Board's own.
// ===========================================

import { foldedScreenBar } from './foldedScreenBar.read.js';
import { foldedScreenBar as drawBar } from './foldedScreens.parts.js';

const HOVER_MS = 300, WIDTH = 300, MARGIN = 8;
const canHover = () => !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

const face = card => card.querySelector(':scope > [data-fsc-face]');
let open = null, pinned = false, timer = null;

function place(card) {
  const body = card.querySelector(':scope > .bd-card-body');
  if (!body) return;
  // Down to the bar under the board (the book's name, Find, the counts), not behind it
  const bar = document.getElementById('boardStats')?.getBoundingClientRect().top;
  const vw = document.documentElement.clientWidth, vh = bar > 0 ? Math.min(bar, window.innerHeight) : window.innerHeight;
  const w = Math.min(WIDTH, vw - 2 * MARGIN);
  body.style.width = `${w}px`;
  const r = card.getBoundingClientRect();
  const h = body.offsetHeight;
  const left = Math.max(MARGIN, Math.min(r.left, vw - MARGIN - w));
  const top = Math.max(MARGIN, Math.min(r.top, vh - MARGIN - h));
  body.style.left = `${left}px`;
  body.style.top = `${top}px`;
}

function show(card, pin) {
  if (open && open !== card) hide();
  clearTimeout(timer);
  const body = card.querySelector(':scope > .bd-card-body');
  if (!body) return;
  if (!body.querySelector('.fsc-bar')) {
    body.insertAdjacentHTML('afterbegin', drawBar(foldedScreenBar({
      elementId: card.dataset.el, sliceId: card.dataset.slice, name: card.querySelector('.bd-card-name')?.textContent
    })));
  }
  open = card; pinned = pinned || !!pin;
  card.classList.add('fsc-open');
  face(card)?.setAttribute('aria-expanded', 'true');
  place(card);
}

function hide() {
  clearTimeout(timer);
  if (open) {
    open.classList.remove('fsc-open');
    face(open)?.setAttribute('aria-expanded', 'false');
  }
  open = null; pinned = false;
}

// A tap on the sticky's face (its kind and title, or the title in the open card's bar: not its ⋮, 🔗 or anything with a job of its own, nor the card's Open) pins or folds
const isOwnTap = (card, target) => (target.closest('[data-fsc-face]') || target.closest('.fsc-title'))?.closest('.bd-card') === card;

export function initFoldedScreens(board) {
  document.addEventListener('click', e => {
    if (open && !open.isConnected) { open = null; pinned = false; }
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;
    const card = t.closest('.bd-card[data-screen-folded]');
    if (t.closest('[data-fsc-close]') && card) { e.preventDefault(); e.stopPropagation(); hide(); face(card)?.focus(); return; }
    if (t.closest('.fsc-read')) { hide(); return; }   // Open: the sticky's sheet comes up (the Board's own tap); the card folds behind it
    if (open && card !== open) hide();
    if (!card || !board.contains(card) || !isOwnTap(card, t)) return;
    e.preventDefault(); e.stopPropagation();
    if (open === card && pinned) hide(); else show(card, true);
  }, true);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && open) { const card = open, f = face(open); hide(); f?.focus(); }
  });

  board.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch' || !canHover()) return;
    const card = e.target.closest?.('.bd-card[data-screen-folded]');
    if (!card || card === open || card.contains(e.relatedTarget)) return;
    clearTimeout(timer);
    timer = setTimeout(() => { if (card.isConnected && card.matches(':hover')) show(card, false); }, HOVER_MS);
  });
  board.addEventListener('pointerout', e => {
    const card = e.target.closest?.('.bd-card[data-screen-folded]');
    if (!card || card.contains(e.relatedTarget)) return;
    clearTimeout(timer);
    if (open === card && !pinned) hide();
  });

  // The board scrolls under a card that stays put: keep it at its sticky, within the screen
  const follow = () => { if (open?.isConnected) place(open); };
  board.addEventListener('scroll', follow, { passive: true });
  window.addEventListener('resize', follow);
}
