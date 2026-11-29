// ===========================================
// RETIRE - SV: Retired Shelf — the plans that were retired, newest first, for the folded shelf at the bottom of
// the Bookshelves: { count, rows: [{ id, title, app, edition, text }] }, text "<title> · built into <app> edition N · <date>".
// books: [{ id, events, state? }]. A book that isn't retired is none of it.
// ===========================================

import { projectState } from '../../core/projections.js';
import { retiredOf } from '../editions/rules.js';
import { supersededNote } from '../supersede/supersededNote.read.js'; // feature: supersede

const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const dateOf = at => at && !isNaN(new Date(at)) ? DATE.format(new Date(at)) : '';

export function retiredShelf(books) {
  const rows = books.flatMap(b => {
    const r = retiredOf(b.events);
    const title = (b.state || projectState(b.events)).modelName || 'Untitled model';
    const note = r ? null : supersededNote(b.events, b.id); // feature: supersede
    if (note) return [{ id: b.id, title, app: null, edition: null, superseded: true, note, at: note.supersededAt || '', text: [title, 'superseded', dateOf(note.supersededAt)].filter(Boolean).join(' · ') }]; // feature: supersede
    if (!r) return [];
    const into = r.byOwner ? `retired on your word${r.unconfirmed?.length ? ` · ${r.unconfirmed.length} not confirmed` : ''}` : `built into ${r.app || 'its app'}${r.edition != null ? ` edition ${r.edition}` : ''}`;
    return [{ id: b.id, title, app: r.app, edition: r.edition, ...(r.byOwner ? { byOwner: true } : {}), at: r.retiredAt || '', text: [title, into, dateOf(r.retiredAt)].filter(Boolean).join(' · ') }];
  }).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return { count: rows.length, rows: rows.map(({ at, ...row }) => row) };
}
