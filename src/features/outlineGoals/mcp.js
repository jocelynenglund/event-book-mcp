// OUTLINE GOALS - what the MCP outline tool prints for this feature (feature: outline-goals)
// The goal, the criteria with their proven state, and each chapter's description, draft events and ladder. Empty for a book with none.
import { outlineGoal } from './outlineGoal.read.js';
import { acceptanceCriteria } from './acceptanceCriteria.read.js';
import { chapterDraftEvents } from './chapterDraftEvents.read.js';
import { chapterLadder } from './chapterLadder.read.js';
import { criteriaProven } from './criteriaProven.read.js';
import { goalsOf, activeCriteria, chapterIdOf, isProven, sameName } from './rules.js';
import { addCriterion, removeCriterion, describeChapter, linkProof, unlinkProof, newCriterionId } from './command.js';
import { writePreface, describeModel } from '../board/command.js';
import { projectState, liveScenarios } from '../../core/projections.js';

// Lines to put under the book's title line
// sliceLabel (optional): sliceId -> "S2 Add an expense", so a proof names the slice it is on
export function outlineGoalsLines(state, sliceLabel = null) {
  const { goal } = outlineGoal(state);
  const rows = acceptanceCriteria(state);
  const lines = [];
  if (goal) lines.push(`Goal: ${goal}`);
  if (rows.length) {
    const { proven, total } = criteriaProven(state);
    lines.push(`Acceptance criteria (${proven} of ${total} proven by a must-have scenario):`);
    rows.forEach(r => lines.push(`  ${r.proven ? '✓' : '○'} ${r.text}${r.chapters.length ? ` [${r.chapters.map(c => c.name).join(', ')}]` : ''}${r.proven ? ` · proven by ${r.proofs.map(p => p.name + (sliceLabel ? ` (${sliceLabel(state.scenarios[p.scenarioId]?.sliceId)})` : '')).join('; ')}` : ' · not proven yet'}`));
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
export const editGoalsTool = ({ S, findSlice, sliceLabel }) => ({
  name: 'edit_goals', edits: true,
  description: 'Set the book\'s goal (why it is being written: its preface, the Outline\'s "Goal:"; the goal takes Markdown: paragraphs on blank lines, - or 1. lists, # small headings, **bold**, *italic*, `code`, [text](https://...) links; no raw HTML) and its one-line description, and add acceptance criteria, each linked to chapters by name. criteria: [{text, chapters?: [chapter names]}] are added to the ones there; replaceCriteria: true removes the existing ones first. Refused, nothing changed, for a chapter name the book does not have (the reply lists them) or a criterion with no text. The outline shows them (with "not proven yet" until a must-have scenario proves each one). proofs: ["<scenario name>" | {scenario, slice?}] on a criterion link the must-have scenarios that prove it (same refusals as link_proof; checked before anything is written). Chapter goals: edit_chapter {goal}; proofs later: link_proof / unlink_proof.',
  inputSchema: { type: 'object', properties: { goal: S, description: S, criteria: { type: 'array', items: { type: 'object', properties: { text: S, chapters: { type: 'array', items: S }, proofs: { type: 'array', items: { anyOf: [S, { type: 'object', properties: { scenario: S, slice: S }, required: ['scenario'] }] } } }, required: ['text'] } }, replaceCriteria: { type: 'boolean' } } },
  run: ({ goal, description, criteria, replaceCriteria }) => {
    if (goal === undefined && description === undefined && criteria === undefined && !replaceCriteria) throw new Error('Give a goal, a description, criteria or any of them');
    const st = projectState();
    const rows = criteria || [];
    const empty = rows.findIndex(r => !String(r?.text ?? '').trim());
    if (empty >= 0) throw new Error(`Criterion ${empty + 1} has no text`);
    const unknown = [...new Set(rows.flatMap(r => r.chapters || []).filter(ref => !chapterIdOf(st, ref)).map(ref => String(ref).trim()))];
    if (unknown.length) throw new Error(`No chapter called ${unknown.join(', ')} (chapters: ${st.chapterOrder.map(id => st.chapters[id]?.name).join('; ')})`);
    const read = why => { if (why) throw new Error(why); };
    const deps = { findSlice, sliceLabel };
    // proofs resolved up front: a refusal changes nothing
    const wanted = rows.map((r, i) => {
      const found = [];
      for (const p of r.proofs || []) {
        const ref = typeof p === 'string' ? { scenario: p } : p;
        const sc = resolveScenario(st, ref.scenario, ref.slice, deps);
        if (!sc.mustHave) throw new Error(`${sc.name} is a nice to have: mark it ★ must have to prove a criterion`);
        if (found.includes(sc.id)) throw new Error(`Criterion ${i + 1} lists ${sc.name} twice`);
        found.push(sc.id);
      }
      return found;
    });
    if (goal !== undefined) writePreface(goal);
    if (description !== undefined) describeModel(String(description).trim());
    if (replaceCriteria) activeCriteria(st).forEach(x => read(removeCriterion({ criterionId: x.id })));
    rows.forEach((r, i) => {
      const criterionId = newCriterionId();
      read(addCriterion({ criterionId, text: r.text, chapters: r.chapters || [] }));
      wanted[i].forEach(scenarioId => read(linkProof({ criterionId, scenarioId })));
    });
    const now = projectState();
    if ((goal !== undefined && String(goal).trim() !== (now.preface || '')) || (rows.length && activeCriteria(now).length < rows.length)) throw new Error('Read only: nothing was changed');
    return `Goal: ${now.preface ? 'set' : 'none'}. ${activeCriteria(now).length} acceptance criteri${activeCriteria(now).length === 1 ? 'on' : 'a'} in the book${rows.length ? ` (${rows.length} added${replaceCriteria ? ', the others removed' : ''})` : ''}${wanted.flat().length ? `; ${wanted.flat().length} proof${wanted.flat().length === 1 ? '' : 's'} linked` : ''}.`;
  }
});

// ---------- link_proof / unlink_proof ----------

// A criterion by its number in the outline ("1"), its exact text or a unique prefix of it (any case)
export function resolveCriterion(state, ref) {
  const all = activeCriteria(state);
  const text = String(ref ?? '').trim();
  if (!text) throw new Error('Name the criterion: its text, a unique start of it, or its number');
  if (!all.length) throw new Error('The book has no acceptance criteria yet: add them with edit_goals');
  if (/^\d+$/.test(text)) {
    const c = all[Number(text) - 1];
    if (c) return c;
  }
  const exact = all.filter(c => sameName(c.text, text));
  if (exact.length === 1) return exact[0];
  const key = text.toLowerCase();
  const prefix = exact.length ? exact : all.filter(c => c.text.toLowerCase().startsWith(key));
  if (prefix.length === 1) return prefix[0];
  const list = (prefix.length ? prefix : all).map(c => `${all.indexOf(c) + 1}. ${c.text}`).join('; ');
  throw new Error(prefix.length ? `More than one criterion starts with "${text}": ${list}. Use more of its words or its number.` : `No criterion "${text}" (criteria: ${list})`);
}

// A scenario of a slice still in the book by its name, narrowed by slice (title, S-number or #ref) when given
export function resolveScenario(state, name, slice, { findSlice, sliceLabel }) {
  const text = String(name ?? '').trim();
  if (!text) throw new Error('Name the scenario');
  const live = liveScenarios(state);
  let pool = live.filter(s => sameName(s.name, text));
  if (slice !== undefined && String(slice).trim()) {
    const sl = findSlice(slice);
    pool = pool.filter(s => s.sliceId === sl.id);
    if (!pool.length) throw new Error(`No scenario "${text}" on ${sliceLabel(sl.id)}` + (live.some(s => s.sliceId === sl.id) ? ` (its scenarios: ${live.filter(s => s.sliceId === sl.id).map(s => s.name).join('; ')})` : ' (it has no scenarios)'));
  }
  if (pool.length === 1) return pool[0];
  if (pool.length > 1) throw new Error(`${pool.length} scenarios are called "${text}": ${pool.map(s => sliceLabel(s.sliceId)).join('; ')}. Say which with slice (its title, S-number or #ref).`);
  if (Object.values(state.scenarios || {}).some(s => !state.slices?.[s.sliceId] && sameName(s.name, text))) throw new Error(`"${text}" belongs to a slice that was removed from the book, so it can't prove anything`);
  const near = live.filter(s => s.name.toLowerCase().includes(text.toLowerCase())).slice(0, 8).map(s => `${s.name} (${sliceLabel(s.sliceId)})`);
  throw new Error(`No scenario "${text}"${near.length ? ` (similar: ${near.join('; ')})` : ''}`);
}

const countLine = state => { const all = activeCriteria(state); return `${all.filter(c => isProven(state, c)).length} of ${all.length} criteri${all.length === 1 ? 'on' : 'a'} proven`; };

export const linkProofTools = ({ S, findSlice, sliceLabel }) => {
  const schema = { type: 'object', properties: { criterion: S, scenario: S, slice: S }, required: ['criterion', 'scenario'] };
  const deps = { findSlice, sliceLabel };
  const run = link => ({ criterion, scenario, slice }) => {
    const st = projectState();
    const c = resolveCriterion(st, criterion);
    const sc = resolveScenario(st, scenario, slice, deps);
    const linked = c.proofs.includes(sc.id);
    if (link && linked) throw new Error(`“${sc.name}” (${sliceLabel(sc.sliceId)}) already proves “${c.text}”`);
    if (!link && !linked) throw new Error(`“${sc.name}” (${sliceLabel(sc.sliceId)}) is not linked to “${c.text}”`);
    const why = (link ? linkProof : unlinkProof)({ criterionId: c.id, scenarioId: sc.id });
    if (why) throw new Error(why);
    return `${link ? 'Linked' : 'Unlinked'} “${sc.name}” (${sliceLabel(sc.sliceId)}) ${link ? 'as proof of' : 'from'} “${c.text}” · ${countLine(projectState())}`;
  };
  const how = 'criterion: its exact text, a unique start of it, or its number in the outline list ("1"); scenario: its name; slice (optional): the slice\'s title, S-number or #ref, needed when several slices have a scenario of that name. ';
  return [
    { name: 'link_proof', edits: true, inputSchema: schema, run: run(true),
      description: 'Tie an acceptance criterion to a scenario that proves it (what the Outline shows as proven). ' + how + 'Refused, nothing changed: criterion or scenario not found, the name is ambiguous (the reply lists the candidates with their slices), the scenario is on a removed slice, it is not a ★ must have, or it is already linked. One undo step. Several at once: edit_goals {criteria: [{text, proofs}]}.' },
    { name: 'unlink_proof', edits: true, inputSchema: schema, run: run(false),
      description: 'Take a scenario off an acceptance criterion it proves. ' + how + 'Refused, nothing changed, when it is not linked or cannot be found (same refusals as link_proof). One undo step.' }
  ];
};
