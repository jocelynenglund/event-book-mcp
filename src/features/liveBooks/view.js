// ===========================================
// LIVE BOOKS - The chip and the wiring (feature: live-books)
// Starts the connection (connection.js) and gives the account sheet its Live Chip row (Live Chip → liveBooks.parts.js, drawn by
// features/sync/view.js beside the save chip's), redrawn when the link changes. A tap on it says what it means.
// ===========================================

import { account, isKept, isBuildShelf, isReviewerAccount } from '../sync/client.js';
import { getCurrentModelId } from '../../core/eventStore.js';
import { showToast } from '../../ui/toast.js';
import { reviewOf } from '../review/client.js';
import { startLiveBooks, liveLink, onLiveLink } from './connection.js';
import { liveChip } from './liveChip.read.js';
import { drawBookStatus } from '../sync/view.js';
import { addLiveBooksStyles } from './styles.js';

// What the live link says about the open book (Live Chip). It is drawn as a row in the account sheet's "This book" part, and a
// reconnecting link puts the amber dot on the account pill beside ☰ (features/sync/view.js asks for it).
export function liveChipForBook() {
  const id = getCurrentModelId();
  const inBook = !document.body.classList.contains('library-mode');
  addLiveBooksStyles();
  return liveChip(inBook ? { signedIn: !!account(), reviewer: isReviewerAccount(), reviewing: !!reviewOf(id), kept: isKept(id), build: isBuildShelf(id), link: liveLink() } : { signedIn: false });
}

export function initLiveBooks() {
  onLiveLink(drawBookStatus);
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-live-action="explain"]');
    if (t) showToast(t.title);
  });
  startLiveBooks();
}
