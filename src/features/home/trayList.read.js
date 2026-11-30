// ===========================================
// HOME - Tray List (SV): what a slip of the editor's tray opens: the books it counts, most first, each with how many.
// books: [{ id, events, state? }] (active plans only, as the slip counts them); slip: refine | questions | retire.
// -> { slip, title, empty, rows: [{ id, title, n, text, slip }] } (newest change first; a row's tap goes to the action in that plan)
// (feature: home, see README.md)
// ===========================================

import { trayBooks } from './tray.rules.js';

const TITLES = { refine: 'To refine', questions: 'Open questions', retire: 'Retire anyway' };
const WORDS = {
  refine: n => `${n} to refine`,
  questions: n => `${n} ${n === 1 ? 'question' : 'questions'}`,
  retire: n => `${n} not matched`
};

export function trayList(books, slip, { now = new Date(), retire = null } = {}) {
  const key = { refine: 'refine', questions: 'questions', retire: 'retire' }[slip] || 'refine';
  const rows = trayBooks(books, { now, retire }).filter(r => r[key]).sort((a, b) => b.changed - a.changed || a.title.localeCompare(b.title))
    .map(r => ({ id: r.id, title: r.title, n: r[key], text: WORDS[key](r[key]), slip: key }));
  return { slip: key, title: TITLES[key], empty: rows.length ? null : 'Nothing waits here.', rows };
}
