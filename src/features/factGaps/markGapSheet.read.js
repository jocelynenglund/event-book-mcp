// ===========================================
// FACT GAPS - Mark Gap Sheet (SV): what the sheet "Mark a gap…" offers: where the gap can be (the slice itself, or one of the fields of its stickies).
// -> { sliceId, title, targets: [{ value, label }], error } or null when there is no such slice (or the book is a literature book).
// A target's value is "" for the slice, else "<elementId>|<field>".
// ===========================================

import { sliceTitle } from '../../core/projections.js';
import { isFactBook } from './factGaps.rules.js';

export function markGapSheet(state, sliceId, { error = null } = {}) {
  const slice = state.slices[sliceId];
  if (!slice || !isFactBook(state)) return null;
  const targets = [{ value: '', label: 'The step itself (something is missing here)' },
    ...slice.elements.map(id => state.elements[id]).filter(Boolean).flatMap(el => (el.properties || []).map(p => ({ value: `${el.id}|${p.name}`, label: `${el.name} · ${p.name} (no source yet)` })))];
  return { sliceId, title: sliceTitle(slice, state), targets, error };
}
