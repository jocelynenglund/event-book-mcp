// SCENARIO SCRUBBER - the scrub_scenario agent tool (feature: scenario-scrubber): a view scenario step by step as text. Looking only.
// The server hands it the way to find a slice; the reply is the view Scenario Scrub Reply.
import { scenarioScrubReply } from './scenarioScrubReply.read.js';

export const scenarioScrubberTools = ({ state, findSlice }) => [
  { name: 'scrub_scenario',
    short: 'Step through a view scenario\'s Given events: the read model after each, where the Then disagrees, fields no event gives. Looking only.',   // what tools/list shows; the description is the full notes (introduce {topic})
    shortParams: { slice: 'The view slice (ref, S-number or title)', scenario: 'The scenario\'s name' },
    description: 'Scrub a view scenario: the read model as each Given event gives it, one line per step ("0. (nothing yet) orderId –, total –", then "1. Order placed {orderId: o1, total: 12} → orderId: o1, total: 12"), ending with where the Then\'s values differ from what the events give ("total: the Then says 15, the events give 12") and the fields no event gives. A field comes from its mapped source (a field of an event, a whole event) or the same-named field of an event; a list field gains a row per event that feeds it. Records nothing. Refused: no such scenario on the slice (the reply lists its scenarios), a scenario that is not a view\'s.',
    inputSchema: { type: 'object', properties: { slice: { type: 'string' }, scenario: { type: 'string' } }, required: ['slice', 'scenario'] },   // its own schema objects: the shared string schema must not take this tool's notes
    run: ({ slice, scenario }) => {
      const st = state(), s = findSlice(slice, st);
      const r = scenarioScrubReply(st, s.id, scenario);
      if (r.refused) throw new Error(r.refused);
      return r.lines.join('\n');
    } }
];
