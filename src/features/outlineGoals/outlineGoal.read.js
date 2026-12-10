// OUTLINE GOALS - View: Outline Goal (feature: outline-goals)
// The book's goal (its preface) and its one line (its description), which open the Outline. Both empty in a new book.
// `length` says how big the goal reads: "short" (up to 140 characters) is a headline, "medium" (141-300) a lead paragraph,
// "long" (over 300) a paragraph, so a goal that is a page of text does not shout.
// `html` is the goal read as safe Markdown (paragraphs, lists, bold, code, links; everything else escaped); `goal` stays the source text.
import { renderMarkdown } from '../../core/markdown.js';
export const GOAL_SHORT_MAX = 140;
export const GOAL_MEDIUM_MAX = 300;
export function outlineGoal(state) {
  const goal = String(state.preface || '').trim();
  const length = goal.length <= GOAL_SHORT_MAX ? 'short' : goal.length <= GOAL_MEDIUM_MAX ? 'medium' : 'long';
  return { goal, html: renderMarkdown(goal), length, oneLine: String(state.modelDescription || '').trim() };
}
