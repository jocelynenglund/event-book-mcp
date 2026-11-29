// ===========================================
// PUBLIC LIBRARY - Public Library Shelf: the books anyone may read, as the Bookshelves and the first visit show them:
// one spine each, in cloth, with a small "public" mark. Nothing at all when the list is empty or could not be fetched.
// (feature: public-library, see README.md)
// ===========================================

import { shelfSize } from '../library/bookcaseLayout.js';

const CLOTHS = ['#2f5d62', '#7a2f3a', '#2f5d8a', '#5a3f7a', '#8a5a2a', '#2f6a4f'];
const clothOf = id => CLOTHS[([...String(id)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 0) >>> 0) % CLOTHS.length];

const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const dayText = at => at && !isNaN(new Date(at)) ? DAY.format(new Date(at)) : '';

const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

// entries: what GET /public-library answered (null: it could not be reached). tryFirst: the first book wears "Try me" (the first visit).
// -> { shown, title, count, books: [{ id, shareId, title, blurb, size, by, published, thickness, height, cloth, tryMe }] }
export function publicLibraryShelf(entries, { tryFirst = false } = {}) {
  const list = (Array.isArray(entries) ? entries : []).filter(e => e && e.publicId && e.shareId && e.title);
  return {
    shown: list.length > 0,
    title: 'Public library',
    count: list.length,
    size: shelfSize({ standing: list.map((e) => Math.min(96, Math.round(52 + 7 * Math.sqrt(Math.max(0, e.slices || 0)))) + 4) }),
    books: list.map((e, i) => ({
      id: e.publicId, shareId: e.shareId, title: e.title, blurb: e.blurb || '',
      size: `${plural(e.slices || 0, 'slice')} · ${plural(e.scenarios || 0, 'scenario')}`,
      meta: `${e.slices || 0} · ${e.scenarios || 0}`,
      by: e.by || '', published: dayText(e.publishedAt), publishedAt: e.publishedAt || '',
      thickness: Math.min(96, Math.round(52 + 7 * Math.sqrt(Math.max(0, e.slices || 0)))),
      height: Math.min(200, Math.max(150, 120 + (e.slices || 0) * 5, 70 + e.title.length * 6)),
      cloth: clothOf(e.publicId), tryMe: tryFirst && i === 0
    }))
  };
}
