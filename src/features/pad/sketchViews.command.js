// ===========================================
// PAD - A screen's sketch and its views are one list
// The screen is the spec of the view: the fields a { View: fields } box lists are the fields the view carries.
// SC: Add Sketch Fields To Views — a sketch saved with a { View: fields } box that lists a field the view of the book lacks adds it to the view
//     (a sketch edit never takes a field off the view). Run after a sketch is set (screenSketch.command.js), in the same undo step.
// SC: Sync Sketches With Views — a field added to, removed from or renamed on a read model rewrites the { View: fields } box of every screen sketch that
//     names that view, so the text never drifts from the view (same undo step: the events of one tap share a batch). Boxes written whole are left alone.
// Both return nothing worth reporting: a refusal (read only) is the sketch command's own.
// ===========================================

import { onAppend, getEventStream, EventTypes } from '../../core/eventStore.js';
import { projectState } from '../../core/projections.js';
import { addProperty } from '../properties/command.js';
import { liveViews, syncBoxes, fieldsToAdd } from './padScreen.rules.js';
import { setScreenSketch } from './screenSketch.command.js';

let busy = false;   // while the two run, a field they add or a sketch they write is not itself a change to follow

const run = fn => { if (busy) return null; busy = true; try { return fn(); } finally { busy = false; } };

// After a sketch is set: (elementId, the sketch before, the sketch now) → why it was refused, or null
export function addSketchFieldsToViews(elementId, before, next) {
  return run(() => {
    fieldsToAdd(next, liveViews(projectState(), elementId)).forEach(({ view, fields, images }) => fields.forEach(name => addProperty(view, name, (images || []).includes(name) ? 'image' : 'string')));   // feature: screen-select (![cover] adds an image field)
    return null;
  });
}

// Every screen sketch that names this view, written with its fields as they are now
export function syncSketchesWithView(viewId) {
  run(() => {
    const state = projectState();
    if (state.elements[viewId]?.type !== 'readModel') return;
    Object.values(state.elements).filter(e => e.type === 'screen' && e.sketch).forEach(screen => {
      const next = syncBoxes(screen.sketch, liveViews(state, screen.id));   // the views this screen sits with
      if (next !== screen.sketch) setScreenSketch(screen.id, next);
    });
  });
}

const FIELD_EVENTS = new Set([EventTypes.PropertyAdded, EventTypes.PropertyRemoved, 'PropertyUpdated']);
// (a cheap look first: a book with no sketched screen has nothing to follow, and a bulk build must not replay itself on every field)
onAppend(event => {
  if (busy || !FIELD_EVENTS.has(event.type) || !getEventStream().some(e => e.type === EventTypes.ScreenSketchSet)) return;
  syncSketchesWithView(event.data.elementId);
});
