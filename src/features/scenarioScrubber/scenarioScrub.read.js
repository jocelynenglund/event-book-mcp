// SCENARIO SCRUBBER - Scenario Scrub (SV): a view scenario at step N of its Given events (0 to all of them): the event at that step and the
// read model as the events so far give it. Looking only. null when the scenario is not a view's, or has no read model.
//   shown: the fields the events so far give, as the read model reads; notYet: the fields no event has given yet (at the last step: none
//   does); differs: at the last step only, where the Then's value is not what the events give.
import { scrubbed, readModelAt, eventText } from './scenarioScrub.rules.js';

export function scenarioScrub(book, scenarioId, step = 0) {
  const scn = book.scenarios[scenarioId], what = scrubbed(book, scn);
  if (!what) return null;
  const steps = what.entries.length, at = Math.max(0, Math.min(steps, Math.floor(Number(step)) || 0));
  const current = at ? what.entries[at - 1] : null;
  return {
    scenarioId, readModel: what.rm.name, step: at, steps,
    event: current ? current.event.name : null, eventValues: current ? Object.fromEntries(Object.entries(current.values).filter(([, v]) => v !== '' && v != null)) : {},
    events: what.entries.map((e, i) => ({ n: i + 1, name: e.event.name, text: eventText(e.event.name, e.values) })),
    ...readModelAt(book, scn, what, at)
  };
}

export const scenarioScrubNow = (book, scenarioId, step) => scenarioScrub(book, scenarioId, step);
