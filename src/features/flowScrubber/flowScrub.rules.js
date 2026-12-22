// ===========================================
// SCENARIO SCRUBBER - Flow rules (feature: flow-scrubber): the way a flow tells its story, and what a read model is along it.
// A flow is a name (a chapter's flows are its own, but the same name in two chapters is the same way through the book): "main" is the
// main line (the slices on no flow), any other is the main line with the slices its alternates replace swapped for the flow's own,
// ending at its last own slice (only views follow it: an alternate ending records nothing after it).
// A slice's main scenario is its first ★ must-have scenario. A Do / Auto slice tells its Then event, with the values of that scenario.
// Looking only: nothing here writes.
// ===========================================

import { sliceTitle, sliceFlow, getOrderedSlices, getScenariosForSlice } from '../../core/projections.js';
import { fieldKey } from '../../core/constants.js';
import { alternateRoot } from '../cloneSlice/cloneSlice.rules.js'; // feature: clone-slice
import { eventText, valueText, propsOf, same, readModelAt } from '../scenarioScrubber/scenarioScrub.rules.js'; // feature: scenario-scrubber
import { filled } from '../scenarios/scenarioLines.read.js';

export const MAIN = 'main';
export const BEFORE = 'before the flow';
const keyOf = name => String(name ?? '').trim().toLowerCase();

// The flow a slice is in, by its key (null: the main line)
const flowKeyOf = (book, slice) => { const f = sliceFlow(slice, book); return f ? keyOf(f.name) : null; };
const onMainLine = (book, s) => !flowKeyOf(book, s) && !s.alternateOf; // feature: clone-slice

// Every flow of the book: [{ key, name }], in the order they were made (the first spelling of a name)
export function bookFlows(book) {
  const seen = new Map();
  Object.values(book.flows || {}).forEach(f => { if (book.chapters[f.chapterId] && !seen.has(keyOf(f.name))) seen.set(keyOf(f.name), { key: keyOf(f.name), name: f.name }); });
  return [...seen.values()];
}

// The slices a flow passes, in board order (slices that are on no chapter's flow, and alternates with no flow, are not on a way through)
export function flowSlices(book, key) {
  const all = getOrderedSlices(book).filter(s => !s.id.startsWith('au_inferred_'));
  if (key === MAIN) return all.filter(s => onMainLine(book, s));
  const own = all.filter(s => flowKeyOf(book, s) === key);
  const replaced = new Set(own.filter(s => s.alternateOf).map(s => alternateRoot(book, s.id))); // feature: clone-slice
  const through = all.filter(s => (onMainLine(book, s) && !replaced.has(s.id)) || own.includes(s));
  // An alternate is an ending: after its last own slice nothing more is recorded, so only the views that read it stay
  const end = through.reduce((at, s, i) => own.includes(s) ? i : at, -1);
  return through.filter((s, i) => i <= end || s.type === 'SV');
}

// The flows that pass a slice: main first (when the slice is on the main line), then each flow it is in
export function flowsPassing(book, sliceId) {
  const slice = book.slices[sliceId];
  if (!slice) return [];
  const flows = [];
  if (onMainLine(book, slice)) flows.push({ key: MAIN, name: MAIN });
  bookFlows(book).forEach(f => { if (flowSlices(book, f.key).some(s => s.id === sliceId)) flows.push(f); });
  return flows;
}

// A slice's main scenario: its first ★ must-have scenario, else none
export const mainScenario = (book, sliceId) => getScenariosForSlice(sliceId, book).find(s => s.mustHave) || null;

const filledOf = values => Object.fromEntries(Object.entries(values || {}).filter(([, v]) => filled(v)));

// What a flow records: [{ sliceId, slice, eventId, name, values, text }] for each Do / Auto slice whose main scenario's Then is an event,
// and the slices with no main scenario (left out). A refusal or "nothing" Then records no event, so it is skipped without a word.
export function flowEvents(book, key) {
  const rows = [], leftOut = [];
  flowSlices(book, key).filter(s => s.type !== 'SV').forEach(s => {
    const scn = mainScenario(book, s.id);
    const title = sliceTitle(s, book);
    if (!scn) { leftOut.push(`${title} (no ★ scenario yet)`); return; }
    const el = scn.then?.type === 'event' && book.elements[scn.then.eventId];
    if (!el) return;
    const values = filledOf(scn.then.values);
    rows.push({ sliceId: s.id, slice: title, eventId: el.id, name: el.name, values, text: eventText(el.name, values) });
  });
  return { rows, leftOut };
}

// Where the examples differ: a field whose value is not the same at every step ("orderId: o1 in A, o2 in B")
export function disagreements(rows) {
  const byField = new Map();
  rows.forEach(r => Object.entries(r.values).forEach(([k, v]) => {
    const key = fieldKey(k);
    const f = byField.get(key) || { name: k, at: [] };
    f.at.push({ value: valueText(v), slice: r.slice });
    byField.set(key, f);
  }));
  return [...byField.values()].filter(f => new Set(f.at.map(a => a.value)).size > 1).map(f => {
    const groups = [];
    f.at.forEach(a => { const g = groups.find(x => x.value === a.value); if (g) { if (!g.slices.includes(a.slice)) g.slices.push(a.slice); } else groups.push({ value: a.value, slices: [a.slice] }); });
    return `${f.name}: ${groups.map(g => `${g.value} in ${g.slices.join(' and ')}`).join(', ')}`;
  });
}

