// ===========================================
// CHAPTER CONTEXT - Outline Context Groups (SV): the Outline Layout with its chapters grouped by context: each context's chapters together (the contexts in the
// order of their first chapter), then the chapters with none ("No context"). The first chapter of each group carries `contextGroup` (the key the heading is drawn
// from: Outline Context Heading); part headings do not apply while grouped. A book with no contexts is left as it is.
// ===========================================

import { keyOf } from './chapterContext.rules.js';

export function outlineContextGroups(state, layout) {
  if (!layout?.chapters?.length || !Object.keys(state.chapterContexts || {}).length) return layout;
  const keyOfEntry = ch => (ch.id && state.chapterContexts?.[ch.id] ? keyOf(state.chapterContexts[ch.id]) : '');
  const groups = new Map();
  layout.chapters.forEach(ch => { const k = keyOfEntry(ch); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(ch); });
  const keys = [...groups.keys()].filter(k => k).concat(groups.has('') ? [''] : []);
  const chapters = keys.flatMap(k => groups.get(k).map((ch, i) => ({ ...ch, partHeading: null, ...(i === 0 ? { contextGroup: k } : {}) })));
  return { ...layout, chapters };
}
