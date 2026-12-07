// ===========================================
// READER - Reader Turn (SV)
// Where the page turns to: the slice before and the slice after the one being read, in book order across chapters (a slice that was deleted is not
// in the book, so it is skipped); "none" (null) at the ends, and in an empty book.
// -> { previous: sliceId | null, next: sliceId | null }
// ===========================================

import { readerSlices, readerSlice } from './reader.rules.js';

export function readerTurn(state, asked = null) {
  const slice = readerSlice(state, asked);
  const all = readerSlices(state), at = slice ? all.findIndex(s => s.id === slice.id) : -1;
  return { previous: at > 0 ? all[at - 1].id : null, next: at >= 0 && at < all.length - 1 ? all[at + 1].id : null };
}
