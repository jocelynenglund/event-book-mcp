// ===========================================
// WORK ITEM LINKS - Work Link Menu Option (SV): the "Link work item…" row of a slice's, a chapter's or the book's menu, saying what is linked now.
// -> { target, targetId, title: 'Link work item…', desc } or null when there is nothing to link to.
// ===========================================

import { linksFor, chipText } from './workItemLinks.rules.js';

const ASK = { book: 'Paste the book’s link', chapter: 'Paste the feature’s link', slice: 'Paste a story, task or bug link' };

export function workLinkMenuOption(state, target, targetId = null) {
  if (target === 'slice' ? !state.slices?.[targetId] : target === 'chapter' ? !state.chapters?.[targetId] : target !== 'book') return null;
  const links = linksFor(state, target, targetId);
  return { target, targetId: target === 'book' ? null : targetId, title: 'Link work item…', desc: links.length ? `Linked: ${chipText(links)}` : ASK[target] };
}
