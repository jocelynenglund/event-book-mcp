// ===========================================
// STAGE FILTER - components, each drawn from its view alone (Stage Filter Counts).
// ===========================================

// Stage filter note: "Showing: To refine ✕"; the ✕ is the tap on the chip that's on, so it goes back to All
export function stageFilterChip(view) {
  if (!view?.on) return '';
  return `<div class="st-note" data-component="Stage filter note" data-key="stage-note"><span>Showing: <b>${view.label}</b></span><button class="st-note-x" data-status-filter="${view.key}" aria-label="Show all slices">✕</button></div>`;
}

// Stage chips: show only the slices at one stage; tapping the one that's on goes back to All
export function stageChips(view) {
  if (!view?.chips?.length) return '';
  return `<span class="st-filter" data-component="Stage chips" data-key="stages" role="group" aria-label="Show slices">${view.chips.map(c => `
    <button class="st-chip ${c.on ? 'on' : ''}" data-status-filter="${c.key}" aria-pressed="${c.on}">${c.label}${c.count == null ? '' : ` <span class="st-n">${c.count}</span>`}</button>`).join('')}</span>`;
}

// Filtered out notice: "Nothing built yet · Show all" (a stage alone, in its own words) or "Nothing here matches “zebra” · Show all", in place of the slices a filter hides. Show all is the stage chip's own tap
// when only a stage is on, the Outline's when a search is on too
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function filteredOutNoticeLine(view) {
  if (!view?.visible) return '';
  const act = view.clear === 'all' ? 'data-outline-action="show-all"' : `data-status-filter="${esc(view.stageKey)}"`;
  return `<div class="fo-note" data-component="Filtered out notice" data-key="filtered-out" role="status"><span>${view.says ? esc(view.says) : `Nothing here matches <b>${esc(view.label)}</b>`}</span><span class="fo-dot"> · </span><button class="fo-all" ${act}>Show all</button></div>`;
}
