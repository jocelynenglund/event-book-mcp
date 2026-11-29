// ===========================================
// HOME - what waits on the editor, book by book (feature: home, see README.md)
//   refine:    slices that have scenarios but are not refined yet (a plan still open: not retired, rejected, an edition, a build book, a story)
//   questions: open questions (fields with no source yet) in those plans
//   retire:    plans a newer build has left with slices it does not match: the owner may Retire anyway
//   Only ACTIVE plans count: changed in the last 30 days (by the book's newest event) and still open. Older plans stay on the shelf, uncounted.
// books: [{ id, events, state? }], { now } -> [{ id, title, refine, questions, retire }] for the books where any is more than 0
// ===========================================

import { projectState } from '../../core/projections.js';
import { rejectedPlan } from './home.rules.js';
import { isBuildBook } from '../buildVersions/rules.js';
import { isLiterature } from '../literature/rules.js';
import { fieldSources } from '../fieldSources/rules.js';
import { plansToCheck } from '../retire/plansToCheck.read.js';

// What a state says does not change until its events do: keep the answer with it
const asked = new WeakMap();
const factsOf = state => {
  if (!asked.has(state)) {
    const withScenarios = new Set(Object.values(state.scenarios || {}).map(s => s.sliceId));
    const refine = Object.values(state.slices).filter(s => !s.refined && !s.built && withScenarios.has(s.id)).length;
    asked.set(state, { refine, questions: fieldSources(state).gaps.length });
  }
  return asked.get(state);
};

export const ACTIVE_DAYS = 30;
const newestEvent = events => events.reduce((m, e) => Math.max(m, Date.parse(e.timestamp) || 0), 0);
export const activePlan = (events, now) => newestEvent(events) >= now.getTime() - ACTIVE_DAYS * 86400000;

export function trayBooks(books, { now = new Date() } = {}) {
  const retire = new Map(plansToCheck(books).filter(r => r.unmatched.length).map(r => [r.planId, r.unmatched.length]));
  const rows = [];
  for (const b of books) {
    if (!(b.events || []).length || isBuildBook(b.events)) continue;
    const state = b.state || projectState(b.events);
    const open = activePlan(b.events, now) && !state.retired && !rejectedPlan(state) && !state.edition?.published && !isLiterature(state) && state.press?.stage !== 'building';
    const facts = open ? factsOf(state) : { refine: 0, questions: 0 };
    const r = open ? retire.get(b.id) || 0 : 0;
    if (facts.refine || facts.questions || r) rows.push({ id: b.id, title: state.modelName || 'Untitled model', refine: facts.refine, questions: facts.questions, retire: r });
  }
  return rows;
}
