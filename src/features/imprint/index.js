// ===========================================
// IMPRINT - what the rest of the app uses: stamp a new book, the seal on a title area, the "Stamp with my press" control
// (feature: imprint, see README.md)
// ===========================================

import { readModelEvents, getEventStream } from '../../core/eventStore.js';
import { showToast } from '../../ui/toast.js';
import { houseNow } from './houseNow.js';
import { stampNewBook, stampBookById } from './imprint.command.js';
import { imprintSeal } from './imprintSeal.read.js';
import { stampWithMyPress } from './stampWithMyPress.read.js';
import { imprintSealPart, stampWithMyPressPart } from './imprint.parts.js';
import { ensureImprintStyles } from './styles.js';

export { stampNewBook };

if (typeof document !== 'undefined') ensureImprintStyles();

// The seal for a title area, from the book's events ('' when it carries no imprint)
export const imprintSealHtml = (history, key) => imprintSealPart(imprintSeal(history), key);

// The same for the book that is open (the outline's title area and the desktop outline's rail)
export const imprintSealOfOpenBook = key => imprintSealHtml(getEventStream(), key);

// "Stamp with my press" for a book on the shelves, as a ⋮ menu row (as: 'option') or a details button (as: 'button'); '' when not offered
export const stampOptionHtml = (id, as) => stampWithMyPressPart(stampWithMyPress(readModelEvents(id), houseNow()), { id, as });

// The tap: stamps the book and says so (or why not)
export function stampFromShelf(id) {
  const why = stampBookById(id);
  showToast(why || 'Stamped with your press');
  return !why;
}
