// ===========================================
// CHAPTER LINKS - Chapter Link Menu Option (SV): the "Copy link to this chapter" row of a chapter's ⋮ menu.
// -> { chapterId, title, note, text (the link), done (the toast) }, or null when the chapter is gone or the book has no id.
// where: { bookId, kept }, read from the device unless given. (feature: chapter-links, see README.md)
// ===========================================

import { linkUrl, copiedToast } from './chapterLinks.rules.js';
import { bookWhere } from './where.js';

export function chapterLinkMenuOption(state, chapterId, where = bookWhere()) {
  if (!where || !state.chapters?.[chapterId]) return null;
  return {
    chapterId, title: 'Copy link to this chapter',
    note: where.kept ? 'Opens this book right at the chapter' : 'Opens it on this device until the book is in your library',
    text: linkUrl({ bookId: where.bookId, chapterId }), done: copiedToast(where)
  };
}
