// ===========================================
// IMPRINT - the components: the seal on a book's title area, the mark at the foot of a spine, the line on a desk cover and the
// "Stamp with my press" control. Each draws only from the view it is handed (Imprint Seal, Spine Imprint, Desk Cover Imprint,
// Stamp With My Press), marks its root with data-component and data-key, and touches nothing of the books. (feature: imprint, see README.md)
// ===========================================

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const colours = v => `--im-bg:${v.bg};--im-ink:${v.ink};--im-ring:${v.ring}`;

// The seal on the title area: the initials in the sign's colours, then "‹HOUSE› · est. ‹year›". view: Imprint Seal
export function imprintSealPart(view, key = 'seal') {
  if (!view) return '';
  return `<span class="im-seal" data-component="Imprint seal" data-key="${esc(key)}" data-style="${esc(view.style)}" style="${colours(view)}" title="Stamped by ${esc(view.house)}"><span class="im-mono">${esc(view.initials)}</span> <span class="im-words">${esc(view.words)}</span></span>`;
}

// A tiny mark at the foot of a spine: the initials. view: Spine Imprint
export function imprintSpinePart(view) {
  if (!view) return '';
  return `<span class="im-spine" data-component="Imprint spine mark" data-key="spine" style="${colours(view)}" title="${esc(view.words)}" aria-hidden="true">${esc(view.initials)}</span>`;
}

// The press's line on a desk cover. view: Desk Cover Imprint
export function imprintCoverPart(view) {
  if (!view) return '';
  return `<span class="im-cover" data-component="Imprint cover mark" data-key="cover" style="${colours(view)}"><span class="im-mono">${esc(view.initials)}</span> <span class="im-words">${esc(view.words)}</span></span>`;
}

// "Stamp with my press": a row in a book's ⋮ menu (as: 'option') or a button on its details (as: 'button'). view: Stamp With My Press
export function stampWithMyPressPart(view, { id = '', as = 'option' } = {}) {
  if (!view?.show) return '';
  if (as === 'button') return `<button class="ed-btn" data-component="Stamp with my press" data-key="${esc(id)}" data-library-action="stamp-imprint" data-model="${esc(id)}">${esc(view.label)}</button>`;
  return `<div class="sheet-option" data-component="Stamp with my press" data-key="${esc(id)}" data-library-action="stamp-imprint" data-model="${esc(id)}">
        <div class="sheet-option-icon" style="background: var(--surface-hover);">✒</div>
        <div class="sheet-option-text">
          <div class="sheet-option-title">${esc(view.label)}</div>
          <div class="sheet-option-desc">Marks this book as published by ${esc(view.house)}</div>
        </div>
      </div>`;
}
