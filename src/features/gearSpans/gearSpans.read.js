// GEAR SPANS - view "Gear Spans": which automation's gear the Board draws across the seam between two columns.
// Classic Event Modeling: the to-do list is a view slice of its own; the automation slice holds the gear (processor), its command and its
// event. When the to-do list has no screen (an automation reads it and nothing else does) and the automation sits right after it, the gear
// is drawn in the top lane across both slices (an automation made in the app, a pair, has the gear in both halves: one card then), centred on the seam: view → gear → command. Display only: the model does not change.
//
// (state, chapters) → { [sliceId]: { role: 'gear', with: viewSliceId } | { role: 'view', with: gearSliceId } }
// chapters: the Board layout's chapters (their shown columns, left to right). A pair that does not meet every rule is not in the answer.

import { automationOnlyReaders } from '../board/processorReads.js';
import { shownStickies } from '../board/processorReads.js';
import { laneOf } from '../board/command.js';

const topLane = (state, slice) => shownStickies(state, slice).filter(e => laneOf[e.type] === 0);

// Does the view slice V's gear span into the next slice A? → the processor id, or null
function gearOf(state, v, a) {
  // An automation made in the app is a pair: the list's slice and its partner, the gear sitting in both (one sticky), the partner right after
  const pair = v.pairWith === a.id && a.pairWith === v.id;
  if (v.type !== 'SV' || (!pair && (v.pairWith || a.pairWith))) return null; // another slice's pair is its own business
  if ((v.flowId || null) !== (a.flowId || null)) return null;               // one flow
  const readers = automationOnlyReaders(state, v);
  if (!readers || readers.length !== 1) return null;                        // read by one automation, and by nothing else
  const inTop = topLane(state, v);
  if (inTop.length && !(pair && inTop.length === 1 && inTop[0].id === readers[0])) return null; // a screen (or another gear) is in V's top lane
  const top = topLane(state, a);
  return top.length === 1 && top[0].id === readers[0] && top[0].type === 'processor' ? top[0].id : null;
}

export function gearSpans(state, chapters) {
  const spans = {};
  (chapters || []).forEach(ch => (ch.columns || []).forEach((c, i, all) => {
    const next = all[i + 1];
    if (next && gearOf(state, c.slice, next.slice)) {
      spans[next.slice.id] = { role: 'gear', with: c.slice.id };
      spans[c.slice.id] = { role: 'view', with: next.slice.id };
    }
  }));
  return spans;
}
