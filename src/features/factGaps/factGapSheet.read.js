// ===========================================
// FACT GAPS - Fact Gap Sheet (SV): what the sheet a gap marker opens says: which gap, where, what is missing, and whether this device may fill it.
// -> { gapId, label, where, question, editable } or null when the gap is gone or filled already.
// ===========================================

import { findFactGap, gapLabel, gapWhere } from './factGaps.rules.js';

export function factGapSheet(state, gapId, { editable = true } = {}) {
  const g = findFactGap(state, gapId);
  if (!g || g.closed) return null;
  return { gapId: g.id, label: gapLabel(g), where: gapWhere(state, g), question: g.question, by: g.by, editable: !!editable };
}
