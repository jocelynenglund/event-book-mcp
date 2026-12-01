// ===========================================
// SYNC - Library Sign In: what the pill beside the ☰ menu says about the library: who is signed in (tap for
// their account, and inside a book the book's status), or the offer to sign in to the library.
// ===========================================

import { account } from './client.js';

// signedIn: whether an account is signed in on this device; email: whose; initial: the account's first letter;
// label: what the pill says; title: its aria-label and tooltip; action: what a tap does.
// book: inside an open book ({ viewing: true } for a copy you are only looking at), the views of its three chips: save (Save Chip), live (Live Chip) and checkout (Checkout Chip, null when
// the book isn't kept in the library); null on the bookshelves. ring: how saving goes (ok | pending | error | none) with ringTitle in
// words; holds: whether the book is checked out to you here.
export function librarySignIn(who = account(), book = null) {
  if (!who) return { signedIn: false, email: null, label: '☁ Sign in', initial: null, title: 'Sign in to your library', action: 'signin', ring: 'none', ringTitle: '', holds: false };
  const initial = (String(who.email || '').trim()[0] || '?').toUpperCase();
  const { ring, ringTitle } = saving(book);
  const holds = !book?.viewing && book?.checkout?.state === 'here';
  const said = [ringTitle, holds ? 'Checked out to you here' : ''].filter(Boolean).join('. ');
  return { signedIn: true, email: who.email, label: `☁ ${initial}`, initial, title: `Your library: ${who.email}${said ? `. ${said}` : ''}`, action: 'account', ring, ringTitle, holds };
}

// A save that failed is red; one on its way (or a link that is reconnecting) is amber; a kept book that is saved is green. A book only on
// this device, on the bookshelves, or one you are only viewing (a public or shared copy) has no ring.
function saving(book) {
  if (book?.viewing) return { ring: 'none', ringTitle: '' };
  const save = book?.save?.state, live = book?.live?.state;
  if (save === 'error') return { ring: 'error', ringTitle: book.save.title };
  if (save === 'saving') return { ring: 'pending', ringTitle: book.save.title };
  if (save === 'saved' && live === 'reconnecting') return { ring: 'pending', ringTitle: book.live.title };
  if (save === 'saved') return { ring: 'ok', ringTitle: 'Saved in your library' };
  return { ring: 'none', ringTitle: '' };
}
