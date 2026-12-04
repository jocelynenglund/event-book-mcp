// MAPPED EVENT LISTED - Shared pure rules
// A view (a read model in a See slice, or an automation's to-do view) that has a field mapped from an event reads that event, so the
// slice lists it ("N events it reads"). missingSlices says which slices should list it; listedGap is the completeness gap for a book
// where they don't ("Reads campaignId from Campaign added awaiting delivery but doesn't list it", fix "Add it").
import { wakesSliceProcessor } from '../board/processorReads.js';

export const FIX_LABEL = 'Add it';
export const gapWords = (field, event) => `Reads ${field} from ${event.name} but doesn't list it`;

// The event stickies a view's field mappings read: [{ event, field }], one per event, the first field that reads it
export function readEvents(state, view) {
  const out = new Map();
  Object.values(view.mappings || {}).forEach(m => (m.sources || []).forEach(s => {
    const event = state.elements[s.elementId];
    if (event?.type === 'event' && !event.orphaned && !out.has(event.id)) out.set(event.id, { event, field: m.field });
  }));
  return [...out.values()];
}

const isView = el => el?.type === 'readModel';
const lists = (state, slice, event) => slice.elements.includes(event.id) || wakesSliceProcessor(state, slice, event);

// The view slices that hold the view (a read model) and don't list the event yet
export function missingSlices(state, viewId, eventId) {
  const view = state.elements[viewId], event = state.elements[eventId];
  if (!isView(view) || event?.type !== 'event') return [];
  return Object.values(state.slices).filter(s => s.type === 'SV' && s.elements.includes(viewId) && !lists(state, s, event));
}

// The completeness gap, called once per slice with its own gap function
export function listedGap(state, slice, gap) {
  if (slice.type !== 'SV') return;
  slice.elements.map(id => state.elements[id]).filter(isView).forEach(view => readEvents(state, view).forEach(({ event, field }) => {
    if (lists(state, slice, event)) return;
    gap(view, field, gapWords(field, event), FIX_LABEL, 'mapped-event', { refs: [event], fixes: [{ id: `draw|${slice.id}|${event.id}`, kind: 'draw', label: FIX_LABEL }] });
  }));
}
