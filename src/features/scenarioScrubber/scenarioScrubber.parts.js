// ===========================================
// SCENARIO SCRUBBER - Parts (feature: scenario-scrubber): the "⏱ Scrub" toggle, and the scrubber it opens, each drawn from its own view
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stepLabel = v => v.step ? `Step ${v.step} of ${v.steps}` : `Step 0 of ${v.steps}`;

// On a scenario in a slice's scenarios drawer: a button that opens the scrubber just below it (view Scenario Scrub Offer)
export const scrubToggle = v => `<div class="scrub-wrap" data-component="Scrub toggle" data-key="${v.scenarioId}">
    <button class="sheet-btn secondary scrub-toggle" data-board-action="scrub-toggle" data-scenario="${v.scenarioId}" aria-expanded="false" aria-controls="scrub-slot-${v.scenarioId}">⏱ Scrub</button>
    <div class="scrub-slot" id="scrub-slot-${v.scenarioId}" hidden></div>
  </div>`;

// The events and the read model at a step: the part that changes when the step does (view Scenario Scrub)
const scrubView = v => `<div class="scrub-view">
      <ol class="scrub-events" aria-label="Given events">${v.events.map(e => `<li class="scrub-event ${e.n < v.step ? 'done' : e.n === v.step ? 'now' : 'later'}"${e.n === v.step ? ' aria-current="step"' : ''}><span class="scrub-n">${e.n}</span> ${escapeHtml(e.text)}</li>`).join('')}</ol>
      <div class="scrub-rm" aria-live="polite">
        <div class="scrub-rm-name">${escapeHtml(v.readModel)}</div>
        ${v.shown.length || v.notYet.length ? `<dl class="scrub-fields">${v.shown.map(f => `<div class="scrub-field${v.differs.some(d => d.field === f.field) ? ' differs' : ''}"><dt>${escapeHtml(f.field)}</dt><dd>${escapeHtml(f.text)}</dd></div>`).join('')}${v.notYet.map(f => `<div class="scrub-field waiting"><dt>${escapeHtml(f.text)}</dt><dd>${v.step ? '' : 'waiting'}</dd></div>`).join('')}</dl>` : '<p class="scrub-none">No fields.</p>'}
        ${v.differs.length ? `<ul class="scrub-differs">${v.differs.map(d => `<li>⚠ ${escapeHtml(d.text)}</li>`).join('')}</ul>` : ''}
      </div>
    </div>`;

// The scrubber: ‹ › and a slider over the steps (0 to the last Given event), the events with the one at this step marked, the read model beside them
export const scenarioScrubber = v => `<div class="scrub" data-component="Scenario scrubber" data-key="${v.scenarioId}" data-scenario="${v.scenarioId}" data-steps="${v.steps}">
    <div class="scrub-bar">
      <button class="sheet-btn secondary scrub-prev" data-board-action="scrub-step" data-delta="-1" aria-label="Previous step"${v.step <= 0 ? ' disabled' : ''}>‹</button>
      <input type="range" class="scrub-range" min="0" max="${v.steps}" step="1" value="${v.step}" aria-label="${stepLabel(v)}" aria-valuetext="${stepLabel(v)}">
      <button class="sheet-btn secondary scrub-next" data-board-action="scrub-step" data-delta="1" aria-label="Next step"${v.step >= v.steps ? ' disabled' : ''}>›</button>
    </div>
    <div class="scrub-count">${stepLabel(v)}${v.step ? '' : ' · nothing yet'}</div>
    ${scrubView(v)}
  </div>`;

export { stepLabel };
