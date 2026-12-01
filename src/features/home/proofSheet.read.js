// ===========================================
// HOME - Proof Sheet (SV): this week's work in the books on this device, set against last week:
// slices sketched, refined, built, scenarios added, open questions answered. Counted from the events' own dates
// (Monday to Sunday, local time); "built" is the slices a build book's edition added (the velocity line's source).
// "Open questions answered" counts the fields given a source (mapped, set by the system, marked as a query):
// each answers "where does this come from?". A book that came in as a snapshot has no dated history: it adds nothing.
// A library with no book of its own is blank: the zeros are greyed and there is nothing to set them against.
// books: [{ id, events, state? }] -> { blank, week, note, cards: [{ key, label, n, soFar, delta: { dir, text } | null, lastTotal, bars: [7] }] }
// Each stat is this week so far against last week up to the same weekday and time (local); lastTotal is all of last week.
// (feature: home, see README.md)
// ===========================================

import { weekOf, dayIndex } from './home.rules.js';
import { activityOf, summariesOf } from './bookSummary.js';

const CARDS = [
  { key: 'sketched', label: 'Slices sketched', kinds: ['sketched'] },
  { key: 'refined', label: 'Refined', kinds: ['refined'] },
  { key: 'built', label: 'Built', kinds: ['built'] },
  { key: 'scenarios', label: 'Scenarios added', kinds: ['scenario'] },
  { key: 'answered', label: 'Open questions answered', kinds: ['answered'] }
];

// The change against the same stretch of last week, always signed: "▲ +3" / "▼ −8" while last week's count is under 10 (a percentage swings wildly
// against a small number), "▲ +25%" / "▼ −100%" from 10 up, "▲ new" from nothing, "＝" the same, nothing when both are empty
export function deltaOf(now, was) {
  if (!now && !was) return null;
  if (now === was) return { dir: 'flat', text: '＝' };
  if (!was) return { dir: 'up', text: '▲ new' };
  const up = now > was, arrow = up ? '▲' : '▼', sign = up ? '+' : '−';
  if (was < 10) return { dir: up ? 'up' : 'down', text: `${arrow} ${sign}${Math.abs(now - was)}` };
  return { dir: up ? 'up' : 'down', text: `${arrow} ${sign}${Math.round(Math.abs(now - was) / was * 100)}%` };
}

// weeksAgo: 0 is the week that holds `now` ("so far": it is compared with last week up to the same weekday and time);
// an earlier week is over: whole weeks against whole weeks, and nothing "so far".
export function proofSheet(books, { now = new Date(), weeksAgo = 0 } = {}) {
  const at = new Date(now);
  if (weeksAgo) at.setDate(at.getDate() - 7 * weeksAgo);
  const week = weekOf(at);
  const soFar = !weeksAgo;
  const elapsed = soFar ? now.getTime() - week.start : week.end - week.start;   // the stretch of last week to set it against
  const sameTime = week.prevStart + elapsed;
  const blank = !summariesOf(books).some(s => s.has);
  const acts = blank ? [] : activityOf(books);
  const cards = CARDS.map(c => {
    const mine = acts.filter(a => c.kinds.includes(a.kind));
    const bars = Array(7).fill(0);
    let n = 0, was = 0, lastTotal = 0;
    for (const a of mine) {
      const i = dayIndex(week, a.at);
      if (i >= 0) { bars[i] += a.n; n += a.n; }
      else if (a.at >= week.prevStart && a.at < week.start) { lastTotal += a.n; if (a.at < sameTime) was += a.n; }
    }
    return { key: c.key, label: c.label, n, soFar, delta: blank ? null : deltaOf(n, was), lastTotal, bars };
  });
  return { blank, week: week.label, note: blank ? 'Nothing printed yet. Your first week starts when you sketch a slice.' : null, cards };
}
