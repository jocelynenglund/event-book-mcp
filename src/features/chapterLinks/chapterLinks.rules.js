// CHAPTER LINKS - the pure bits: the address of a chapter or a slice, and finding a slice by what a link calls it.
// (feature: chapter-links, see README.md)

import { getOrderedSlices, sliceRef, sliceShortRef } from '../../core/projections.js';

export const APP_URL = 'https://eventbook.itsybit.se/';

// The link: the book (its library id, or this device's id for a book not in the library) and, by id so a rename never breaks it, the chapter or slice
export const linkUrl = ({ bookId, chapterId = null, sliceId = null }) =>
  `${APP_URL}?book=${encodeURIComponent(bookId)}${sliceId ? `&slice=${encodeURIComponent(sliceId)}` : chapterId ? `&chapter=${encodeURIComponent(chapterId)}` : ''}`;

// What the toast says once it is copied: a book not in the library has a link that only opens on this device
export const copiedToast = where => where.kept ? 'Link copied' : 'Link copied — it opens on this device until the book is in your library';

// A slice by its id, its S-number ("S2", as the agents' outline numbers it) or its short ref (#3x66g, or just 3x66g)
export function findSlice(state, ref) {
  const text = String(ref ?? '').trim();
  if (!text) return null;
  if (state.slices[text]) return state.slices[text];
  const slices = getOrderedSlices(state);
  if (/^S\d+$/i.test(text)) return slices.find(s => sliceRef(state, s.id) === text.toUpperCase()) || null;
  const short = text.startsWith('#') ? text.toLowerCase() : `#${text.toLowerCase()}`;
  return slices.find(s => sliceShortRef(s.id) === short) || null;
}
