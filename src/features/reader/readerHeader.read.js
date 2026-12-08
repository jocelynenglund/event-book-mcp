// ===========================================
// READER - Reader Header (SV)
// What the Reader's head says: the book's title ("Untitled book" with no name), the chapter the slice sits in ("Chapter 2 · Joining a household":
// its place in the book's chapter order and its name; null for a slice in no chapter), where the slice is among all the book's slices ("3 of 3"),
// and how far through the book that is (0 to 1, for the thin progress line). An empty book has a title and nothing else.
// -> { bookTitle, chapter | null, position | null, progress }
// ===========================================

import { readerSlices, readerSlice, readerChapterLine } from './reader.rules.js';

export function readerHeader(state, asked = null) {
  const bookTitle = state.modelName || 'Untitled book';
  const slice = readerSlice(state, asked);
  if (!slice) return { bookTitle, chapter: null, position: null, progress: 0 };
  const all = readerSlices(state), at = all.findIndex(s => s.id === slice.id) + 1;
  return { bookTitle, chapter: readerChapterLine(state, slice), position: `${at} of ${all.length}`, progress: at / all.length };
}
