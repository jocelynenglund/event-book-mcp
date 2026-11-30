// ===========================================
// HOME - Print Runs (SV): the busiest projects this week (a project is the app before " · " in a book's name),
// each with a tally for each day and stamps: REFINED n, BUILT n, PUBLISHED n (slices refined, slices a build added,
// editions published). Counted from the events' own dates. Nothing at all in a quiet week.
// books: [{ id, events, state? }] -> { shown, rows: [{ key, project, bars: [7], refined, built, published }] }
// (feature: home, see README.md)
// ===========================================

import { weekOf, dayIndex } from './home.rules.js';
import { activityOf } from './bookSummary.js';

export function printRuns(books, { now = new Date(), limit = 5 } = {}) {
  const week = weekOf(now);
  const by = new Map();
  for (const a of activityOf(books)) {
    if (!['refined', 'built', 'published'].includes(a.kind)) continue;
    const i = dayIndex(week, a.at);
    if (i < 0) continue;
    const r = by.get(a.key) || { key: a.key, project: a.project, bars: Array(7).fill(0), refined: 0, built: 0, published: 0 };
    // Wear the name as written in a plan (capitals), not the build book's lower case
    if (a.project !== a.project.toLowerCase()) r.project = a.project;
    r[a.kind] += a.n; r.bars[i] += a.n;
    by.set(a.key, r);
  }
  const rows = [...by.values()].sort((x, y) => (y.refined + y.built + y.published) - (x.refined + x.built + x.published) || x.project.localeCompare(y.project)).slice(0, limit);
  return { shown: rows.length > 0, rows };
}
