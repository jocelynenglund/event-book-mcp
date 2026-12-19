// ===========================================
// SCENARIO SCRUBBER - The tap on "⏱ Scrub" and the steps (feature: scenario-scrubber)
// It draws from Scenario Scrub and reads nothing of the book itself; it records no events. A step changes only the part of the scrubber
// that moves (the slider keeps the finger on it).
// ===========================================

import { projectState } from '../../core/projections.js';
import { scenarioScrub } from './scenarioScrub.read.js';
import { scenarioScrubber, stepLabel } from './scenarioScrubber.parts.js';
import { ensureScenarioScrubberStyles } from './scenarioScrubber.styles.js';

ensureScenarioScrubberStyles();

const scrubNow = (scenarioId, step) => scenarioScrub(projectState(), scenarioId, step);

function show(panel, step) {
  const view = scrubNow(panel.dataset.scenario, step);
  if (!view) return;
  const next = document.createElement('div');
  next.innerHTML = scenarioScrubber(view);
  const fresh = next.firstElementChild;
  panel.querySelector('.scrub-view').replaceWith(fresh.querySelector('.scrub-view'));
  panel.querySelector('.scrub-count').textContent = fresh.querySelector('.scrub-count').textContent;
  panel.querySelector('.scrub-prev').disabled = view.step <= 0;
  panel.querySelector('.scrub-next').disabled = view.step >= view.steps;
  const range = panel.querySelector('.scrub-range');
  if (Number(range.value) !== view.step) range.value = view.step;
  range.setAttribute('aria-label', stepLabel(view));
  range.setAttribute('aria-valuetext', stepLabel(view));
}

// the ‹ › buttons and the ⏱ Scrub toggle (board/sheets.js asks each sheet module whether a tap is its own)
export function onSheetAction(a, t) {
  if (a === 'scrub-toggle') {
    const slot = document.getElementById(`scrub-slot-${t.dataset.scenario}`);
    if (!slot) return true;
    const open = slot.hidden;
    if (open && !slot.firstElementChild) {
      const view = scrubNow(t.dataset.scenario, 1);
      if (!view) return true;
      slot.innerHTML = scenarioScrubber(view);
    }
    slot.hidden = !open;
    t.setAttribute('aria-expanded', String(open));
    return true;
  }
  if (a === 'scrub-step') {
    const panel = t.closest('.scrub');
    const range = panel?.querySelector('.scrub-range');
    if (range) { range.value = Math.max(0, Math.min(Number(panel.dataset.steps), Number(range.value) + Number(t.dataset.delta))); show(panel, Number(range.value)); }
    return true;
  }
  return false;
}

// the slider (an input event, not a tap)
if (typeof document !== 'undefined') document.addEventListener('input', e => {
  const range = e.target.closest?.('.scrub-range');
  const panel = range?.closest('.scrub');
  if (panel) show(panel, Number(range.value));
});
