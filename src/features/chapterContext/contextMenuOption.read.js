// ===========================================
// CHAPTER CONTEXT - Context Menu Option (SV): the "Context…" row of a chapter's ⋮ menu, saying what it is in now.
// -> { chapterId, title: 'Context…', desc } or null when the chapter is gone.
// ===========================================

import { contextOfChapter } from './chapterContext.rules.js';

export function contextMenuOption(state, chapterId) {
  if (!state.chapters?.[chapterId]) return null;
  const c = contextOfChapter(state, chapterId);
  return { chapterId, title: 'Context…', desc: c ? `${c.name}${c.external ? ' · external system' : ''}` : 'The system or module this chapter belongs to' };
}
