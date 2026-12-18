// ===========================================
// EMD - Parts: the summary after an import
// Draws from the one view it is handed and nothing else (no book, no store). A root carries data-component and data-key.
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// EMD Import Summary → the sheet shown right after an import
export function emdSummarySheet(v) {
  const notes = v.lines.length ? `
    <div class="emd-section"><div class="ti-h">Lines not read (${v.lines.length})</div><ul class="ti-list">${v.lines.map(k => `<li><span class="emd-where">${escapeHtml(k.where)}</span>${k.why ? `: ${escapeHtml(k.why)}` : ''}</li>`).join('')}</ul></div>`
    : '<p class="emd-clean">Every line was read.</p>';
  const made = v.sliceNames.length ? `<ul class="ti-list">${v.sliceNames.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>` : '';
  return `
    <div class="emd-summary" data-component="EMD import summary" data-key="${escapeHtml(v.name)}">
      <div class="sheet-title">${escapeHtml(v.name)} <span class="bd-sheet-sub">imported from EMD</span></div>
      <p class="ti-line">${escapeHtml(v.chapters)} · ${escapeHtml(v.slices)}${v.lines.length ? '' : ' · nothing skipped'}</p>${made}${notes}
      <button class="sheet-btn" data-board-action="close">Read the model</button>
    </div>`;
}
