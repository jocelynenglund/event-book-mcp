// OUTLINE GOALS - View: Outline Summary (feature: outline-goals)
// The counts in the pills under the goal: how many criteria and how many chapters the book has.
import { activeCriteria } from './rules.js';
import { isExternalChapter } from '../chapterContext/chapterContext.rules.js'; // feature: chapter-context

export function outlineSummary(state) {
  let chapterIds = state.chapterOrder.filter(id => state.chapters[id]);
  chapterIds = chapterIds.filter(id => !isExternalChapter(state, id)); // feature: chapter-context
  return { criteria: activeCriteria(state).length, chapters: chapterIds.length };
}
