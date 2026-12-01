// ===========================================
// PUBLIC LIBRARY - Public Book Button: whether a book's details sheet offers "Put in the public library…" (the librarian) or
// "Donate to the public library…" (everyone else). It is always offered for a book of your own, so the way in is never hidden:
// what is missing (signing in, keeping, checking out) is said on the sheet it opens. (feature: public-library, see README.md)
// ===========================================

// build: it is a build book (made by the press from tests, never donated: no button). reviewer: a reviewer's copy of someone's
// book. admin: the librarian. id: the book.
// -> { id, shown, label }
export function publicBookButton({ id = '', build = false, reviewer = false, admin = false } = {}) {
  if (build || reviewer) return { id, shown: false, label: '' };
  return { id, shown: true, label: admin ? 'Put in the public library…' : 'Donate to the public library…' };
}
