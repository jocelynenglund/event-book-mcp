// ===========================================
// HOME - Tray List (SV): what a slip of the editor's tray opens: the books it counts, most first, each with how many.
// books: [{ id, events, state? }] (active plans only, as the slip counts them); slip: refine | questions | retire.
// -> { slip, title, empty, rows: [{ id, title, n, text }] }
// (feature: home, see README.md)
// ===========================================

import { trayBooks } from './tray.rules.js';

const TITLES = { refine: 'To refine', questions: 'Open questions', retire: 'Retire anyway' };
const WORDS = {
  refine: n => `${n} ${n === 1 ? 'slice' : 'slices'} to refine`,
  questions: n => `${n} open ${n === 1 ? 'question' : 'questions'}`,
  retire: n => `${n} ${n === 1 ? 'slice' : 'slices'} the newest build doesn't match`
};

export function trayList(books, slip, { now = new Date() } = {}) {
  const key = { refine: 'refine', questions: 'questions', retire: 'retire' }[slip] || 'refine';
  const rows = trayBooks(books, { now }).filter(r => r[key]).sort((a, b) => b[key] - a[key] || a.title.localeCompare(b.title))
    .map(r => ({ id: r.id, title: r.title, n: r[key], text: WORDS[key](r[key]) }));
  return { slip: key, title: TITLES[key], empty: rows.length ? null : 'Nothing waits here.', rows };
}