// The read model's own slice: the one the card was on if it is a view slice, else the first view slice that holds it
export function viewSliceOf(book, readModelId, sliceId = null) {
  const held = getOrderedSlices(book).filter(s => s.type === 'SV' && s.elements.includes(readModelId));
  return held.find(s => s.id === sliceId) || held[0] || null;
}

// The events a read model's own main scenario starts from that nothing in the book records (a menu's pizzas): the setup of every flow
// The events of a book that some Do / Auto slice records (by sticky id and by name)
const recordedIn = book => new Set(Object.values(book.slices).filter(s => s.type !== 'SV').flatMap(s => s.elements.map(id => book.elements[id]).filter(e => e?.type === 'event').flatMap(e => [e.id, keyOf(e.name)])));
// A scenario's Given events that nothing in the book records, as steps
function beforeOf(book, scn, recorded) {
  return (scn.given || []).filter(g => book.elements[g.elementId] && !recorded.has(g.elementId) && !recorded.has(keyOf(book.elements[g.elementId].name)))
    .map(g => { const el = book.elements[g.elementId], values = filledOf(g.values); return { eventId: el.id, name: el.name, values, text: eventText(el.name, values) }; });
}
// The read model's view scenarios that start from events nothing records: { scn, before }
const viewScenarios = (book, slice, recorded = recordedIn(book)) =>
  getScenariosForSlice(slice.id, book).filter(scn => scn.then?.type === 'readModel').map(scn => ({ scn, before: beforeOf(book, scn, recorded) })).filter(v => v.before.length);

// The events before the flow: of the view's scenarios, the one that builds up the most (the first such, starred ones first on a tie)
export function setupOf(book, slice) {
  if (!slice) return [];
  const all = viewScenarios(book, slice);
  const ranked = [...all.filter(v => v.scn.mustHave), ...all.filter(v => !v.scn.mustHave)];
  return ranked.reduce((best, v) => v.before.length > best.length ? v.before : best, []);
}

// At step n of the events: the view scenarios that stop there (their Given is exactly the first n events), each checked against its Then
export function checksAt(book, a, n) {
  if (!n) return [];
  const sofar = a.events.slice(0, n);
  if (sofar.some(e => !e.setup)) return [];
  return viewScenarios(book, a.slice).filter(v => v.before.length === n && v.before.every((e, i) => e.text === sofar[i].text)).map(({ scn }) => {
    const r = readModelAt(book, scn, { rm: a.rm, props: a.props, entries: foldEntries(book, a.slice, a.events, n) }, n);
    if (!r.differs.length) return { scenario: scn.name, ok: true, text: `✓ ${scn.name}` };
    const why = r.differs.map(d => d.field === 'rows' ? `the Then says ${d.then}, the events give ${d.events}` : d.text).join('; ');
    return { scenario: scn.name, ok: false, text: `⚠ ${scn.name}: ${why}` };
  });
}

// The read model's own event sticky that a recorded event feeds (the same sticky, else the one of that name): the book's field mappings
// speak of that one. Events the read model's slice does not hold feed nothing.
function feeding(book, slice, ev) {
  const held = slice.elements.map(id => book.elements[id]).filter(e => e?.type === 'event');
  return held.find(e => e.id === ev.eventId) || held.find(e => keyOf(e.name) === keyOf(ev.name)) || { id: null, properties: [] };
}

// Whether the read model's slice reads an event the flow records
export const readBy = (book, slice, ev) => Boolean(feeding(book, slice, ev).id);

// What the read model's slice folds: the first `step` events (those before the flow, then the ones it records)
export const foldEntries = (book, slice, events, step) =>
  events.slice(0, step).map(ev => ({ event: feeding(book, slice, ev), values: ev.values }));

// A read model along a flow: what it needs to be scrubbed. null: no such read model, no view slice for it, or no such flow.
export function alongFlow(book, readModelId, flowKey, sliceId = null) {
  const rm = book.elements[readModelId];
  const slice = rm?.type === 'readModel' ? viewSliceOf(book, readModelId, sliceId) : null;
  if (!slice) return null;
  const key = keyOf(flowKey) || MAIN;
  const flow = flowsPassing(book, slice.id).find(f => f.key === key);
  if (!flow) return null;
  const { rows, leftOut } = flowEvents(book, key);
  const main = mainScenario(book, slice.id);
  // The events the read model starts from that nothing records come first, each a step of its own (a menu fills pizza by pizza)
  const before = setupOf(book, slice).map(e => ({ ...e, slice: BEFORE, setup: true }));
  // Only the events the read model reads are steps: the flow gives their order, the rest pass it by
  const read = rows.filter(ev => readBy(book, slice, ev));
  return { rm, slice, flow, events: [...before, ...read], story: rows, leftOut, props: propsOf(rm), list: Array.isArray(main?.then?.rows) };
}

// The read model after the first `step` events (before the flow, then along it): { shown, notYet, never }.
// never: the fields no event in this flow gives, which the last step says.
export function readModelAlong(book, a, step) {
  const at = (n) => readModelAt(book, { then: a.list ? { type: 'readModel', rows: [] } : {} },
    { rm: a.rm, props: a.props, entries: foldEntries(book, a.slice, a.events, n) }, n);
  // each step is looked at as it is: "last" would only add words to a field's text, and a field's own name is what is wanted
  const now = at(step), end = at(a.events.length);
  const plain = f => f.field;
  return { shown: now.shown, notYet: now.notYet.map(f => ({ field: plain(f) })), never: end.notYet.map(plain) };
}

export { propsOf, same };
