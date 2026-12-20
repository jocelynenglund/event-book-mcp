// SCENARIO SCRUBBER - Flows to scrub (SV, a list): the flows that pass a read model's slice: main first, the alternates after; one is chosen
// (main unless another is asked for, or the first it has when main does not pass). -> { readModelId, readModel, flows: [{ key, name, chosen }] }, or null.
import { flowsPassing, viewSliceOf, MAIN } from './flowScrub.rules.js';

export function flowsToScrub(book, readModelId, chosen = MAIN, sliceId = null) {
  const rm = book.elements[readModelId];
  const slice = rm?.type === 'readModel' ? viewSliceOf(book, readModelId, sliceId) : null;
  if (!slice) return null;
  const flows = flowsPassing(book, slice.id);
  const key = flows.find(f => f.key === String(chosen ?? '').trim().toLowerCase())?.key ?? flows[0]?.key;
  return { readModelId, readModel: rm.name, flows: flows.map(f => ({ key: f.key, name: f.name, chosen: f.key === key })) };
}
