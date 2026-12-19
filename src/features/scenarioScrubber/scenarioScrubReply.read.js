// SCENARIO SCRUBBER - Scenario Scrub Reply (SV): what the scrub_scenario tool answers: a slice's scenario step by step as text, ending with
// what the Then disagrees on and which fields no event gives. { lines } for the reply, or { refused } (no such scenario on the slice, or
// nothing to scrub in it). The scenario is found by its name, without regard to case.
import { sliceTitle, getScenariosForSlice } from '../../core/projections.js';
import { scrubbed, readModelAt, eventText } from './scenarioScrub.rules.js';

export function scenarioScrubReply(book, sliceId, scenarioName) {
  const slice = book.slices[sliceId];
  if (!slice) return { refused: 'That slice is gone' };
  const title = sliceTitle(slice, book), scenarios = getScenariosForSlice(sliceId, book);
  const key = String(scenarioName ?? '').trim().toLowerCase();
  const scn = scenarios.find(s => (s.name || '').trim().toLowerCase() === key);
  if (!scn) return { refused: `No scenario "${scenarioName}" on ${title}. Its scenarios: ${scenarios.map(s => s.name).join('; ') || 'none'}` };
  const what = scrubbed(book, scn);
  if (!what) return { refused: `"${scn.name}" on ${title} is not a view scenario with a read model: only those can be scrubbed` };
  const { entries } = what, n = entries.length;
  const lines = [`${title}, "${scn.name}": ${n} event${n === 1 ? '' : 's'}.`];
  const first = readModelAt(book, scn, what, 0);
  lines.push(`0. (nothing yet) ${first.notYet.map(f => `${f.field} –`).join(', ') || 'no fields'}`);
  entries.forEach((e, i) => {
    const at = readModelAt(book, scn, what, i + 1);
    lines.push(`${i + 1}. ${eventText(e.event.name, e.values)} → ${at.shown.map(f => `${f.field}: ${f.text}`).join(', ') || 'nothing shown yet'}`);
  });
  const end = readModelAt(book, scn, what, n);
  lines.push(end.differs.length ? `The Then disagrees: ${end.differs.map(d => d.text).join('; ')}.` : 'The Then matches what the events give.');
  const never = end.notYet.map(f => f.field.replace(/ \(no event gives it\)$/, ''));
  if (never.length) lines.push(`No event gives: ${never.join(', ')}.`);
  return { lines };
}
