// ===========================================
// WORK ITEM LINKS - Slice Work Links (SV): the chip a slice wears: its first link's label, "+N" when it has more.
// -> { kind: 'sliceWorkLinks', view: { key: the slice, target: 'slice', targetId, text: "SHOP-142 +1", title } } as the header's or row's extra, or null
// when the slice has no link. Only the slice's own links: the chapter's and the book's are not repeated on it.
// ===========================================

import { linksFor, chipText } from './workItemLinks.rules.js';

export function sliceWorkLinks(state, slice) {
  const links = linksFor(state, 'slice', slice.id);
  return links.length ? { kind: 'sliceWorkLinks', view: { key: slice.id, target: 'slice', targetId: slice.id, text: chipText(links), title: links.map(l => l.label).join(', ') } } : null;
}
