// ===========================================
// WORK ITEM LINKS - Book Work Link (SV): what the book links to (its work item): "Book: #5500", "+N" when it has more.
// -> { key: 'book', target: 'book', targetId: null, text: "#5500 +1", title } or null when the book has no link.
// It shows in the book's details and on the slice page; not on the board.
// ===========================================

import { linksFor, chipText } from './workItemLinks.rules.js';

export function bookWorkLink(state) {
  const links = linksFor(state, 'book');
  return links.length ? { key: 'book', target: 'book', targetId: null, text: chipText(links), title: links.map(l => l.label).join(', ') } : null;
}
