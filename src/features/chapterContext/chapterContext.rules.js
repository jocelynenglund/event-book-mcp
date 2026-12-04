// ===========================================
// CHAPTER CONTEXT - The rules (pure): what puts a chapter in a context, and what makes a context external.
// A chapter can be put in a context (a system or a module: "Orders", "Horizon"); a context can be marked external, a system we do not build, modelled
// so we see what happens there. Names match without regard to case; the first one written is kept for display.
// Set Chapter Context: Given a chapter → Then ChapterContextSet. Refused: no such chapter, already in it, nothing to clear.
// Mark Context External / Internal: Given a chapter in the context → Then ContextMarkedExternal / ContextMarkedInternal. Refused: no chapter has it, already so.
// ===========================================

export const keyOf = s => String(s ?? '').trim().toLowerCase();

// The contexts the book uses, in the order of their first chapter: [{ name, key, external, chapterIds }]
export function contextsOf(state) {
  const out = new Map();
  (state.chapterOrder || []).filter(id => state.chapters?.[id] && state.chapterContexts?.[id]).forEach(id => {
    const k = keyOf(state.chapterContexts[id]);
    if (!out.has(k)) out.set(k, { name: state.chapterContexts[id], key: k, external: (state.externalContexts || []).some(c => keyOf(c) === k), chapterIds: [] });
    out.get(k).chapterIds.push(id);
  });
  return [...out.values()];
}

// A chapter's context: { name, key, external } or null
export function contextOfChapter(state, chapterId) {
  const name = state.chapterContexts?.[chapterId];
  if (!name || !state.chapters?.[chapterId]) return null;
  const known = contextsOf(state).find(c => c.key === keyOf(name));
  return { name: known?.name || name, key: keyOf(name), external: !!known?.external };
}

export const isExternalChapter = (state, chapterId) => !!contextOfChapter(state, chapterId)?.external;
// A slice in a chapter of an external context: planned elsewhere, so it asks nothing of this plan
export const externalSlice = (state, slice) => !!slice && !!slice.chapterId && isExternalChapter(state, slice.chapterId);

// The text a context is saved under: trimmed, in the casing the book already uses for it
const canonical = (state, text) => {
  const t = String(text ?? '').trim();
  return contextsOf(state).find(c => c.key === keyOf(t))?.name || t;
};

// Set Chapter Context (pure): the book's state and { chapterId, context } → { event } or { refused }
export function decideSetContext(state, { chapterId, context } = {}) {
  if (!state.chapters?.[chapterId]) return { refused: 'No such chapter' };
  const now = state.chapterContexts?.[chapterId] || '';
  const text = String(context ?? '').trim();
  if (!text) return now ? { event: { chapterId, context: '' } } : { refused: 'Not in a context' };
  if (keyOf(now) === keyOf(text)) return { refused: `Already in ${now}` };
  return { event: { chapterId, context: canonical(state, text) } };
}

// Mark Context External (pure): { context } → { event } or { refused }
export function decideMarkExternal(state, { context } = {}) {
  const c = contextsOf(state).find(x => x.key === keyOf(context));
  if (!c) return { refused: 'No chapter has that context' };
  if (c.external) return { refused: 'Already external' };
  return { event: { context: c.name } };
}

// Mark Context Internal (pure)
export function decideMarkInternal(state, { context } = {}) {
  const c = contextsOf(state).find(x => x.key === keyOf(context));
  if (!c) return { refused: 'No chapter has that context' };
  if (!c.external) return { refused: 'Already internal' };
  return { event: { context: c.name } };
}

// What a context says about its chapters, for the sheet's note: "Applies to every chapter in Horizon (2)"
export const appliesText = c => `Applies to every chapter in ${c.name} (${c.chapterIds.length})`;

// ---------- In files ----------
// A chapter's context in a model file: the clean JSON has `context` on the chapter and `externalContexts` on the book; the plain-text model has it on the
// chapter's heading: "## Order pool {context: Horizon · external}"

export const contextNameOf = (state, chapterId) => contextOfChapter(state, chapterId)?.name;
export const externalContextNames = state => contextsOf(state).filter(c => c.external).map(c => c.name);
export const saysExternal = (names, context) => (Array.isArray(names) ? names : []).some(n => keyOf(n) === keyOf(context));

export const mdContextSuffix = (state, chapterId) => {
  const c = contextOfChapter(state, chapterId);
  return c ? ` {context: ${c.name}${c.external ? ' · external' : ''}}` : '';
};

// "Order pool {context: Horizon · external}" → { name: 'Order pool', context: 'Horizon', external: true }; a heading without one → { name }
export function splitMdContext(heading) {
  const m = /^(.*?)\s*\{context:\s*([^}]*?)\s*\}\s*$/.exec(String(heading ?? ''));
  if (!m || !m[1].trim()) return { name: heading };
  const ext = /\s*·\s*external$/i.exec(m[2]);
  const context = (ext ? m[2].slice(0, ext.index) : m[2]).trim();
  return context ? { name: m[1].trim(), context, external: !!ext } : { name: m[1].trim() };
}
