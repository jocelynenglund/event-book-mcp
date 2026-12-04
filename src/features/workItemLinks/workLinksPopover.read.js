// ===========================================
// WORK ITEM LINKS - Work Links Popover (SV): the list a chip opens: each link with its label and host, and Remove and "Link another…"
// where the book can be changed. target: 'book' | 'chapter' | 'slice'. editable: this device can change the book.
// -> { key, target, targetId, title, links: [{ url, label, host, kind, safe }], editable } or null when nothing is linked (or the slice or chapter is gone).
// ===========================================

import { linksFor, targetName, hostOf } from './workItemLinks.rules.js';
import { sliceTitle, sliceRef } from '../../core/projections.js';

const heading = (state, target, targetId) => {
  if (target === 'book') return 'Book';
  if (target === 'chapter') return targetName(state, 'chapter', targetId) || null;
  const slice = state.slices?.[targetId];
  return slice ? `${sliceRef(state, targetId) ? `${sliceRef(state, targetId)} · ` : ''}${sliceTitle(slice, state)}` : null;
};

export function workLinksPopover(state, target, targetId = null, { editable = false } = {}) {
  const title = heading(state, target, targetId);
  const links = linksFor(state, target, targetId);
  if (title == null || !links.length) return null;
  return {
    key: target === 'book' ? 'book' : targetId, target, targetId: target === 'book' ? null : targetId, title, editable: !!editable,
    links: links.map(l => ({ url: l.url, label: l.label, host: hostOf(l.url), kind: l.kind, safe: /^https?:\/\//i.test(l.url) }))
  };
}
