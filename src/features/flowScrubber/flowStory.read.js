// SCENARIO SCRUBBER - A flow's story (SV): the events a flow records, in the order it passes its slices: each Do / Auto slice's main scenario
// (its first ★ one) gives its Then event with that scenario's values. A refusal or "nothing" records no event, so it is skipped; a slice with
// no main scenario is left out and named. Where the examples disagree: a field whose value is not the same at every step.
//   rows: [{ step, slice, event, mark }]. With readModelId, the read model's setup (the events its own scenario starts from that nothing
//   records) come first as step 0, marked 'setup'. mark: done | now | later, by `step` (the step the scrubber is at).
// -> { flow, step, steps, rows, disagree: [text], leftOut: [text] }, or null when no flow of that name exists.
import { MAIN, bookFlows, flowEvents, disagreements, viewSliceOf, setupOf } from './flowScrub.rules.js';

export function flowStory(book, flowKey = MAIN, { readModelId = null, sliceId = null, step = 0 } = {}) {
  const key = String(flowKey ?? MAIN).trim().toLowerCase() || MAIN;
  const flow = key === MAIN ? { key: MAIN, name: MAIN } : bookFlows(book).find(f => f.key === key);
  if (!flow) return null;
  const { rows, leftOut } = flowEvents(book, key);
  const slice = readModelId ? viewSliceOf(book, readModelId, sliceId) : null;
  const at = Math.max(0, Math.min(rows.length, Math.floor(Number(step)) || 0));
  return {
    flow: flow.name, step: at, steps: rows.length,
    rows: [
      ...(slice ? setupOf(book, slice).map(e => ({ step: 0, slice: '(setup)', event: e.text, mark: 'setup' })) : []),
      ...rows.map((r, i) => ({ step: i + 1, slice: r.slice, event: r.text, mark: i + 1 < at ? 'done' : i + 1 === at ? 'now' : 'later' }))
    ],
    disagree: disagreements(rows), leftOut
  };
}
