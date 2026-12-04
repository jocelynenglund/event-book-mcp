// CHAPTER CONTEXT - What the book's events say about its contexts (called by core/projections.js once per event, after its own handling)
// state.chapterContexts: { chapterId: 'Horizon' } and state.externalContexts: ['Horizon'], kept apart from the chapters so nothing that copies a
// chapter can take a context along by accident. A deleted chapter leaves its context. Names match without regard to case; the first one written is kept.
import { ChapterContextEvents as E } from './chapterContext.events.js';

const key = s => String(s ?? '').trim().toLowerCase();

const leave = (state, chapterId) => {
  if (!state.chapterContexts) return;
  delete state.chapterContexts[chapterId];
  if (!Object.keys(state.chapterContexts).length) delete state.chapterContexts;
};

export function projectChapterContext(state, event) {
  const d = event.data || {};
  if (event.type === 'ModelSnapshot') {
    const s = d.state || {};
    if (s.chapterContexts && Object.keys(s.chapterContexts).length) state.chapterContexts = { ...s.chapterContexts }; else delete state.chapterContexts;
    if (s.externalContexts?.length) state.externalContexts = [...s.externalContexts]; else delete state.externalContexts;
    return;
  }
  if (event.type === E.ChapterContextSet) {
    const name = String(d.context ?? '').trim();
    if (!name) leave(state, d.chapterId); else (state.chapterContexts ||= {})[d.chapterId] = name;
  } else if (event.type === E.ContextMarkedExternal) {
    const name = String(d.context ?? '').trim();
    if (name && !(state.externalContexts || []).some(c => key(c) === key(name))) (state.externalContexts ||= []).push(name);
  } else if (event.type === E.ContextMarkedInternal) {
    if (!state.externalContexts) return;
    state.externalContexts = state.externalContexts.filter(c => key(c) !== key(d.context));
    if (!state.externalContexts.length) delete state.externalContexts;
  } else if (event.type === 'ChapterDeleted') {
    leave(state, d.chapterId);
  }
}
