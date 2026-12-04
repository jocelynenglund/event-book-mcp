// ===========================================
// CHAPTER CONTEXT - Commands
// CC: Set Chapter Context — a chapter is put in a context, or taken out of one (ChapterContextSet).
// CC: Mark Context External — the context is a system we do not build (ContextMarkedExternal); Mark Context Internal brings it back.
// Each returns null when it recorded what it should, else why it was refused (the rules are pure: chapterContext.rules.js).
// ===========================================

import { appendEvent, EventTypes, canEditCurrent } from '../../core/eventStore.js';
import { projectState } from '../../core/projections.js';
import { decideSetContext, decideMarkExternal, decideMarkInternal } from './chapterContext.rules.js';

const READ_ONLY = 'Read only: check the book out to change contexts';

export function setChapterContext(chapterId, context) {
  if (!canEditCurrent()) return READ_ONLY;
  const { event, refused } = decideSetContext(projectState(), { chapterId, context });
  if (refused) return refused;
  return appendEvent(EventTypes.ChapterContextSet, event) ? null : READ_ONLY;
}

export function markContextExternal(context) {
  if (!canEditCurrent()) return READ_ONLY;
  const { event, refused } = decideMarkExternal(projectState(), { context });
  if (refused) return refused;
  return appendEvent(EventTypes.ContextMarkedExternal, event) ? null : READ_ONLY;
}

export function markContextInternal(context) {
  if (!canEditCurrent()) return READ_ONLY;
  const { event, refused } = decideMarkInternal(projectState(), { context });
  if (refused) return refused;
  return appendEvent(EventTypes.ContextMarkedInternal, event) ? null : READ_ONLY;
}

// While an import or a plan builds a book: the chapter's context from the file and, when it says so, the context external (the file said it: no refusal worth telling)
export function putChapterContext(chapterId, context, external) {
  if (!context) return;
  setChapterContext(chapterId, context);
  if (external) markContextExternal(context);
}
