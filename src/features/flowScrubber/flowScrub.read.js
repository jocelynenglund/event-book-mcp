// SCENARIO SCRUBBER - Flow Scrub (SV): a read model along a flow, at step N: the story's events up to step N give it its fields; the rest wait.
// Step 0 is nothing yet; the first steps are the events its own scenario starts from that nothing records, then the flow's events. Looking only.
//   shown: the fields so far, { field, text }; notYet: the fields still waiting; never: the fields no event in this flow gives at all, with
//   `note` saying so ("address, driver, total (no event in this flow gives them)"), or null when every field gets its value.
//   checks: the view scenarios that stop at this step, each ✓ or ⚠ against its Then ({ scenario, ok, text }).
// -> { readModelId, readModel, flow, step, steps, shown, notYet, never, checks, note }, or null: no such read model, or no flow of that name passes it.
import { MAIN, alongFlow, readModelAlong, checksAt } from './flowScrub.rules.js';

export function flowScrub(book, readModelId, flowKey = MAIN, { sliceId = null, step = 0 } = {}) {
  const a = alongFlow(book, readModelId, flowKey, sliceId);
  if (!a) return null;
  const steps = a.events.length, at = Math.max(0, Math.min(steps, Math.floor(Number(step)) || 0));
  const { shown, notYet, never } = readModelAlong(book, a, at);
  return {
    readModelId, readModel: a.rm.name, flow: a.flow.name, step: at, steps, shown, notYet, never, checks: checksAt(book, a, at),
    note: never.length ? `${never.join(', ')} (no event in this flow gives ${never.length === 1 ? 'it' : 'them'})` : null
  };
}
