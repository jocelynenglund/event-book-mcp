// ===========================================
// REJECT PLAN - Is the plan rejected right now: read from the history itself (no projections, so the store can ask),
// so it follows the book wherever it goes.
// ===========================================

const SNAPSHOT = 'ModelSnapshot';

// { reason, by, at } while the plan is rejected, else null. A snapshot of the book carries it in its state.
export function rejectedOf(events) {
  for (let i = events.length - 1; i >= 0; i--) {
    const ev = events[i];
    if (ev.type === 'PlanReopened') return null;
    if (ev.type === 'PlanRejected') return { reason: ev.data?.reason || '', by: ev.data?.rejectedBy || null, at: ev.timestamp || null };
    if (ev.type === SNAPSHOT) return ev.data?.state?.rejected || null;
  }
  return null;
}
