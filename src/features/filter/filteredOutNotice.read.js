// ===========================================
// FILTERED OUT NOTICE (SV) - when a filter (a stage chosen on the chips, or the Outline's search) hides every slice of a
// book that HAS slices, the screen looks empty and the book looks lost. This says which filter does it, and how to clear it.
//   { visible: false }                              nothing to say (no filter, no slices at all, or some slices still show)
//   { visible, label, says, clear, stageKey }       label: what matches nothing ("Done", "“zebra”", "Done + “order”");
//                                                   says: a stage alone keeps its own words ("Nothing failing ✓", "Nothing built yet"), else '';
//                                                   clear: 'stage' (the stage chip's own tap) or 'all' (the stage and the search)
// ===========================================

import { filterFor, shows, emptyText } from './stage.js';
import { stageFilterNote } from './stageFilterNote.read.js';
import { slicesFound } from '../search/read.js';

export function filteredOutNotice(state, { query = '' } = {}) {
  filterFor(state);
  const stage = stageFilterNote();
  const words = String(query).toLowerCase().split(/\s+/).filter(Boolean);
  const slices = state.sliceOrder.map(id => state.slices[id]).filter(Boolean);
  if (!slices.length || (!stage.on && !words.length)) return { visible: false };
  const hits = words.length ? new Set(slicesFound(state, query).map(m => m.sliceId)) : null;
  if (slices.some(s => (!hits || hits.has(s.id)) && shows(s))) return { visible: false };
  const label = [stage.on ? stage.label : '', words.length ? `“${String(query).trim()}”` : ''].filter(Boolean).join(' + ');
  return { visible: true, label, says: words.length ? '' : emptyText(), clear: words.length ? 'all' : 'stage', stageKey: stage.on ? stage.key : '' };
}
