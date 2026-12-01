// ===========================================
// IMPRINT - what the rest of the app uses: stamp a new book, the colophon on a title area, the "Stamp with my press" control
// (feature: imprint, see README.md)
// ===========================================

import { readModelEvents, getEventStream } from '../../core/eventStore.js';
import { showToast } from '../../ui/toast.js';
import { showSheet } from '../../ui/sheets.js';
import { houseNow, openRegisterNow } from './houseNow.js';
import { stampNewBook, stampBookById } from './imprint.command.js';
import { imprintColophon } from './imprintColophon.read.js';
import { stampWithMyPress } from './stampWithMyPress.read.js';
import { imprintCard } from './imprintCard.read.js';
import { imprintColophonPart, imprintCardPart, stampWithMyPressPart } from './imprint.parts.js';
import { ensureImprintStyles } from './styles.js';

export { stampNewBook };

if (typeof document !== 'undefined') ensureImprintStyles();

// The tap: your own stamp opens the house register (the house feature is optional: with it gone the tap does nothing); another house's opens a
// small read-only card, which the colophon carries with it (a <template>, drawn from the Imprint Card view when the colophon is drawn).
const openCard = from => {
  const content = document.getElementById('boardSheetContent');
  const card = from.querySelector?.('template.im-card-template');
  if (!content || !card) return;
  content.innerHTML = card.innerHTML;
  showSheet('boardSheet');
};
const tapped = (e, action) => e.target.closest?.(`[data-imprint-action="${action}"]`);
if (typeof document !== 'undefined') {
  document.addEventListener('click', e => {
    if (tapped(e, 'register')) { e.stopPropagation(); openRegisterNow(); }
    else if (tapped(e, 'card')) { e.stopPropagation(); openCard(tapped(e, 'card')); }
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (tapped(e, 'register')) { e.preventDefault(); openRegisterNow(); }
    else if (tapped(e, 'card')) { e.preventDefault(); openCard(tapped(e, 'card')); }
  }, true);
}

// The colophon for a title area, from the book's events ('' when it carries no imprint)
export const imprintColophonHtml = (history, key) => imprintColophonPart(imprintColophon(history, houseNow()), key, imprintCardPart(imprintCard(history)));

// The same for the book that is open (the outline's title area and the desktop outline's rail)
export const imprintColophonOfOpenBook = key => imprintColophonHtml(getEventStream(), key);

// "Stamp with my press" for a book on the shelves, as a ⋮ menu row (as: 'option') or a details button (as: 'button'); '' when not offered
export const stampOptionHtml = (id, as) => stampWithMyPressPart(stampWithMyPress(readModelEvents(id), houseNow()), { id, as });

// The tap: stamps the book and says so (or why not)
export function stampFromShelf(id) {
  const why = stampBookById(id);
  showToast(why || 'Stamped with your press');
  return !why;
}
