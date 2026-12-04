// ===========================================
// CHAPTER CONTEXT - Chapter External Backdrop (SV): whether a chapter's columns on the board are drawn as another system's: lightly hatched and muted.
// { key: the chapter, chapterId, context } for a chapter of an external context, else null.
// ===========================================

import { contextOfChapter } from './chapterContext.rules.js';

export function chapterExternalBackdrop(state, chapterId) {
  const c = contextOfChapter(state, chapterId);
  return c?.external ? { key: chapterId, chapterId, context: c.name } : null;
}
