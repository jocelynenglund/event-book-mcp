// ===========================================
// SEVEN STEPS - The rule (pure): where a chapter stands in Event Modeling's seven steps (Adam Dymitruk's order, as in the linux.com intro):
// 1 Brainstorm, 2 Plot, 3 Storyboard, 4 Do (commands: what the user can do), 5 See (views and automations: what the user sees),
// 6 Own (Conway's law: who owns it), 7 Specify (Given/When/Then).
// Each step asks only about itself, so a chapter can be done with step 6 and not yet with step 3. `next` is the first step not done.
//   Brainstorm: the chapter holds at least one event (on a slice, or a draft event of the Outline's brief).
//   Plot:       the events are on the timeline: two or more events, or one event that sits on a slice.
//   Storyboard: it has slices and every slice a user drives (not an automation) has a screen. A view slice whose read model is read only by
//               automations (an automation's to-do list: at least one automation reads it, no screen does) needs no screen.
//   Do:         a slice of it holds a command (a state change the user can make).
//   See:        a slice of it holds a view (read model) or an automation (a processor).
//   Own:        the chapter has a context (who owns it), or it holds events and every one is marked external.
//   Specify:    it has slices and every command and view slice has a scenario, or its scenarios are waived ("No scenario needed").
// ===========================================

import { liveScenarios } from '../../core/projections.js';
import { automationOnlyReaders } from '../board/processorReads.js';

export const STEPS = [
  { key: 'brainstorm', name: 'Brainstorm', hint: 'brainstorm the events' },
  { key: 'plot', name: 'Plot', hint: 'plot the events in order' },
  { key: 'storyboard', name: 'Storyboard', hint: 'sketch the screens' },
  { key: 'do', name: 'Do', hint: 'add a command: what the user can do' },
  { key: 'see', name: 'See', hint: 'add a view or an automation: what the user sees' },
  { key: 'own', name: 'Own', hint: 'say who owns it (chapter context)' },
  { key: 'specify', name: 'Specify', hint: 'write Given/When/Then' }
];

const typesIn = (state, slice) => new Set(slice.elements.map(id => state.elements[id]?.type));
const isAutomation = (state, s) => s.type === 'AU' || typesIn(state, s).has('processor');

// chapter: a chapter id or { id }. → { steps: [{ key, name, done }], doneCount, next: { key, name, hint } | null }
export function chapterSteps(chapter, state) {
  const chapterId = chapter?.id ?? chapter;
  const slices = Object.values(state.slices).filter(s => s.chapterId === chapterId);
  const held = [...new Map(slices.flatMap(s => s.elements.map(id => state.elements[id])).filter(el => el?.type === 'event').map(el => [el.id, el])).values()];
  const names = [...held.map(el => el.name)];
  const same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  let drafts = [];
  drafts = state.outlineGoals?.drafts?.[chapterId] || []; // feature: outline-goals (the Outline's draft events; without it, only events on slices count)
  drafts.forEach(d => { if (!names.some(n => same(n, d))) names.push(d); });
  let context = false;
  context = !!state.chapterContexts?.[chapterId]; // feature: chapter-context (without it, only external events make an owner)

  const ids = new Set(slices.map(s => s.id));
  const withScenario = new Set(liveScenarios(state).filter(s => ids.has(s.sliceId)).map(s => s.sliceId));
  const needsScenario = slices.filter(s => (s.type === 'SC' || s.type === 'SV') && !s.waived && !withScenario.has(s.id));
  const needsScreen = slices.filter(s => !isAutomation(state, s) && !typesIn(state, s).has('screen') && !automationOnlyReaders(state, s));

  const done = {
    brainstorm: names.length > 0,
    plot: names.length >= 2 || held.length >= 1,
    storyboard: slices.length > 0 && needsScreen.length === 0,
    do: slices.some(s => typesIn(state, s).has('command')),
    see: slices.some(s => typesIn(state, s).has('readModel') || isAutomation(state, s)),
    own: context || (held.length > 0 && held.every(el => el.external)),
    specify: slices.length > 0 && needsScenario.length === 0
  };
  const steps = STEPS.map(({ key, name }) => ({ key, name, done: done[key] }));
  const first = STEPS.find(s => !done[s.key]);
  const n = needsScenario.length;
  const hint = first?.key === 'specify' ? `write Given/When/Then for ${n} ${n === 1 ? 'slice' : 'slices'}` : first?.hint;
  return { steps, doneCount: steps.filter(s => s.done).length, next: first ? { key: first.key, name: first.name, hint } : null };
}
