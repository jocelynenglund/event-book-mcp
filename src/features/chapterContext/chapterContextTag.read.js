// ===========================================
// CHAPTER CONTEXT - Chapter Context Tag (SV): the small tag a chapter's header wears, in the title that stays pinned: its context, and "· EXTERNAL"
// when that context is a system we do not build. { key: the chapter, chapterId, text: "HORIZON · EXTERNAL", context, external, title } or null (no context).
// ===========================================

import { contextOfChapter } from './chapterContext.rules.js';

export function chapterContextTag(state, chapterId) {
  const c = contextOfChapter(state, chapterId);
  if (!c) return null;
  return { key: chapterId, chapterId, text: `${c.name}${c.external ? ' · external' : ''}`.toUpperCase(), context: c.name, external: c.external,
    title: c.external ? `${c.name}: an external system (we do not build it). Tap to change.` : `Context: ${c.name}. Tap to change.` };
}
