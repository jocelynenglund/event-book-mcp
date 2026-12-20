// SCENARIO SCRUBBER - Flow Scrub (SV): a read model along a flow, at step N: the story's events up to step N give it its fields; the rest wait.
// Step 0 is after the setup (the events its own scenario starts from that nothing records), 1..steps the flow's events. Looking only.
//   shown: the fields so far, { field, text }; notYet: the fields still waiting; never: the fields no event in this flow gives at all, with
//   `note` saying so ("address, driver, total (no event in this flow gives them)"), or null when every field gets its value.
// -> { readModelId, readModel, flow, step, steps, shown, notYet, never, note }, or null: no such read model, or no flow of that name passes it.
import { MAIN, alongFlow, readModelAlong } from './flowScrub.rules.js';

export function flowScrub(book, readModelId, flowKey = MAIN, { sliceId = null, step = 0 } = {}) {
  const a = alongFlow(book, readModelId, flowKey, sliceId);
  if (!a) return null;
  const steps = a.events.length, at = Math.max(0, Math.min(steps, Math.floor(Number(step)) || 0));
  const { shown, notYet, never } = readModelAlong(book, a, at);
  return {
    readModelId, readModel: a.rm.name, flow: a.flow.name, step: at, steps, shown, notYet, never,
    note: never.length ? `${never.join(', ')} (no event in this flow gives ${never.length === 1 ? 'it' : 'them'})` : null
  };
}
