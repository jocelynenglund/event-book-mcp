// ===========================================
// SLICE CONNECTIONS - the focus (feature: slice-connections)
// With the "◎ Focus" toggle on (off by default), hover a slice on the board (or a row in the Outline) and the slice with the ones it is connected to stay as they are; every other
// slice fades to about a third. Pointer devices only (hover: hover); the keyboard does the same on a slice's title. On touch the slice
// menu's "Show connections" holds the focus (a chip at the top says whose; a tap on empty space, Esc, or ✕ lets go).
// The map of who is connected to whom is read once per draw (noteConnectionsDraw), never on hover. The fade is a class on the
// board's (or Outline's) root and a data-conn attribute on each slice's parts, and only touches opacity, so nothing moves.
// ===========================================

import { sliceConnections } from './sliceConnections.read.js';
import { connectionsFocusChip } from './connectionsFocusChip.read.js';
import { focusToggle } from './focusToggle.read.js';
import { connectionsChip, focusToggleButton } from './sliceConnections.parts.js';
import { ensureConnectionStyles } from './sliceConnections.styles.js';

// The parts of a slice, on the board and in each Outline: each carries its slice's id in data-key (a lane's is "id:lane")
const PARTS = '[data-component="Board slice header"],[data-component="Board lane"],[data-component="Board scenarios"],[data-component="Board comments"],[data-component="Outline desk row"],[data-component="Outline row"]';
const ROOTS = '#board, #outlineView';
const sliceOf = el => (el.dataset.key || '').split(':')[0];

let drawn = null;        // { book, map }: the book's connections, read once per draw
let hovering = null;     // the slice under the pointer or the keyboard
let held = null;         // the slice whose connections a tap holds

// Focus: the hover fade only happens while it is on (off by default, kept per device). A held ⋮ → Show connections ignores it.
const KEY = 'eventpad.sliceFocus';
let focusOn = (() => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } })();
export const focusToggleChip = () => focusToggleButton(focusToggle(focusOn));
function setFocus(on) {
  focusOn = on;
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* not remembered */ }
  document.querySelectorAll('[data-conn-action="toggle-focus"]').forEach(b => b.setAttribute('aria-pressed', String(on)));
  paint();
}

export function noteConnectionsDraw(book) { drawn = { book, map: sliceConnections(book) }; if (held) drawChip(); }

const roots = () => [...document.querySelectorAll(ROOTS)];
const canHover = () => !!window.matchMedia?.('(hover: hover)').matches;

function clearRoot(root) {
  root.classList.remove('conn-focus');
  root.querySelectorAll('[data-conn]').forEach(el => el.removeAttribute('data-conn'));
}

function paint() {
  const id = held || (focusOn ? hovering : null);
  const links = id && drawn?.map[id];
  roots().forEach(root => {
    if (!links) { if (root.classList.contains('conn-focus')) clearRoot(root); return; }
    const keep = new Set([id, ...links]);
    root.classList.add('conn-focus');
    root.querySelectorAll(PARTS).forEach(el => el.setAttribute('data-conn', keep.has(sliceOf(el)) ? 'on' : 'off'));
  });
  drawChip();
}

function drawChip() {
  let box = document.getElementById('connChip');
  const html = held && drawn ? connectionsChip(connectionsFocusChip(drawn.book, held)) : '';
  if (!html && !box) return;
  if (!box) { box = document.createElement('div'); box.id = 'connChip'; document.body.appendChild(box); }
  box.innerHTML = html;
}

function hover(id) { if (id === hovering) return; hovering = id; if (!held) paint(); }

// Hold a slice's connections (touch: the slice menu's Show connections)
export function holdConnections(sliceId) { held = sliceId; paint(); if (held && !drawn?.map[held]) release(); }
export function release() { held = null; paint(); }

export function initSliceConnections() {
  ensureConnectionStyles();
  const partOf = e => e.target.closest?.(PARTS);
  document.addEventListener('pointerover', e => {
    if (held || e.pointerType === 'touch' || !canHover()) return;
    hover(partOf(e) && partOf(e).closest(ROOTS) ? sliceOf(partOf(e)) : null);
  });
  document.addEventListener('pointerout', e => { if (!e.relatedTarget && hovering) hover(null); });
  document.addEventListener('focusin', e => {
    if (held || !e.target.matches?.('.bd-head-name, .od-row-main, .ol-main')) return;
    const part = partOf(e);
    if (part) hover(sliceOf(part));
  });
  document.addEventListener('focusout', e => { if (e.target.matches?.('.bd-head-name, .od-row-main, .ol-main')) hover(null); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && held) release(); });
  document.addEventListener('click', e => {
    if (e.target.closest?.('[data-conn-action="toggle-focus"]')) { setFocus(!focusOn); return; }
    if (e.target.closest?.('[data-conn-action="clear"]')) { release(); return; }
    // A tap on empty space (not on a slice, a sheet or the chip) lets go
    if (held && !e.target.closest?.(`${PARTS}, .sheet, .sheet-overlay, #connChip, #boardSheet`) && e.target.closest?.(ROOTS)) release();
  });
  // A redraw replaces the parts: paint the focus again on the new ones (a held slice that is gone is let go)
  const redo = () => { if (held && !drawn?.map[held]) held = null; if (held || hovering) paint(); };
  const watch = new MutationObserver(redo);
  roots().forEach(root => watch.observe(root, { childList: true }));
}
