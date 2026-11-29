// ===========================================
// REJECT PLAN - SV: Press Queue Leaves Rejected Plans Out — what is at the press for builders: the plans sent to
// press (waiting) and the ones being built. A rejected plan isn't offered; one that is built and checked in isn't there.
// books: [{ id, events }] -> [{ plan, stage: 'waiting' | 'building', builder? }] in the order given.
// ===========================================

import { projectState } from '../../core/projections.js';

export function pressQueueRows(books) {
  return books.flatMap(b => {
    const st = b.state || projectState(b.events);
    const p = st.press;
    if (!p || p.stage === 'built' || st.rejected) return [];
    return [{ plan: st.modelName || 'Untitled model', stage: p.stage === 'press' ? 'waiting' : 'building', ...(p.stage === 'building' ? { builder: p.builder } : {}) }];
  });
}
