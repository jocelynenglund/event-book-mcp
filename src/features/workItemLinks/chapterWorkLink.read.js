// ===========================================
// WORK ITEM LINKS - Chapter Work Link (SV): the chip a chapter's header wears: its first link's label, "+N" when it has more.
// -> { key: the chapter, target: 'chapter', targetId, text: "SHOP-12", title } or null when the chapter has no link. Its slices do not repeat it.
// ===========================================

import { linksFor, chipText } from './workItemLinks.rules.js';

export function chapterWorkLink(state, chapterId) {
  const links = linksFor(state, 'chapter', chapterId);
  return links.length ? { key: chapterId, target: 'chapter', targetId: chapterId, text: chipText(links), title: links.map(l => l.label).join(', ') } : null;
}
