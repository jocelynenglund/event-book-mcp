// ===========================================
// READER - Reader Contents (SV, a list)
// The table of contents: every chapter of the book in book order, each with its number (its place in the chapter order), its name, how many slices
// it holds, whether the slice being read sits in it, the slice to turn to when it is tapped (its first; null for a chapter with no slices yet), and,
// for the chapter being read only, its slices in order (number, name, the one being read marked). Slices in no chapter are listed as one
// "Not in a chapter" entry (no number) before the chapters. An empty book: [].
// -> [{ chapterId | null, number | null, name, sliceCount, current, firstSliceId | null, slices: [{ sliceId, ref, name, current }] }]
// ===========================================

import { getBoardGroups, sliceRef, sliceTitle } from '../../core/projections.js';
import { readerSlice } from './reader.rules.js';

export function readerContents(state, asked = null) {
  const at = readerSlice(state, asked);
  if (!at) return [];
  return getBoardGroups(state).filter(g => g.chapter || g.slices.length).map(g => {
    const chapterId = g.chapter?.id || null, current = (at.chapterId || null) === chapterId;
    return {
      chapterId, number: g.chapter ? state.chapterOrder.indexOf(chapterId) + 1 : null, name: g.chapter ? g.chapter.name : 'Not in a chapter',
      sliceCount: g.slices.length, current, firstSliceId: g.slices[0]?.id || null,
      slices: current ? g.slices.map(s => ({ sliceId: s.id, ref: sliceRef(state, s.id), name: sliceTitle(s, state), current: s.id === at.id })) : []
    };
  });
}
