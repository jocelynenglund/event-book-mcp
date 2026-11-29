// ===========================================
// SUPERSEDE - SV: Superseded Note — what replaced a build book: { bookId, successors: [names], supersededAt, text },
// text "Superseded by a, b"; null for a book that is not superseded. Feeds the line under the book on the Retired shelf.
// ===========================================

import { supersededOf } from './supersede.rules.js';

export function supersededNote(events, id = null) {
  const s = supersededOf(events);
  if (!s) return null;
  return { bookId: id ?? s.bookId, successors: s.successors, supersededAt: s.at, text: `Superseded by ${s.successors.join(', ')}` };
}
