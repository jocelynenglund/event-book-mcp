// ===========================================
// HOME - On The Press (SV): what is being worked on now: books an agent has (and how far a builder's plan has got),
// and the plans sent to the press that wait for a builder. Nothing when none.
// books: [{ id, events, state?, summary? }] (read through the book's summary). loans: { id: { status, device } } as the Library Screen has them.
// -> { shown, working: [{ id, title, holder, stalled, since: "14:05" | "16 Nov" | null, progress: { green, total, text } | null }], waiting: { count, titles } | null }
// since: when the build began (the checkout for build); a hold with no checkout date has none. A hold with no new event in the plan
// for more than 3 days is stalled: it is listed after the live ones and drawn muted, as "stalled since ‹date›". Live ones come first.
// (feature: home, see README.md)
// ===========================================

import { summaryOf } from './bookSummary.js';

const DAY = 86400000, STALLED_AFTER = 3 * DAY;
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const when = (ms, now) => {
  const d = new Date(ms);
  return sameDay(d, now) ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : `${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })}`;
};

export function onThePress(books, { loans = {}, now = new Date() } = {}) {
  const working = [], waiting = [];
  for (const b of books) {
    const sum = summaryOf(b);
    if (!sum.has || sum.retired || sum.rejected) continue;
    const title = sum.name;
    const loan = loans[b.id];
    const progress = sum.progress;
    if (loan?.status === 'on-loan-agent' || sum.stage === 'building') {
      const last = sum.newest;
      const began = Date.parse(sum.stage === 'building' ? sum.since : null);
      const sinceMs = Number.isFinite(began) ? began : null;
      const stalled = last != null && now.getTime() - last > STALLED_AFTER;
      const from = sinceMs ?? (stalled ? last : null);
      working.push({ id: b.id, title, stalled, since: from != null ? when(from, now) : null, holder: sum.stage === 'building' ? (sum.builder || loan?.device || 'A builder') : (loan?.device || 'An agent'),
        progress: progress ? { green: progress.green, total: progress.total, text: progress.text } : null });
    } else if (sum.stage === 'press') waiting.push(title);
  }
  working.sort((a, b) => a.stalled - b.stalled); // stable: live ones first
  waiting.sort((a, b) => a.localeCompare(b));
  return { shown: working.length > 0 || waiting.length > 0, working, waiting: waiting.length ? { count: waiting.length, titles: waiting } : null };
}
