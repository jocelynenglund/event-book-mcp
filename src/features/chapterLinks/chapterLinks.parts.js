// ===========================================
// CHAPTER LINKS - Parts, each drawn from its own view alone (nothing here reads the book)
// Chapter link option (view: Chapter Link Menu Option): the "Copy link to this chapter" row of a chapter's ⋮ menu.
// Slice link option (view: Slice Link Menu Option): the "Copy link to this slice" row of a slice's ⋮ menu.
// Each carries the link in data-copy-link and the toast in data-copy-done; chapterLinks.wire.js copies it on a tap.
// alone: the row inside a menu of its own (a book that can't be changed here has only this and sharing).
// A root carries data-component and data-key.
// ===========================================

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const row = (component, key, v) => `
      <div class="sheet-option" data-component="${component}" data-key="${esc(key)}" data-copy-link="${esc(v.text)}" data-copy-done="${esc(v.done)}" role="button" tabindex="0">
        <div class="sheet-option-icon" style="background: var(--surface-hover);">🔗</div>
        <div class="sheet-option-text">
          <div class="sheet-option-title">${esc(v.title)}</div>
          <div class="sheet-option-desc">${esc(v.note)}</div>
        </div>
      </div>`;
const boxed = (html, alone) => alone ? `<div class="sheet-options">${html}</div>` : html;

export const chapterLinkOption = (v, { alone = false } = {}) => v ? boxed(row('Chapter link option', v.chapterId, v), alone) : '';
export const sliceLinkOption = (v, { alone = false } = {}) => v ? boxed(row('Slice link option', v.sliceId, v), alone) : '';
