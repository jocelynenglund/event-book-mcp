// ===========================================
// READER - Which slice is being read
// Every slice of the book, in book order (the Board's), and the slice a page shows: the one asked for, else the first; none in an empty book.
// Navigation is not an event: the asked-for slice is this device's view state (reader/view.js), handed to each view as a query.
// ===========================================

import { getOrderedSlices } from '../../core/projections.js';

export const readerSlices = state => getOrderedSlices(state);

// The slice shown: `asked` when the book still has it (a slice deleted meanwhile is gone), else the first slice, else null
export function readerSlice(state, asked) {
  const slices = readerSlices(state);
  return slices.find(s => s.id === asked) || slices[0] || null;
}

// "Chapter 2 · Joining a household": where the slice sits in the book's chapters (null for a slice in no chapter)
export function readerChapterLine(state, slice) {
  const chapter = state.chapters[slice?.chapterId];
  return chapter ? `Chapter ${state.chapterOrder.indexOf(chapter.id) + 1} · ${chapter.name}` : null;
}
