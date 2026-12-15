// ===========================================
// SEVEN STEPS - The taps (feature: seven-steps): a strip opens a small popover with the seven steps; Escape, a tap outside, or the strip again closes it.
// One listener on the document (capture), so a strip works wherever it is drawn. The popover is drawn by Chapter Steps Popover.
// ===========================================

import { projectState } from '../../core/projections.js';
import { chapterStepsPopover } from './chapterStepsPopover.read.js';
import { chapterStepsPopoverBox } from './sevenSteps.parts.js';
import { ensureSevenStepsStyles } from './sevenSteps.styles.js';

export const initSevenSteps = ensureSevenStepsStyles;

let opener = null;   // the strip that opened the popover

export function closeStepsPopover({ focus = false } = {}) {
  document.querySelector('.s7-pop')?.remove();
  if (focus && opener?.isConnected) opener.focus();
  opener = null;
}

function openStepsPopover(strip) {
  closeStepsPopover();
  const html = chapterStepsPopoverBox(chapterStepsPopover(projectState(), strip.dataset.s7Open));
  if (!html) return;
  const holder = document.createElement('div');
  holder.innerHTML = html.trim();
  const pop = holder.firstElementChild;
  document.body.appendChild(pop);
  opener = strip;
  const r = strip.getBoundingClientRect();
  const w = pop.offsetWidth, h = pop.offsetHeight;
  pop.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - w - 8))}px`;
  pop.style.top = `${r.bottom + 6 + h > window.innerHeight - 8 ? Math.max(8, r.top - h - 6) : r.bottom + 6}px`;
}

export function onSevenStepsTap(e) {
  const strip = e.target.closest?.('[data-s7-open]');
  if (strip) { e.preventDefault(); e.stopPropagation(); if (opener === strip) closeStepsPopover(); else openStepsPopover(strip); return; }
  if (opener && !e.target.closest?.('.s7-pop')) closeStepsPopover();
}

document.addEventListener('keydown', e => { if (e.key === 'Escape' && opener) { e.stopPropagation(); closeStepsPopover({ focus: true }); } }, true);
