// SCENARIO SCRUBBER - Flow Scrub Reply (SV): what the scrub_flow tool answers: a read model along a flow, step by step as text, then whether the
// examples agree and what is left out. -> { lines } or { refused }. The read model and the flow are found by name, without regard to case.
import { MAIN, alongFlow, readModelAlong, flowsPassing, viewSliceOf } from './flowScrub.rules.js';
import { disagreements } from './flowScrub.rules.js';

export function flowScrubReply(book, readModelName, flowName = null) {
  const key = String(readModelName ?? '').trim().toLowerCase();
  const all = Object.values(book.elements).filter(e => e.type === 'readModel' && !e.todo);
  const rm = all.find(e => e.name.trim().toLowerCase() === key && viewSliceOf(book, e.id));
  if (!rm) return { refused: `No read model "${readModelName}" in a view slice. Read models: ${[...new Set(all.filter(e => viewSliceOf(book, e.id)).map(e => e.name))].join('; ') || 'none'}` };
  const slice = viewSliceOf(book, rm.id);
  const flows = flowsPassing(book, slice.id);
  const wanted = String(flowName ?? '').trim().toLowerCase() || flows[0]?.key || MAIN;
  const a = alongFlow(book, rm.id, wanted, slice.id);
  if (!a) return { refused: `No flow "${flowName}" passes ${rm.name}. Its flows: ${flows.map(f => f.name).join('; ') || 'none'}` };
  const n = a.events.length;
  const lines = [`${rm.name} along ${a.flow.name}: ${n} event${n === 1 ? '' : 's'}.`];
  const line = (i, text, at) => lines.push(`${i}. ${text}${at.shown.length ? ` → ${at.shown.map(f => `${f.field}: ${f.text}`).join(', ')}` : ''}`);
  const first = readModelAlong(book, a, 0);
  if (a.setup.length) lines.push(`0. (setup) ${a.setup.map(e => e.text).join('; ')}${first.shown.length ? ` → ${first.shown.map(f => `${f.field}: ${f.text}`).join(', ')}` : ''}`);
  else lines.push('0. (nothing yet)');
  a.events.forEach((e, i) => line(i + 1, e.text, readModelAlong(book, a, i + 1)));
  const end = readModelAlong(book, a, n);
  if (end.never.length) lines.push(`No event in this flow gives: ${end.never.join(', ')}.`);
  const dis = disagreements(a.events);
  lines.push(dis.length ? `The examples disagree: ${dis.join('; ')}.` : 'The examples agree.');
  lines.push(a.leftOut.length ? `Left out: ${a.leftOut.join('; ')}.` : 'Nothing left out.');
  return { lines };
}
