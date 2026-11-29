// ===========================================
// PUBLIC LIBRARY - Public Library Shelves: the public library as the Bookshelves show it, in two shelves: "From the
// librarian" (what the librarian put there) and "Donated" (books accepted from donors, each with its credit and stamp). A shelf with
// no books is left out. (feature: public-library, see README.md)
// ===========================================

import { publicLibraryShelf } from './publicLibraryShelf.read.js';
import { donorStamp } from './donorStamp.rules.js';

export const SHELF_NAMES = ['From the librarian', 'Donated'];

// entries: what GET /public-library answered (null: it could not be reached); each says its shelf (none: the librarian's)
// -> { shown, title, count, shelves: [{ key, title, count, size, books: [publicLibraryShelf's books, + credit, stamp] }] }
// stamp: the credit's words and seal the donor chose (null when the entry has no credit)
export function publicLibraryShelves(entries) {
  const list = (Array.isArray(entries) ? entries : []).filter(e => e && e.publicId && e.shareId && e.title);
  const shelves = SHELF_NAMES.map(title => {
    const mine = list.filter(e => (e.shelf || SHELF_NAMES[0]) === title);
    const shelf = publicLibraryShelf(mine);
    return {
      key: title === SHELF_NAMES[0] ? 'librarian' : 'donated', title, count: shelf.count, size: shelf.size,
      books: shelf.books.map((b, i) => ({ ...b, credit: mine[i].credit || '', stamp: donorStamp({ text: mine[i].credit, seal: mine[i].seal }) }))
    };
  }).filter(s => s.count > 0);
  return { shown: shelves.length > 0, title: 'Public library', count: list.length, shelves };
}
