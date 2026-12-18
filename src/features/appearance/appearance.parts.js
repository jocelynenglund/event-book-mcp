// ===========================================
// APPEARANCE - the Appearance control in the Settings sheet, drawn from its one view (appearanceChoices) alone (feature: appearance, see README.md)
// A root carries data-component and data-key. The taps are read by appearance.screen.js (data-appearance-theme / data-appearance-accent).
// ===========================================

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function appearanceControlPart(v) {
  const theme = t => `<button type="button" class="ap-opt" role="radio" aria-checked="${t.selected}" data-appearance-theme="${esc(t.id)}">${esc(t.label)}</button>`;
  const accent = a => `<button type="button" class="ap-sw" role="radio" aria-checked="${a.selected}" data-appearance-accent="${esc(a.id)}" aria-label="${esc(a.label)}" title="${esc(a.label)}" style="--sw:${esc(a.swatch)}"></button>`;
  const chip = c => `<i class="ap-chip" style="--chip:${esc(c.fill)};--edge:${esc(c.edge || 'transparent')}"></i>`;
  const notes = o => `<button type="button" class="ap-note" role="radio" aria-checked="${o.selected}" data-appearance-notes="${esc(o.id)}"><span class="ap-chips">${o.chips.map(chip).join('')}</span>${esc(o.label)}</button>`;
  return `<div class="ap" data-component="Appearance control" data-key="appearance">
    <div class="ap-row"><span class="ap-name" id="apThemeName">Theme</span><div class="ap-seg" role="radiogroup" aria-labelledby="apThemeName">${v.themes.map(theme).join('')}</div></div>
    <div class="ap-row" data-live="${v.notesLive}"><span class="ap-name" id="apNotesName">Notes in dark${v.notesLive ? '' : ' <em>applies in dark</em>'}</span><div class="ap-notes" role="radiogroup" aria-labelledby="apNotesName">${v.notesOptions.map(notes).join('')}</div></div>
    <div class="ap-row"><span class="ap-name" id="apAccentName">Accent</span><div class="ap-swatches" role="radiogroup" aria-labelledby="apAccentName">${v.accents.map(accent).join('')}</div></div>
  </div>`;
}
