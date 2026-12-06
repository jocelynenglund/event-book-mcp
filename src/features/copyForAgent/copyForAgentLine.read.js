// ===========================================
// COPY FOR AN AGENT - Copy For Agent Line (SV)
// The line a 🔗 beside a scenario, a slice or the book copies, so she can hand an agent exactly what she is looking at:
//   Event Book "<name>" <book link> · S5 <slice title> (#<ref>) · scenario "<name>"
// The link is the library's ?book= link (the id the agents' open_model takes); a book only on this device says so and
// gives its own id. The slice is its S-number (the agents' outline numbers) with its stable ref; the scenario is its name.
// -> { scope: 'scenario' | 'slice' | 'book', sliceId, scenarioId, label, text }, or null when the slice or scenario is not in the book.
// where: { bookId, kept } (the book's id and whether it is in the library): read from the device unless given.
// ===========================================

import { sliceRef, sliceTitle, sliceShortRef } from '../../core/projections.js';
import { bookWhere } from './copyForAgent.where.js';

export const APP_URL = 'https://eventbook.itsybit.se/';
export const copyLabel = 'Copy for an agent';

export const bookLine = (state, where) =>
  `Event Book "${state.modelName || 'Untitled model'}" ${where.kept ? `${APP_URL}?book=${where.bookId}` : `(on this device only: ${where.bookId})`}`;

export const sliceLine = (state, slice) => {
  const ref = sliceRef(state, slice.id);
  return `${ref ? `${ref} ` : ''}${sliceTitle(slice, state)} (${sliceShortRef(slice.id)})`;
};

export function copyForAgentLine(state, { sliceId = null, scenarioId = null, where } = {}) {
  const scn = scenarioId ? state.scenarios[scenarioId] : null;
  if (scenarioId && !scn) return null;
  const id = sliceId || scn?.sliceId || null;
  const slice = id ? state.slices[id] : null;
  if (id && !slice) return null;
  const at = where || bookWhere(state);
  const parts = [bookLine(state, at), ...(slice ? [sliceLine(state, slice)] : []), ...(scn ? [`scenario "${scn.name}"`] : [])];
  return { scope: scn ? 'scenario' : slice ? 'slice' : 'book', sliceId: id, scenarioId: scn ? scenarioId : null, label: copyLabel, text: parts.join(' · ') };
}
