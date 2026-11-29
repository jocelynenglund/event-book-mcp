// OUTLINE GOALS - what the MCP outline tool prints for this feature (feature: outline-goals)
// The goal, the criteria with their proven state, and each chapter's description, draft events and ladder. Empty for a book with none.
import { outlineGoal } from './outlineGoal.read.js';
import { acceptanceCriteria } from './acceptanceCriteria.read.js';
import { chapterDraftEvents } from './chapterDraftEvents.read.js';
import { chapterLadder } from './chapterLadder.read.js';
import { criteriaProven } from './criteriaProven.read.js';
import { goalsOf, activeCriteria, chapterIdOf } from './rules.js';
import { addCriterion, removeCriterion, describeChapter } from './command.js';
import { writePreface, describeModel } from '../board/command.js';
import { projectState } from '../../core/projections.js';

// Lines to put under the book's title line
export function outlineGoalsLines(state) {
  const { goal } = outlineGoal(state);
  const rows = acceptanceCriteria(state);
  const lines = [];
  if (goal) lines.push(`Goal: ${goal}`);
  if (rows.length) {
    const { proven, total } = criteriaProven(state);
    lines.push(`Acceptance criteria (${proven} of ${total} proven by a must-have scenario):`);
    rows.forEach(r => lines.push(`  ${r.proven ? '✓' : '○'} ${r.text}${r.chapters.length ? ` [${r.chapters.map(c => c.name).join(', ')}]` : ''}${r.proven ? ` · proven by ${r.proofs.map(p => p.name).join('; ')}` : ' · not proven yet'}`));
  }
  return lines;
}

// Lines for one chapter: its description, its draft events and how far it has got (nothing for a chapter with none of them)
export function chapterGoalsLines(state, chapterId) {
  const description = String(goalsOf(state).descriptions[chapterId] || '').trim();
  const { drafts } = chapterDraftEvents(state, chapterId);
  const { reached } = chapterLadder(state, chapterId);
  if (!description && !drafts.length && reached === 'none') return [];
  return [`   ${description ? description + ' · ' : ''}${drafts.length ? `draft events: ${drafts.join(', ')} · ` : ''}reached: ${reached}`];
}

// edit_chapter {goal}: the chapter's one-line goal (what the Outline shows under its heading); '' clears it. A refusal throws its words.
export function setChapterGoal(chapterId, goal) {
  const why = describeChapter({ chapterId, description: goal });
  if (why) throw new Error(why);
}

// The edit_goals tool, given the server's schema helper S. Everything is checked before anything is written, so a refusal changes nothing.
export const editGoalsTool = ({ S }) => ({
  name: 'edit_goals', edits: true,
  description: 'Set the book\'s goal (why it is being written: its preface, the Outline\'s "Goal:") and its one-line description, and add acceptance criteria, each linked to chapters by name. criteria: [{text, chapters?: [chapter names]}] are added to the ones there; replaceCriteria: true removes the existing ones first. Refused, nothing changed, for a chapter name the book does not have (the reply lists them) or a criterion with no text. The outline shows them (with "not proven yet" until a must-have scenario proves each one). Chapter goals: edit_chapter {goal}.',
  inputSchema: { type: 'object', properties: { goal: S, description: S, criteria: { type: 'array', items: { type: 'object', properties: { text: S, chapters: { type: 'array', items: S } }, required: ['text'] } }, replaceCriteria: { type: 'boolean' } } },
  run: ({ goal, description, criteria, replaceCriteria }) => {
    if (goal === undefined && description === undefined && criteria === undefined && !replaceCriteria) throw new Error('Give a goal, a description, criteria or any of them');
    const st = projectState();
    const rows = criteria || [];
    const empty = rows.findIndex(r => !String(r?.text ?? '').trim());
    if (empty >= 0) throw new Error(`Criterion ${empty + 1} has no text`);
    const unknown = [...new Set(rows.flatMap(r => r.chapters || []).filter(ref => !chapterIdOf(st, ref)).map(ref => String(ref).trim()))];
    if (unknown.length) throw new Error(`No chapter called ${unknown.join(', ')} (chapters: ${st.chapterOrder.map(id => st.chapters[id]?.name).join('; ')})`);
    const read = why => { if (why) throw new Error(why); };
    if (goal !== undefined) writePreface(goal);
    if (description !== undefined) describeModel(String(description).trim());
    if (replaceCriteria) activeCriteria(st).forEach(x => read(removeCriterion({ criterionId: x.id })));
    for (const r of rows) read(addCriterion({ text: r.text, chapters: r.chapters || [] }));
    const now = projectState();
    if ((goal !== undefined && String(goal).trim() !== (now.preface || '')) || (rows.length && activeCriteria(now).length < rows.length)) throw new Error('Read only: nothing was changed');
    return `Goal: ${now.preface ? 'set' : 'none'}. ${activeCriteria(now).length} acceptance criteri${activeCriteria(now).length === 1 ? 'on' : 'a'} in the book${rows.length ? ` (${rows.length} added${replaceCriteria ? ', the others removed' : ''})` : ''}.`;
  }
});
