// ===========================================
// REJECT PLAN - Rules (pure: the plan's history in, the refusal or the event out)
// SC: Reject Plan — turn a plan down: it stays on the shelf with its reason. A plan waiting at the press leaves it
//     (wasAtPress). Refused while a builder has it, or when it is rejected already.
// SC: Reopen Plan — a rejected plan is a plan again (it can go to press once more); so is one an agent retired on her word.
// A rejected plan is read only (the book's history holds it: rejectedOf).
// ===========================================

import { projectState } from '../../core/projections.js';
export { rejectedOf } from './rejectedOf.js';

export function rejectRefusal(state) {
  if (state.rejected) return 'Already rejected';
  if (state.press?.stage === 'building') return `Being built by ${state.press.builder}: it has to come back first`;
  return null;
}

export const reopenRefusal = state => state.rejected || state.retired?.byOwnersWord ? null : 'Not rejected';

export function rejectPlan(history, { reason = '', by = null } = {}) {
  const state = projectState(history);
  const refused = rejectRefusal(state);
  if (refused) return { refused };
  return { event: { type: 'PlanRejected', data: { reason: String(reason || '').trim(), rejectedBy: by, wasAtPress: state.press?.stage === 'press' } } };
}

export function reopenPlan(history, { by = null } = {}) {
  const refused = reopenRefusal(projectState(history));
  if (refused) return { refused };
  return { event: { type: 'PlanReopened', data: { reopenedBy: by } } };
}
