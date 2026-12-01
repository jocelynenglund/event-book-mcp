// STICKY DESCRIPTIONS - What the book's events say about it (called by core/projections.js once per event, after its own handling)
// state.elements[id].description: the sticky's own words, or absent. The newest StickyDescribed wins; an empty one clears it.
import { StickyDescriptionEvents as E } from './stickyDescriptions.events.js';

export function projectStickyDescriptions(state, event) {
  if (event.type !== E.StickyDescribed) return;
  const el = state.elements[event.data?.elementId];
  if (!el) return;
  const text = String(event.data.description ?? '').trim();
  if (text) el.description = text; else delete el.description;
}
