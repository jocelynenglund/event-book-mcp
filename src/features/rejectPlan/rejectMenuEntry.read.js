// ===========================================
// REJECT PLAN - SV: Reject Menu Entry — what a plan's details offer: reject it (with an optional reason), or, once
// rejected, say why and offer to reopen it. Nothing while a builder has it, or once it is retired.
// -> null | { reject: true } | { reopen: true, reason }
// ===========================================

import { projectState } from '../../core/projections.js';

export function rejectMenuEntry(state = projectState()) {
  if (state.rejected) return { reopen: true, reason: state.rejected.reason || '' };
  if (state.retired || state.press?.stage === 'building') return null;
  return { reject: true };
}
