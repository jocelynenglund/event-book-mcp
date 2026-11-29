// ===========================================
// IMPRINT - the command (feature: imprint, see README.md)
// SC: Stamp Imprint · the house is read through the house feature's own export (houseNow.js); the stamp goes onto the open book.
// ===========================================

import { appendEvent, getEventStream, getCurrentModelId, openModel, listModels } from '../../core/eventStore.js';
import { houseNow } from './houseNow.js';
import { decideStampImprint } from './imprint.rules.js';

// Stamps the open book with this device's press. Null when stamped, or why not.
export function stampImprint(at = new Date().toISOString()) {
  const decision = decideStampImprint(getEventStream(), { house: houseNow(), at });
  if (decision.refused) return decision.refused;
  return appendEvent(decision.event.type, decision.event.data) ? null : 'This book cannot be changed here';
}

// A book just made or taken: stamped when there is a house, quietly nothing when there is not (or it is already stamped)
export function stampNewBook() {
  try { stampImprint(); } catch (e) { /* a stamp is never worth losing the book */ }
}

// Every book on the shelves that was not there before (ids: the shelves' ids then): stamped
export function stampBooksAddedSince(ids) {
  const open = getCurrentModelId();
  listModels().filter(m => !ids.has(m.id)).forEach(m => stampBookById(m.id));
  if (listModels().some(m => m.id === open)) openModel(open);
}

// Stamps a book on the shelves: it opens, takes the stamp, and the book you had open is open again
export function stampBookById(id) {
  const open = getCurrentModelId();
  if (open !== id) openModel(id);
  const why = stampImprint();
  if (open !== id && listModels().some(m => m.id === open)) openModel(open);
  return why;
}
