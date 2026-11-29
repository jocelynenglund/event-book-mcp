// ===========================================
// REJECT PLAN - SV: Rejected On The Shelf — is the plan turned down, and why: { status: 'Rejected', reason }, or both
// empty for a plan (never rejected, or reopened). Feeds the quiet mark on the plan's spine.
// ===========================================

import { projectState } from '../../core/projections.js';

export function rejectedOnShelf(state = projectState()) {
  return state.rejected ? { status: 'Rejected', reason: state.rejected.reason || '' } : { status: '', reason: '' };
}
