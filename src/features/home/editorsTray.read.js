// ===========================================
// HOME - Editor's Tray (SV): the slips of what waits on the owner, each a count and where to go; a slip at 0 is not drawn.
//   refine:    slices with scenarios, not refined yet            -> the books they are in
//   questions: open questions                                     -> the books they are in
//   donations: books donated to the public library waiting for the librarian (the librarian only) -> the public library on the shelves
//   retire:    plans a newer build left behind: Retire anyway     -> those books
// Refine, Questions and Retire anyway count ACTIVE plans only (changed in the last 30 days, still open); each slip also says in how many plans.
// books: [{ id, events, state? }]; donations: how many wait for the librarian (0 for everyone else); now: the clock.
// -> { shown, slips: [{ key, label, n, plans, goes: 'books' | 'shelf', one }] }  (plans: in how many plans; 0 for a donations slip;
//    one: the id of the plan when the slip counts just one, so a tap goes straight to the action there; else null)
// (feature: home, see README.md)
// ===========================================

import { trayBooks } from './tray.rules.js';

export function editorsTray(books, { donations = 0, now = new Date(), retire = null } = {}) {
  const rows = trayBooks(books, { now, retire });
  const sum = key => rows.reduce((n, r) => n + r[key], 0);
  const inPlans = key => rows.filter(r => r[key]).length;
  const only = key => rows.filter(r => r[key]).length === 1 ? rows.find(r => r[key]).id : null;
  const slips = [
    { key: 'refine', label: 'Refine', n: sum('refine'), plans: inPlans('refine'), goes: 'books', one: only('refine') },
    { key: 'questions', label: 'Questions', n: sum('questions'), plans: inPlans('questions'), goes: 'books', one: only('questions') },
    { key: 'donations', label: 'Donations', n: donations, plans: 0, goes: 'shelf', one: null },
    { key: 'retire', label: 'Retire anyway', n: inPlans('retire'), plans: inPlans('retire'), goes: 'books', one: only('retire') }
  ].filter(s => s.n > 0);
  return { shown: slips.length > 0, slips };
}
