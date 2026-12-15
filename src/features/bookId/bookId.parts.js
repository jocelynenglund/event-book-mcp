// ===========================================
// BOOK ID - the component: the line on a book's details sheet with the id and a Copy button. Draws only from the view it is handed
// (Book Id Line), marks its root with data-component and data-key, and touches nothing of the books. (feature: book-id, see README.md)
// ===========================================

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// view: Book Id Line
export function bookIdPart(view) {
  if (!view) return '';
  return `<div class="bkid-line" data-component="Book id" data-key="${esc(view.id)}"><span class="bkid-label">${esc(view.label)}</span> <code class="bkid-id">${esc(view.id)}</code> <button type="button" class="bkid-copy" data-bookid-action="copy" data-bookid="${esc(view.id)}" aria-label="${esc(view.copyAria)}">${esc(view.copyLabel)}</button></div>`;
}
