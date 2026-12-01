// ===========================================
// PUBLIC LIBRARY - Public Book Step: the one thing in the way of putting this book in the public library (or donating it), with its
// button: sign in, keep it in your library, check it out here, or (when someone else has it) who it is on loan to. 'ready'
// means nothing is in the way and the sheet shows its form. (feature: public-library, see README.md)
// ===========================================

// signedIn. kept: kept in the library on the server. holder: who has it checked out ({ you, deviceName }) or null (checked in).
// admin: the librarian (the words say "put in", not "donate"). id: the book.
// -> { id, step: 'sign-in' | 'keep' | 'check-out' | 'on-loan' | 'ready', title, line, action: { key, label } | null }
export function publicBookStep({ id = '', signedIn = false, kept = false, holder = null, admin = false } = {}) {
  const title = admin ? 'Put in the public library' : 'Donate to the public library';
  if (!signedIn) return { id, step: 'sign-in', title, line: 'Sign in to put books in the public library', action: { key: 'sign-in', label: 'Sign in' } };
  if (!kept) return { id, step: 'keep', title, line: 'Keep it in your library first', action: { key: 'keep', label: 'Keep it in my library' } };
  if (!holder) return { id, step: 'check-out', title, line: 'Check it out to continue', action: { key: 'check-out', label: 'Check out' } };
  if (!holder.you) return { id, step: 'on-loan', title, line: `On loan to ${String(holder.deviceName || '').trim() || 'another device'}`, action: null };
  return { id, step: 'ready', title, line: '', action: null };
}
