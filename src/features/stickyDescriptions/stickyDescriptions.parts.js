// ===========================================
// STICKY DESCRIPTIONS - Parts, each drawn from its own view alone (nothing here reads the book)
// Sticky description field (view: Sticky Description Field): the box on a sticky's ⋮ menu.
// Sticky description mark (view: Sticky Description On Card): the ¶ on a Board sticky, its words as the tooltip.
// Outline sticky descriptions (view: Outline Sticky Descriptions): the words under a slice's Outline row.
// Slice page sticky description (view: Slice Page Sticky Description): the words under a sticky's name on the Slice page.
// A root carries data-component and data-key.
// ===========================================

import { ensureStickyDescriptionStyles } from './stickyDescriptions.styles.js';

ensureStickyDescriptionStyles();

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// On the sticky's ⋮ menu (view: Sticky Description Field)
export function stickyDescriptionFieldPart(view) {
  if (!view) return '';
  return `
    <div class="sd-field" data-component="Sticky description field" data-key="${escapeHtml(view.elementId)}">
      <label class="bd-sheet-label" for="emDescription">Description <span class="sd-optional">optional</span></label>
      <textarea class="sheet-input sd-text" id="emDescription" rows="2" maxlength="${view.max}" placeholder="What this sticky means, in a line or two" aria-label="Description">${escapeHtml(view.text)}</textarea>
      <div class="sd-count" id="emDescriptionCount">${escapeHtml(view.count)}</div>
    </div>`;
}

// On a Board sticky (view: Sticky Description On Card): a span, as the sticky is itself a button
export function stickyDescriptionMark(view) {
  if (!view) return '';
  return `<span class="sd-mark" data-component="Sticky description mark" data-key="${escapeHtml(view.key)}" title="${escapeHtml(view.text)}" aria-label="Description: ${escapeHtml(view.text)}">¶</span>`;
}

// On an Outline row (view: Outline Sticky Descriptions)
export function outlineStickyDescriptionsPart(view) {
  if (!view?.items?.length) return '';
  return `<span class="sd-outline" data-component="Outline sticky descriptions" data-key="${escapeHtml(view.key)}">${view.items.map(i =>
    `<span class="sd-outline-line" data-type="${escapeHtml(i.type)}"><b>${escapeHtml(i.name)}</b> ${escapeHtml(i.text)}</span>`).join('')}</span>`;
}

// On the Slice page's sticky (view: Slice Page Sticky Description)
export function slicePageStickyDescriptionPart(view) {
  if (!view) return '';
  return `<span class="sd-page" data-component="Slice page sticky description" data-key="${escapeHtml(view.key)}">${escapeHtml(view.text)}</span>`;
}
