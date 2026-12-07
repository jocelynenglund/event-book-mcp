// ===========================================
// FACT GAPS - Commands
// SC: Add Gap — a fact book's slice (or one field of one of its stickies) is marked as having a gap, with a short note (GapAdded with a gapId).
// SC: Fill Gap — the gap is filled, with what was missing or just marked done (GapFilled with its gapId); it is no longer an open question.
// Each returns null when it recorded what it should, else why it was refused (rules: factGaps.rules.js).
// ===========================================

import { appendEvent, EventTypes, canEditCurrent } from '../../core/eventStore.js';
import { projectState } from '../../core/projections.js';
import { decideMarkGap, decideFillGap } from './factGaps.rules.js';

const READ_ONLY = 'Read only: check the book out to mark gaps';
const newId = () => 'gap_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function markFactGap({ sliceId, sticky = null, field = null, note, by = null } = {}) {
  if (!canEditCurrent()) return READ_ONLY;
  const { event, refused } = decideMarkGap(projectState(), { sliceId, sticky, field, note, by, gapId: newId() });
  if (refused) return refused;
  return appendEvent(EventTypes.GapAdded, event) ? null : READ_ONLY;
}

export function fillFactGap({ gap, text = '', by = null } = {}) {
  if (!canEditCurrent()) return READ_ONLY;
  const { event, refused } = decideFillGap(projectState(), { gap, text, by });
  if (refused) return refused;
  return appendEvent(EventTypes.GapFilled, event) ? null : READ_ONLY;
}
