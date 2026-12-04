// ===========================================
// WORK ITEM LINKS - Commands
// WL: Link Work Item — the book, a chapter or a slice points at a work item by its link (WorkItemLinked).
// WL: Unlink Work Item — the link is taken off (WorkItemUnlinked).
// Each returns null when it recorded what it should, else why it was refused (the rules are pure: workItemLinks.rules.js).
// ===========================================

import { appendEvent, EventTypes, canEditCurrent } from '../../core/eventStore.js';
import { projectState } from '../../core/projections.js';
import { decideLink, decideUnlink } from './workItemLinks.rules.js';

const READ_ONLY = 'Read only: check the book out to change links';

export function linkWorkItem(target, targetId, url) {
  if (!canEditCurrent()) return READ_ONLY;
  const { event, refused } = decideLink(projectState(), { target, targetId, url });
  if (refused) return refused;
  return appendEvent(EventTypes.WorkItemLinked, event) ? null : READ_ONLY;
}

export function unlinkWorkItem(target, targetId, url) {
  if (!canEditCurrent()) return READ_ONLY;
  const { event, refused } = decideUnlink(projectState(), { target, targetId, url });
  if (refused) return refused;
  return appendEvent(EventTypes.WorkItemUnlinked, event) ? null : READ_ONLY;
}
