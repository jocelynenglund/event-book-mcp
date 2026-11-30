// ===========================================
// PUBLIC LIBRARY - Public Book Status: what the "Put in the public library" sheet says of one book: not yet (the form, with
// its warning), in the library as of a date (Update, Take down), or why it can't be (not kept on the server, signed out,
// the library not reachable). (feature: public-library, see README.md)
// ===========================================

import { dayText } from './publicLibraryShelf.read.js';
import { publicBookAddress } from './publicBookAddress.rules.js';
import { PUBLIC_NOTE } from '../screenPictures/pictureSheet.read.js'; // feature: screen-pictures

export const TITLE_MAX = 80, BLURB_MAX = 200;

// address: the app's address without a query (origin + path), for the book's link.
// name: the book's name. kept: it is kept on the server. signedIn. answer: GET /models/{id}/public (null: not reached).
// -> { link (the book's one address, ?pub=<publicId>: it always opens the newest version; '' when not published), state: 'signed-out' | 'not-kept' | 'unavailable' | 'unpublished' | 'published', name, title, blurb, line, warning, goesPublic, limits }
export function publicBookStatus({ name = '', kept = false, signedIn = false, answer = null, address = '', pictures = 0 } = {}) {
  const base = {
    name, title: name, blurb: '', line: '', link: '', limits: { title: TITLE_MAX, blurb: BLURB_MAX },
    warning: 'Anyone can read this book. Check it has no real names or work details.',
    goesPublic: 'The model, its scenarios and Pad · not comments, not who wrote what.',
    picturesNote: pictures > 0 ? PUBLIC_NOTE : null // feature: screen-pictures
  };
  if (!signedIn) return { ...base, state: 'signed-out', line: 'Sign in to your library first: a public book is published from it.' };
  if (!kept) return { ...base, state: 'not-kept', line: 'Keep this book on the server first: a public book is published from your library.' };
  if (!answer) return { ...base, state: 'unavailable', line: 'The public library could not be reached. Try again in a moment.' };
  if (!answer.published) return { ...base, state: 'unpublished' };
  return { ...base, state: 'published', link: answer.publicId && address ? publicBookAddress(address, answer.publicId) : '', title: answer.title || name, blurb: answer.blurb || '', line: `In the public library · as of ${dayText(answer.publishedAt)}` };
}
