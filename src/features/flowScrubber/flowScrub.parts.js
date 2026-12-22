// ===========================================
// SCENARIO SCRUBBER - Flow parts (feature: flow-scrubber), each drawn from its own view and nothing else:
//   Flow scrub button (Flow Scrub Offer): the ⏱ on a read model's sticky, Flow chips (Flows to scrub): the flows to pick from,
//   Flow scrubber (Flow Scrub): ‹ › and the slider, then the read model as the events so far give it,
//   Flow story (A flow's story): the events the flow records, the one at this step marked, later ones greyed.
// ===========================================

import { ensureFlowScrubberStyles } from './flowScrubber.styles.js';

ensureFlowScrubberStyles();

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const flowStepLabel = v => `Step ${v.step} of ${v.steps}`;

// On a read model's sticky (a span: the sticky is itself a button): a tap or Enter opens the scrubber
export const flowScrubButton = v => `<span class="flowsc-btn" role="button" tabindex="0" data-component="Flow scrub button" data-key="${escapeHtml(v.elementId)}" data-action="flowscrub" data-el="${escapeHtml(v.elementId)}" data-slice="${escapeHtml(v.sliceId)}" aria-label="Scrub ${escapeHtml(v.name)} along a flow" title="Scrub ${escapeHtml(v.name)} along a flow">⏱</span>`;

// The flows that pass the read model: main first, the chosen one pressed
export const flowChips = v => `<div class="flowsc-chips" role="group" aria-label="Flows that pass ${escapeHtml(v.readModel)}" data-component="Flow chips" data-key="${escapeHtml(v.readModelId)}">${v.flows.map(f =>
  `<button class="flowsc-chip${f.chosen ? ' on' : ''}" data-board-action="flowscrub-flow" data-flow="${escapeHtml(f.key)}" aria-pressed="${f.chosen}">${escapeHtml(f.name)}</button>`).join('')}</div>`;

// The read model at this step: the bar (‹ › and the slider), what the events so far give it, and the view scenarios that stop here (✓ / ⚠)
export const flowScrubber = v => `<div class="flowsc-scrubber" data-component="Flow scrubber" data-key="${escapeHtml(v.readModelId)}" data-steps="${v.steps}">
    <div class="flowsc-bar">
      <button class="sheet-btn secondary flowsc-prev" data-board-action="flowscrub-step" data-delta="-1" aria-label="Previous step"${v.step <= 0 ? ' disabled' : ''}>‹</button>
      <input type="range" class="flowsc-range" min="0" max="${v.steps}" step="1" value="${v.step}" aria-label="${flowStepLabel(v)}" aria-valuetext="${flowStepLabel(v)}">
      <button class="sheet-btn secondary flowsc-next" data-board-action="flowscrub-step" data-delta="1" aria-label="Next step"${v.step >= v.steps ? ' disabled' : ''}>›</button>
    </div>
    <div class="flowsc-count">${flowStepLabel(v)}${v.step ? '' : ' · nothing yet'}</div>
    <div class="flowsc-rm" aria-live="polite">
      <div class="flowsc-rm-name">${escapeHtml(v.readModel)}</div>
      <dl class="flowsc-fields">${v.shown.map(f => `<div class="flowsc-field"><dt>${escapeHtml(f.field)}</dt><dd>${escapeHtml(f.text)}</dd></div>`).join('')}${v.notYet.map(f => `<div class="flowsc-field waiting"><dt>${escapeHtml(f.field)}</dt><dd></dd></div>`).join('')}</dl>
      ${(v.checks || []).map(c => `<p class="flowsc-check${c.ok ? ' ok' : ' off'}">${escapeHtml(c.text)}</p>`).join('')}
      ${v.note ? `<p class="flowsc-note">${escapeHtml(v.note)}</p>` : ''}
    </div>
  </div>`;

// The flow's events, the one at this step marked; where the examples disagree; the slices with nothing to tell
export const flowStoryList = v => `<div class="flowsc-story" data-component="Flow story" data-key="${escapeHtml(v.flow)}">
    <div class="flowsc-story-name">${escapeHtml(v.flow)}</div>
    <ol class="flowsc-events" aria-label="Events in ${escapeHtml(v.flow)}">${v.rows.map(r => `<li class="flowsc-event ${r.mark}${r.before ? ' before' : ''}"${r.mark === 'now' ? ' aria-current="step"' : ''}><span class="flowsc-n">${r.step}</span> <span class="flowsc-slice">${escapeHtml(r.slice)}</span> <span class="flowsc-ev">${escapeHtml(r.event)}</span></li>`).join('')}</ol>
    ${v.disagree.length ? `<ul class="flowsc-disagree">${v.disagree.map(d => `<li>⚠ ${escapeHtml(d)}</li>`).join('')}</ul>` : ''}
    ${v.leftOut.length ? `<p class="flowsc-left">Not given a story: ${v.leftOut.map(escapeHtml).join(', ')}</p>` : ''}
  </div>`;
