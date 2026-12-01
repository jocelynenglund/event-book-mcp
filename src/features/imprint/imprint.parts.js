// ===========================================
// IMPRINT - the components: the colophon on a book's title area, the mark at the foot of a spine, the line on a desk cover and the
// "Stamp with my press" control. Each draws only from the view it is handed (Imprint Colophon, Spine Imprint, Desk Cover Imprint,
// Stamp With My Press), marks its root with data-component and data-key, and touches nothing of the books. (feature: imprint, see README.md)
// ===========================================

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const colours = v => `--im-bg:${v.bg};--im-ink:${v.ink};--im-ring:${v.ring}`;

// The colophon: a thin rule, "Published by", the seal in the sign's style (stacked, centred), the house name in spaced small caps, then
// "est. ‹year› · stamped ‹date›". Tapping it opens the house register when the stamp is yours, else the read-only card. view: Imprint Colophon
export function imprintColophonPart(view, key = 'colophon', cardHtml = '') {
  if (!view) return '';
  return `<div class="im-colophon" data-component="Imprint colophon" data-key="${esc(key)}" data-style="${esc(view.style)}" style="${colours(view)}" role="button" tabindex="0" data-imprint-action="${view.action === 'register' ? 'register' : 'card'}" title="${esc(view.house)}: ${view.action === 'register' ? 'open the house register' : 'who stamped this book'}"><span class="im-by">Published by</span><span class="im-sealdisc"><span class="im-mono">${esc(view.initials)}</span></span><span class="im-name">${esc(view.house)}</span>${view.line ? `<span class="im-line">${esc(view.line)}</span>` : ''}${view.action !== 'register' && cardHtml ? `<template class="im-card-template">${cardHtml}</template>` : ''}</div>`;
}

// The read-only card (a sheet's content): the seal and who stamped the book. No register, nothing to edit. view: Imprint Card
export function imprintCardPart(view) {
  if (!view) return '';
  return `<div class="im-card" data-component="Imprint card" data-key="card" data-style="${esc(view.style)}" style="${colours(view)}"><span class="im-sealdisc"><span class="im-mono">${esc(view.initials)}</span></span><span class="im-cardtext">${esc(view.text)}</span></div>`;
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
