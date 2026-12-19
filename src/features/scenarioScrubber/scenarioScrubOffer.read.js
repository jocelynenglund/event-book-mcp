// SCENARIO SCRUBBER - Scenario Scrub Offer (SV): whether a scenario in a slice's scenarios drawer offers "⏱ Scrub": a view scenario with a read
// model and at least one Given event. -> { scenarioId, steps } or null. Looking only, so it is offered where editing is not.
import { scrubbed } from './scenarioScrub.rules.js';

export function scenarioScrubOffer(book, scenarioId) {
  const what = scrubbed(book, book.scenarios[scenarioId]);
  return what && what.entries.length ? { scenarioId, steps: what.entries.length } : null;
}

// The drawer's extra on a scenario (board/sheets/sliceScenariosDrawer.read.js)
export const scenarioScrubOfferExtra = (book, scenarioId) => {
  const view = scenarioScrubOffer(book, scenarioId);
  return view ? { kind: 'scrub', view } : null;
};
