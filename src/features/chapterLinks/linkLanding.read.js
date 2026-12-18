// ===========================================
// CHAPTER LINKS - Link Landing (SV): where a link's &chapter= / &slice= puts you once its book is open.
// aim: { chapter, slice } as the address carried them (a chapter's id; a slice's id, S-number or short ref).
// -> null when the link names neither;
//    { kind: 'slice', sliceId, chapterId }                      the slice (its chapter is opened for it)
//    { kind: 'chapter', chapterId, toast? }                     the chapter (toast: a slice it also named is not in the book)
//    { kind: 'missing', toast }                                 nothing of it is in the book: the book opens as usual, saying so
// (feature: chapter-links, see README.md)
// ===========================================

import { findSlice } from './chapterLinks.rules.js';

const noSlice = 'That slice isn’t in this book any more';
const noChapter = 'That chapter isn’t in this book any more';

export function linkLanding(state, aim) {
  const { chapter = null, slice = null } = aim || {};
  if (!chapter && !slice) return null;
  const found = slice ? findSlice(state, slice) : null;
  if (found) return { kind: 'slice', sliceId: found.id, chapterId: found.chapterId || null };
  const hasChapter = chapter && state.chapters?.[chapter];
  if (hasChapter) return { kind: 'chapter', chapterId: chapter, ...(slice ? { toast: noSlice } : {}) };
  return { kind: 'missing', toast: slice ? noSlice : noChapter };
}
