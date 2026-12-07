// FACT GAPS - What the book's events say about its gaps (called by core/projections.js once per event, after its own handling)
// A fact book's gap is a GapAdded / GapFilled that carries a gapId (the literature book's carry none: there a gap is a whole point).
// It is kept on the slice it is about: slice.factGaps = [{ id, n, elementId, field, question, by, closed, answer, closedBy }], so a copy of the slice,
// a snapshot and a deleted slice take its gaps along without a key of their own.

export function projectFactGaps(state, event) {
  const d = event.data || {};
  if (!d.gapId) return;
  if (event.type === 'GapAdded') {
    const slice = state.slices[d.sliceId];
    if (!slice) return;
    (slice.factGaps ||= []).push({ id: d.gapId, n: d.n || null, elementId: d.elementId || null, field: d.field || null, question: d.question || '', by: d.by || null, closed: false, answer: '', closedBy: null });
  } else if (event.type === 'GapFilled') {
    const gap = (state.slices[d.sliceId]?.factGaps || []).find(g => g.id === d.gapId);
    if (gap) { gap.closed = true; gap.answer = d.text || ''; gap.closedBy = d.by || null; }
  }
}
