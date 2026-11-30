// ===========================================
// HOME - Printing Log (SV): the last moves in the books on this device, newest first, each with its time:
// an edition published, a build posted, a plan sent to the press or back from it, rejected, retired.
// (A donation accepted is the server's, with no date on this device: it is not here.)
// books: [{ id, events, state? }] -> { shown, rows: [{ at, time, icon, text, project, bookId, title }] }
// (feature: home, see README.md)
// ===========================================

import { logTime } from './home.rules.js';
import { activityOf } from './bookSummary.js';

const WORDS = {
  published: ['📗', a => `Published ${a.title} ed. ${a.data.edition ?? ''}`.trim()],
  buildPosted: ['🖨', a => `Build posted · ${a.project}${a.data.edition != null ? ` ed. ${a.data.edition}` : ''}`],
  sentToPress: ['📦', a => `Sent to the press · ${a.title}`],
  backFromPress: ['📬', a => `Back from the press · ${a.title}`],
  rejected: ['✕', a => `Plan rejected · ${a.title}`],
  retired: ['📦', a => `Plan retired · ${a.title}`]
};

export function printingLog(books, { now = new Date(), limit = 6 } = {}) {
  const rows = activityOf(books).filter(a => WORDS[a.kind]).sort((x, y) => y.at - x.at).slice(0, limit)
    .map(a => ({ at: a.at, time: logTime(a.at, now), icon: WORDS[a.kind][0], text: WORDS[a.kind][1](a), project: a.project, bookId: a.bookId, title: a.title }));
  return { shown: rows.length > 0, rows };
}
