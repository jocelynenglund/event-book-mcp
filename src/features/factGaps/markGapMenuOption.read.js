// ===========================================
// FACT GAPS - Mark Gap Menu Option (SV): the "Mark a gap…" row of a slice's ⋮ menu, saying how many are open there.
// -> { sliceId, title: 'Mark a gap…', desc } or null (no such slice, or a literature book).
// ===========================================

import { openFactGaps, isFactBook } from './factGaps.rules.js';

export function markGapMenuOption(state, sliceId) {
  if (!state.slices?.[sliceId] || !isFactBook(state)) return null;
  const n = openFactGaps(state, sliceId).length;
  return { sliceId, title: 'Mark a gap…', desc: n ? `${n} open here: a step or a field that is missing` : 'A step is missing, or a field has no source yet' };
}
