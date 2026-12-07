// ===========================================
// FACT GAPS - Outline Fact Gap Lines (SV): the gap lines of a slice in the Outline (phone and desktop), like its open questions.
// -> { kind: 'factGaps', view: { key: the slice, lines: [{ gapId, label: 'G1', where, text }] } } or null when the slice has no open gap (or the book is a literature book).
// where: "Place Order · orderId" for a field, "this step" for a gap on the slice itself.
// ===========================================

import { openFactGaps, gapLabel, gapWhere, isFactBook } from './factGaps.rules.js';

export function outlineFactGapLines(state, slice) {
  if (!isFactBook(state)) return null;
  const open = openFactGaps(state, slice.id);
  if (!open.length) return null;
  return { kind: 'factGaps', view: { key: slice.id, lines: open.map(g => ({ gapId: g.id, label: gapLabel(g), where: g.field ? gapWhere(state, g) : 'this step', text: g.question })) } };
}
