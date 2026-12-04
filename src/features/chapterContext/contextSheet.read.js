// ===========================================
// CHAPTER CONTEXT - Context Sheet (SV): the small sheet a chapter's "Context…" opens: one field (what the chapter is in now), the book's own contexts as chips
// to pick, Clear, and, once the chapter is in a context, a switch "External system (we do not build it)" that says it applies to every chapter in that context.
// error: what the last try was refused for.
// -> { key, chapterId, title, context, chips: [{ name, count, picked, external }], canClear, toggle: { context, external, applies } | null, error } or null (the chapter is gone).
// ===========================================

import { contextsOf, contextOfChapter, appliesText } from './chapterContext.rules.js';

export function contextSheet(state, chapterId, { error = null } = {}) {
  const chapter = state.chapters?.[chapterId];
  if (!chapter) return null;
  const now = contextOfChapter(state, chapterId);
  const all = contextsOf(state);
  const mine = now && all.find(c => c.key === now.key);
  return {
    key: chapterId, chapterId, title: chapter.name, context: now?.name || '',
    chips: all.map(c => ({ name: c.name, count: c.chapterIds.length, picked: c.key === now?.key, external: c.external })),
    canClear: !!now,
    toggle: mine ? { context: mine.name, external: mine.external, applies: appliesText(mine) } : null,
    error: error || null
  };
}
