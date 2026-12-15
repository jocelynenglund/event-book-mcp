// ===========================================
// SEVEN STEPS - Chapter Steps Strip (SV): the seven small segments a chapter's header wears, and the name of the next step.
// -> { key: the chapter, chapterId, segments: [{ key, name, done, next }], doneCount, nextName, label } or null when the chapter is not in the book.
// label: "Event Modeling steps: 4 of 7 — next: Own" ("all 7 done" when none is left).
// ===========================================

import { chapterSteps } from './sevenSteps.rules.js';

export function chapterStepsStrip(state, chapterId) {
  if (!state.chapters?.[chapterId]) return null;
  const { steps, doneCount, next } = chapterSteps(chapterId, state);
  return {
    key: chapterId, chapterId, doneCount, nextName: next ? next.name : '',
    segments: steps.map(s => ({ key: s.key, name: s.name, done: s.done, next: s.key === next?.key })),
    label: next ? `Event Modeling steps: ${doneCount} of 7 — next: ${next.name}` : 'Event Modeling steps: all 7 done'
  };
}
