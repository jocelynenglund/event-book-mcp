// ===========================================
// OPEN QUESTIONS - Parts: the switch beside the stage chips (draws from Open Questions Switch alone)
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function openQuestionsSwitchChip(view) {
  if (!view) return '';
  return `<button class="oq-switch${view.on ? ' on' : ''}" data-component="Open questions switch" data-key="open-questions" data-open-questions="toggle" aria-pressed="${view.on}" title="A planning guide: show or put away what is still open">${escapeHtml(view.label)}${view.count ? ` <span class="oq-n">${view.count}</span>` : ''}</button>`;
}
