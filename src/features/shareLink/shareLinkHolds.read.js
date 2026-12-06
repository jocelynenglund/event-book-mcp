// ===========================================
// SHARE LINK - Share Link Holds: what a link made from the sheet carries, said plainly, so a partial link is never silent.
// ===========================================

import { getBoardGroups } from '../../core/projections.js';
import { scopeOf } from '../shareImage/scope.js';

const NAMED_MAX = 3; // chapters are named while they are this few

// scope: the link's (see scopeOf; null is the whole book)
// -> { whole, chapters, of (chapters in the book), text }
export function shareLinkHolds(state, scope = null) {
  const groups = getBoardGroups(state).filter(g => g.slices.length);
  const chapters = groups.filter(g => g.chapter);
  const total = groups.reduce((n, g) => n + g.slices.length, 0);
  const wanted = scopeOf(scope);
  if (wanted.slices) {
    const n = wanted.slices.length;
    return { whole: false, chapters: 0, of: chapters.length, text: `${n === 1 ? 'One slice' : n + ' slices'} of ${total}` };
  }
  const held = wanted.chapters ? chapters.filter(g => wanted.chapters.includes(g.chapter.id)) : chapters;
  if (!wanted.chapters || held.length === chapters.length) {
    return { whole: true, chapters: chapters.length, of: chapters.length, text: chapters.length ? `Whole book: ${chapters.length} chapters, ${total} slices` : `Whole book: ${total} slices` };
  }
  const names = held.map(g => g.chapter.name);
  return { whole: false, chapters: held.length, of: chapters.length, text: `${held.length} of ${chapters.length} chapters` + (held.length <= NAMED_MAX ? ': ' + names.join(', ') : '') };
}
