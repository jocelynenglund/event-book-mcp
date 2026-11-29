// ===========================================
// SYNC - Library Sign In: what the pill beside the ☰ menu says about the library: who is signed in (tap for
// their account), or the offer to sign in to the library.
// ===========================================

import { account } from './client.js';

// signedIn: whether an account is signed in on this device; email: whose; initial: the account's first letter;
// label: what the pill says; title: its aria-label and tooltip; action: what a tap does
export function librarySignIn(who = account()) {
  if (!who) return { signedIn: false, email: null, label: '☁ Sign in', initial: null, title: 'Sign in to your library', action: 'signin' };
  const initial = (String(who.email || '').trim()[0] || '?').toUpperCase();
  return { signedIn: true, email: who.email, label: `☁ ${initial}`, initial, title: `Your library: ${who.email}`, action: 'account' };
}
