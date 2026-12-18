// ===========================================
// CHAPTER LINKS - Slice Link Menu Option (SV): the "Copy link to this slice" row of a slice's ⋮ menu.
// -> { sliceId, title, note, text (the link), done (the toast) }, or null when the slice is gone or the book has no id.
// where: { bookId, kept }, read from the device unless given. (feature: chapter-links, see README.md)
// ===========================================

import { linkUrl, copiedToast } from './chapterLinks.rules.js';
import { bookWhere } from './where.js';

export function sliceLinkMenuOption(state, sliceId, where = bookWhere()) {
  if (!where || !state.slices?.[sliceId]) return null;
  return {
    sliceId, title: 'Copy link to this slice',
    note: where.kept ? 'Opens this book right at the slice' : 'Opens it on this device until the book is in your library',
    text: linkUrl({ bookId: where.bookId, sliceId }), done: copiedToast(where)
  };
}
