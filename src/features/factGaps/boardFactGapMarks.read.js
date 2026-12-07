// ===========================================
// FACT GAPS - Board Fact Gap Marks (SV): what a slice's header says about its open gaps.
// -> { kind: 'factGaps', view: { key: the slice, gaps: [{ gapId, label: 'G1', text, where }], more } } as the header's extra, or null when the slice has no open gap
// (or the book is a literature book). At most two are named, "+N" says there are more; a tap on one opens its fill sheet.
// ===========================================

import { openFactGaps, gapLabel, gapWhere, isFactBook } from './factGaps.rules.js';

const SHOWN = 2;

export function boardFactGapMarks(state, slice) {
  if (!isFactBook(state)) return null;
  const open = openFactGaps(state, slice.id);
  if (!open.length) return null;
  return { kind: 'factGaps', view: { key: slice.id, gaps: open.slice(0, SHOWN).map(g => ({ gapId: g.id, label: gapLabel(g), text: g.question, where: gapWhere(state, g) })), more: Math.max(0, open.length - SHOWN) } };
}
