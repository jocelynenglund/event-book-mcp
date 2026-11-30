// ===========================================
// HOME - Proof Sheet (SV): this week's work in the books on this device, set against last week:
// slices sketched, refined, built, scenarios added, open questions answered. Counted from the events' own dates
// (Monday to Sunday, local time); "built" is the slices a build book's edition added (the velocity line's source).
// "Open questions answered" counts the fields given a source (mapped, set by the system, marked as a query):
// each answers "where does this come from?". A book that came in as a snapshot has no dated history: it adds nothing.
// A library with no book of its own is blank: the zeros are greyed and there is nothing to set them against.
// books: [{ id, events, state? }] -> { blank, week, note, cards: [{ key, label, n, delta: { dir, text } | null, bars: [7] }] }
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

// "▲ 18%" up from last week, "▼ 4%" (when last week was 10 or more), "▲ +2" / "▼ −3" (when it was under 10), "▲ new" from nothing, "＝" the same, nothing when both weeks are empty
export function deltaOf(now, was) {
  if (!now && !was) return null;
  if (now === was) return { dir: 'flat', text: '＝' };
  if (!was) return { dir: 'up', text: '▲ new' };
  const up = now > was, arrow = up ? '▲' : '▼';
  // Against a small week a percentage swings wildly ("4060%"): show the plain change
  if (was < 10) return { dir: up ? 'up' : 'down', text: `${arrow} ${up ? '+' : '−'}${Math.abs(now - was)}` };
  return { dir: up ? 'up' : 'down', text: `${arrow} ${Math.round(Math.abs(now - was) / was * 100)}%` };
}

export function proofSheet(books, { now = new Date() } = {}) {
  const week = weekOf(now);
  const blank = !summariesOf(books).some(s => s.has);
  const acts = blank ? [] : activityOf(books);
  const cards = CARDS.map(c => {
    const mine = acts.filter(a => c.kinds.includes(a.kind));
    const bars = Array(7).fill(0);
    let n = 0, was = 0;
    for (const a of mine) {
      const i = dayIndex(week, a.at);
      if (i >= 0) { bars[i] += a.n; n += a.n; }
      else if (a.at >= week.prevStart && a.at < week.start) was += a.n;
    }
    return { key: c.key, label: c.label, n, delta: blank ? null : deltaOf(n, was), bars };
  });
  return { blank, week: week.label, note: blank ? 'Nothing printed yet. Your first week starts when you sketch a slice.' : null, cards };
}
