// FIELD EXAMPLES - The mark on a drafted scenario and its one button, drawn from Draft Check alone.

export function draftStrip(view) {
  if (!view) return '';
  const id = String(view.scenarioId).replace(/"/g, '&quot;');
  return `<div class="fx-draft" data-component="Draft check" data-key="${id}">
    <span class="fx-mark">${view.label}</span> <span class="fx-note">${view.note}</span>
    <button type="button" class="fx-ok" data-draft-confirm="${id}">${view.button}</button>
  </div>`;
}
