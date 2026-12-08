// ===========================================
// READER - Reader Slice Page (SV)
// The left page: the slice's number (S3), what kind it is (State change, State view, Automation), its name, its story (the slice's description,
// "No story yet" without one), its stickies in the order they read (a change top-down, a view the other way) each with its fields and an example value
// (the first one a scenario of the slice gives that field; blank with none), and the page's number (the left page of a spread: 1, 3, 5…).
// Its running head, small and muted at the top like a printed book's: the book's title ("Untitled book" with no name).
// An empty book has no page: null.
// -> { runningHead, sliceId, ref, kind, name, story, stickies: [{ type, kind, name, fields: [{ name, example }] }], pageNumber } | null
// ===========================================

import { getScenariosForSlice, sliceRef, sliceTitle } from '../../core/projections.js';
import { elementLabel } from '../../core/constants.js';
import { sliceTypeLabels } from '../board/boardSliceHeaderFields.read.js';
import { laneOf } from '../board/command.js';
import { readerSlices, readerSlice } from './reader.rules.js';

const text = v => (typeof v === 'string' ? v : JSON.stringify(v));
// A change reads top-down (screen → command → event); a view the other way (events → read model → screen), as the Slice page does
const inFlowOrder = (slice, state) => {
  const els = slice.elements.map(id => state.elements[id]).filter(Boolean), lanes = slice.type === 'SV' ? [2, 1, 0] : [0, 1, 2];
  return lanes.flatMap(l => els.filter(e => laneOf[e.type] === l));
};
const filled = v => v !== '' && v !== null && v !== undefined;

// The values a slice's scenarios give one sticky, first scenario first
function examplesOf(state, sliceId, elementId) {
  const found = {};
  for (const s of getScenariosForSlice(sliceId, state)) {
    const parts = [...(s.given || []).filter(g => g.elementId === elementId), ...(s.when?.commandId === elementId ? [s.when] : []),
      ...(s.then?.eventId === elementId || s.then?.readModelId === elementId ? [s.then] : [])];
    for (const p of parts) for (const [k, v] of Object.entries(p.values || {})) if (filled(v) && !(k in found)) found[k] = text(v);
  }
  return found;
}

export function readerSlicePage(state, asked = null) {
  const slice = readerSlice(state, asked);
  if (!slice) return null;
  const at = readerSlices(state).findIndex(s => s.id === slice.id) + 1;
  const stickies = inFlowOrder(slice, state).map(el => {
    const examples = examplesOf(state, slice.id, el.id);
    return { type: el.type, kind: elementLabel(el), name: el.name, fields: (el.properties || []).map(p => ({ name: p.name, example: examples[p.name] || '' })) };
  });
  return {
    runningHead: state.modelName || 'Untitled book', sliceId: slice.id, ref: sliceRef(state, slice.id), kind: sliceTypeLabels[slice.type] || slice.type, name: sliceTitle(slice, state),
    story: slice.description?.trim() || 'No story yet', stickies, pageNumber: at * 2 - 1
  };
}
