// ===========================================
// WORK ITEM LINKS - Work Link Sheet (SV): the small sheet with one field for the item's link. error: what the last try was refused for.
// -> { key, target, targetId, title, what, error } or null when the slice or chapter is gone.
// ===========================================

import { targetName } from './workItemLinks.rules.js';
import { sliceTitle, sliceRef } from '../../core/projections.js';

const WHAT = { book: 'The work item this book is for', chapter: 'The feature this chapter is', slice: 'A story, task or bug for this slice' };

export function workLinkSheet(state, target, targetId = null, { error = null } = {}) {
  const slice = target === 'slice' ? state.slices?.[targetId] : null;
  const name = target === 'slice' ? (slice ? `${sliceRef(state, targetId) ? `${sliceRef(state, targetId)} · ` : ''}${sliceTitle(slice, state)}` : null) : targetName(state, target, targetId);
  if (name == null) return null;
  return { key: target === 'book' ? 'book' : targetId, target, targetId: target === 'book' ? null : targetId, title: name, what: WHAT[target], error: error || null };
}
