// ===========================================
// READER - Reader Chapter Contents (SV, a list)
// "In this chapter": the slices of the chapter the slice being read sits in, in book order, each with its number, its name and whether it is the one
// being read (a slice in no chapter: the book's loose slices). With its id, to turn to it. An empty book: [].
// -> [{ sliceId, ref, name, current }]
// ===========================================

import { sliceRef, sliceTitle } from '../../core/projections.js';
import { readerSlices, readerSlice } from './reader.rules.js';

export function readerChapterContents(state, asked = null) {
  const slice = readerSlice(state, asked);
  if (!slice) return [];
  return readerSlices(state).filter(s => (s.chapterId || null) === (slice.chapterId || null))
    .map(s => ({ sliceId: s.id, ref: sliceRef(state, s.id), name: sliceTitle(s, state), current: s.id === slice.id }));
}
