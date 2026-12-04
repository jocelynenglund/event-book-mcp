// ===========================================
// CHAPTER CONTEXT - Outline Context Heading (SV): the heading over a group of chapters when the Outline is grouped by context: the context's name
// ("· external" for a system we do not build) and how many chapters it holds; chapters with none are "No context".
// key '' is that last group. -> { key, name, external, count, text } or null when no chapter is in it.
// ===========================================

import { contextsOf, keyOf } from './chapterContext.rules.js';

export function outlineContextHeading(state, key = '') {
  if (!key) {
    const without = (state.chapterOrder || []).filter(id => state.chapters?.[id] && !state.chapterContexts?.[id]).length;
    return without ? { key: '', name: 'No context', external: false, count: without, text: 'No context' } : null;
  }
  const c = contextsOf(state).find(x => x.key === keyOf(key));
  return c ? { key: c.key, name: c.name, external: c.external, count: c.chapterIds.length, text: c.external ? `${c.name} · external` : c.name } : null;
}
