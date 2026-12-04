// ===========================================
// HOME - what waits on the editor, book by book (feature: home, see README.md)
//   refine:    slices that have scenarios but are not refined yet (a plan still open: not retired, rejected, an edition, a build book, a story)
//   questions: open questions (fields with no source yet) in those plans
//   retire:    plans a newer build has left with slices it does not match: the owner may Retire anyway
//   Only ACTIVE plans count: changed in the last 30 days (by the book's newest event) and still open. Older plans stay on the shelf, uncounted.
// books: [{ id, events, state?, summary? }] (read through the book's summary), { now, retire } -> [{ id, title, refine, questions, retire, changed }] (changed: the newest event, ms) for the books where any is more than 0
// ===========================================

import { summaryOf } from './bookSummary.js';
import { externalSlice } from '../chapterContext/chapterContext.rules.js'; // feature: chapter-context
import { plansToCheck } from '../retire/plansToCheck.read.js';
import { fieldSourcesAll } from '../fieldSources/rules.js';
import { liveScenarios } from '../../core/projections.js';

export const ACTIVE_DAYS = 30;
export const activePlan = (newest, now) => (newest || 0) >= now.getTime() - ACTIVE_DAYS * 86400000;

// retire: how many slices each plan's newer build does not match, { planId: n } (the home page keeps it: features/home/retireCheck.js);
// without it the check is made here, over the books (a book list in a test)
export function trayBooks(books, { now = new Date(), retire = null } = {}) {
  const left = retire || new Map(plansToCheck(books).filter(r => r.unmatched.length).map(r => [r.planId, r.unmatched.length]));
  const rows = [];
  for (const b of books) {
    const s = summaryOf(b);
    if (!s.has || s.build) continue;
    const open = s.open && activePlan(s.newest, now);
    const r = open ? left.get(b.id) || 0 : 0;
    const refine = open ? s.refine : 0, questions = open ? s.questions : 0;
    if (refine || questions || r) rows.push({ id: b.id, title: s.name, refine, questions, retire: r, changed: s.newest || 0 });
  }
  return rows;
}

// Where a slip's action lands in one plan: the first slice waiting for a tick (scenarios, not refined, not built), or the first slice with an open question
export function firstWaiting(state, slip) {
  if (slip === 'questions') return fieldSourcesAll(state).gaps[0]?.sliceId || null;
  const withScenarios = new Set(liveScenarios(state).map(s => s.sliceId));
  Object.values(state.slices).filter(s => externalSlice(state, s)).forEach(s => withScenarios.delete(s.id)); // feature: chapter-context
  return state.sliceOrder.find(id => { const s = state.slices[id]; return s && !s.refined && !s.built && withScenarios.has(id); }) || null;
}
