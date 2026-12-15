// ===========================================
// SEVEN STEPS - Chapter Steps Popover (SV): the list the strip opens: the seven steps, each ticked or not, and the hint for the next one.
// -> { key: the chapter, chapterId, title, rows: [{ key, number, name, done, next }], hint: "Next: plot the events in order" | "All seven steps are done" } or null.
// ===========================================

import { chapterSteps } from './sevenSteps.rules.js';

export function chapterStepsPopover(state, chapterId) {
  const chapter = state.chapters?.[chapterId];
  if (!chapter) return null;
  const { steps, doneCount, next } = chapterSteps(chapterId, state);
  return {
    key: chapterId, chapterId, title: `${chapter.name}: ${doneCount} of 7`,
    rows: steps.map((s, i) => ({ key: s.key, number: i + 1, name: s.name, done: s.done, next: s.key === next?.key })),
    hint: next ? `Next: ${next.hint}` : 'All seven steps are done'
  };
}
