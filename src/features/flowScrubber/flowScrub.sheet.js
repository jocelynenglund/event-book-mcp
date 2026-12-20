// ===========================================
// SCENARIO SCRUBBER - The ⏱ sheet (feature: flow-scrubber): a read model along a flow. It draws from Flows to scrub, Flow Scrub and A flow's
// story, and reads nothing of the book itself; it records no events. A step changes only the parts that move (the slider keeps the finger on it).
// ===========================================

import { projectState } from '../../core/projections.js';
import { openBoardSheet } from '../board/sheets/shared.js';
import { flowsToScrub } from './flowsToScrub.read.js';
import { flowScrub } from './flowScrub.read.js';
import { flowStory } from './flowStory.read.js';
import { flowChips, flowScrubber, flowStoryList, flowStepLabel } from './flowScrub.parts.js';
import { ensureFlowScrubberStyles } from './flowScrubber.styles.js';

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// One replay of the book per draw, handed to the three views
function draw(el, slice, flow, step) {
  const book = projectState();
  const chips = flowsToScrub(book, el, flow, slice);
  if (!chips) return null;
  const key = chips.flows.find(f => f.chosen)?.key;
  const scrub = flowScrub(book, el, key, { sliceId: slice, step });
  const story = flowStory(book, key, { readModelId: el, sliceId: slice, step: scrub?.step ?? 0 });
  return scrub && story ? { chips, scrub, story, key } : null;
}

const body = (d, el, slice) => `<div class="flowsc" data-el="${escapeHtml(el)}" data-slice="${escapeHtml(slice)}" data-flow="${escapeHtml(d.key)}" data-steps="${d.scrub.steps}">
    <div class="sheet-title">⏱ ${escapeHtml(d.scrub.readModel)} along a flow</div>
    ${flowChips(d.chips)}
    <div class="flowsc-grid">${flowScrubber(d.scrub)}${flowStoryList(d.story)}</div>
  </div>`;

// ⏱ on a read model's sticky (readable when the book is not checked out here: it only looks)
export function openFlowScrubSheet(el, slice) {
  ensureFlowScrubberStyles();
  const first = draw(el, slice, 'main', 0);
  if (!first) return;
  const d = first.scrub.steps ? draw(el, slice, first.key, 1) : first;
  openBoardSheet(body(d, el, slice));
}

function redraw(root, flow, step, whole) {
  const { el, slice } = root.dataset;
  const d = draw(el, slice, flow, step);
  if (!d) return;
  const next = document.createElement('div');
  next.innerHTML = body(d, el, slice);
  const fresh = next.firstElementChild;
  if (whole) { root.replaceWith(fresh); return; }
  const swap = sel => root.querySelector(sel).replaceWith(fresh.querySelector(sel));
  swap('.flowsc-story'); swap('.flowsc-rm'); swap('.flowsc-count');
  root.querySelector('.flowsc-prev').disabled = d.scrub.step <= 0;
  root.querySelector('.flowsc-next').disabled = d.scrub.step >= d.scrub.steps;
  const range = root.querySelector('.flowsc-range');
  if (Number(range.value) !== d.scrub.step) range.value = d.scrub.step;
  range.setAttribute('aria-label', flowStepLabel(d.scrub));
  range.setAttribute('aria-valuetext', flowStepLabel(d.scrub));
}

// the flow chips and ‹ › (board/sheets.js asks each sheet module whether a tap is its own)
export function onSheetAction(a, t) {
  const root = t.closest('.flowsc');
  if (!root) return false;
  if (a === 'flowscrub-flow') { redraw(root, t.dataset.flow, Number(root.querySelector('.flowsc-range')?.value) || 0, true); return true; }
  if (a === 'flowscrub-step') {
    const range = root.querySelector('.flowsc-range');
    range.value = Math.max(0, Math.min(Number(root.dataset.steps), Number(range.value) + Number(t.dataset.delta)));
    redraw(root, root.dataset.flow, Number(range.value), false);
    return true;
  }
  return false;
}

// the slider (an input event, not a tap)
if (typeof document !== 'undefined') document.addEventListener('input', e => {
  const range = e.target.closest?.('.flowsc-range');
  const root = range?.closest('.flowsc');
  if (root) redraw(root, root.dataset.flow, Number(range.value), false);
});
