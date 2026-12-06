// ===========================================
// COPY FOR AN AGENT - The components, each drawn from its own view alone:
//   copyForAgentButton   Copy For Agent Line          a small 🔗 beside a scenario, a slice
//   copyForAgentOption   Copy For Agent Menu Option   a row in a ⋮ menu
// Both carry the line to copy in data-copy-agent; the feature's wire (copyForAgent.wire.js) copies it on a tap.
// ===========================================

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const copyForAgentButton = view => view
  ? `<button class="ca-btn" data-component="Copy for an agent button" data-key="${esc(view.scenarioId || view.sliceId || 'book')}" data-copy-agent="${esc(view.text)}" aria-label="${esc(view.label)}" title="${esc(view.label)}">🔗</button>`
  : '';

export const copyForAgentOption = view => view
  ? `<div class="sheet-option" data-component="Copy for an agent menu option" data-key="${esc(view.scope)}" data-copy-agent="${esc(view.text)}">
      <div class="sheet-option-icon" style="background: var(--surface-hover);">🔗</div>
      <div class="sheet-option-text"><div class="sheet-option-title">${esc(view.title)}</div><div class="sheet-option-desc">${esc(view.note)}</div></div>
    </div>`
  : '';
