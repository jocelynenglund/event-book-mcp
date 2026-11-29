// ===========================================
// BUILD VERSIONS - Built chapter (SV: Built Chapter)
// A plan started from a build: whether a chapter holds only shipped slices. Those chapters are Done (the mark says at which edition and
// commit) and start folded; the New chapter, where new slices go, is not. chapterId: a chapter of the plan.
// -> { id, done, label }
// ===========================================

import { isShipped } from './rules.js';

export function builtChapter(state, chapterId) {
  const slices = Object.values(state.slices || {}).filter(s => s.chapterId === chapterId);
  const done = !!state.shipped && slices.length > 0 && slices.every(s => isShipped(state, s.id));
  return { id: chapterId, done, label: done ? `Done: edition ${state.shipped.edition} at ${state.shipped.commit}` : '' };
}

// The chapters of a plan started from a build that are Done: they start folded
export const doneChapterIds = state => state.shipped ? Object.keys(state.chapters).filter(id => builtChapter(state, id).done) : [];
