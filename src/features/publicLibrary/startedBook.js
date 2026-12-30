// ===========================================
// PUBLIC LIBRARY - The book a welcome start card makes (feature: public-library, see README.md)
// It asks nothing and records nothing, so one left untouched is not a book: it is used again by the next start, and it is
// deleted when the bookshelves show. Which book it was is this device's to remember.
// ===========================================

import { hasEvents, readModelEvents, listModels } from '../../core/eventStore.js';

const KEY = 'eventbook:welcome-start';
// What a book can hold and still have nothing in it: its kind (older versions recorded it at the start)
const NOT_CONTENT = new Set(['BookKindChosen']);
NOT_CONTENT.add('ImprintStamped'); // feature: imprint: the press's mark alone is not content

export const isBlankBook = id => !hasEvents(id) || readModelEvents(id).every(e => NOT_CONTENT.has(e.type) && e.data?.kind !== 'literature');

export function rememberStart(id) {
  try { localStorage.setItem(KEY, id); } catch (e) { /* private mode: it stays on the shelves */ }
}

// remove: the store's delete. The only book there is stays (a device always has one, and a first visit does not list it).
export function dropUnusedStart(remove) {
  let id = null;
  try { id = localStorage.getItem(KEY); } catch (e) { return; }
  if (!id) return;
  const books = listModels();
  if (books.some(m => m.id === id) && isBlankBook(id)) {
    if (books.length < 2) return;
    remove(id);
  }
  try { localStorage.removeItem(KEY); } catch (e) { /* asked again next time */ }
}
