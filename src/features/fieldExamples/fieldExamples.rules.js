// ===========================================
// FIELD EXAMPLES - the happy case a slice's examples say (pure: a projected book in)
// A change (or an automation) with a command and an event, or a view with a read model and the events it reads, where some field has
// an example: Given (a change: the earlier events its command's fields come from, and its trigger; a view: the events it reads),
// When the command, Then the event (or the view). A command field mapped from an event, or marked ^ (from an earlier event), needs
// that event: with no event to supply it there is no draft.
// A field without an example of its own takes the same-named field's (any case) from the other side; with none anywhere it stays blank.
// ===========================================

import { fieldKey } from '../../core/constants.js';
import { getOrderedSlices } from '../../core/projections.js';
import { sourcesOf } from '../fieldMapping/mappings.js';
import { isEarlierField } from '../earlierFields/earlierFields.js'; // feature: earlier-fields

export const DRAFT_NAME = 'Happy case';

const fieldsOf = els => els.flatMap(e => e?.properties || []).filter(p => p.type !== 'array');
const withExample = els => fieldsOf(els).some(p => p.example);

// The value as the scenario editor would save it: a number or true/false for a field of that type, else the words
function typed(type, example) {
  if ((type === 'number' || type === 'decimal') && /^-?\d+(\.\d+)?$/.test(example)) return Number(example);
  if (type === 'boolean' && /^(true|false)$/i.test(example)) return example.toLowerCase() === 'true';
  return example;
}

// A sticky's values: each field's own example, else the one `supplied` has for its name, else the same-named field's on one of `others`
function valuesOf(el, others = [], supplied = new Map()) {
  const values = {};
  for (const p of el.properties || []) {
    if (p.type === 'array') continue;
    const key = fieldKey(p.name);
    const example = p.example || supplied.get(key) || fieldsOf(others).find(o => o.example && fieldKey(o.name) === key)?.example;
    if (example) values[p.name] = typed(p.type, example);
  }
  return values;
}

// The events before a slice in the book's order, the nearest first
function eventsBefore(state, slice) {
  const order = getOrderedSlices(state);
  const before = order.slice(0, order.findIndex(s => s.id === slice.id));
  return before.reverse().flatMap(s => stickiesOf(state, s, 'event').reverse());
}

const fieldNamed = (el, name) => (el?.properties || []).find(p => fieldKey(p.name) === fieldKey(name));

// Where a command's fields from earlier come from: { events (oldest first, then the trigger), examples (command field → the
// example its event has) }, or null when a field has no event to come from
function supplies(state, slice, command, trigger) {
  const own = new Set(stickiesOf(state, slice, 'event').map(e => e.id));
  const used = new Map(trigger ? [[trigger.id, trigger]] : []);
  const examples = new Map();
  const take = (name, event, from) => {
    used.set(event.id, event);
    const example = fieldNamed(event, from)?.example;
    if (example) examples.set(fieldKey(name), example);
  };
  const marked = [];
  for (const p of command.properties || []) {
    const sources = sourcesOf(state, command, p.name);
    const from = sources.filter(s => state.elements[s.elementId]?.type === 'event' && !own.has(s.elementId));
    const source = from.find(s => used.has(s.elementId)) || from[0];
    if (source) take(p.name, state.elements[source.elementId], source.field ?? p.name);
    else if (!sources.length && isEarlierField(command, p.name)) marked.push(p.name); // feature: earlier-fields
  }
  const earlier = marked.length || used.size ? eventsBefore(state, slice) : [];
  for (const name of marked) {
    const event = [...used.values()].find(e => fieldNamed(e, name)) || earlier.find(e => !own.has(e.id) && fieldNamed(e, name));
    if (!event) return null;
    take(name, event, name);
  }
  const age = e => (e === trigger ? -1 : earlier.indexOf(e));
  return { events: [...used.values()].sort((a, b) => (a === trigger) - (b === trigger) || age(b) - age(a)), examples };
}

// The events that wake a slice's automation (its processor, on this half or the other)
function triggersOf(state, slice) {
  const ids = [...slice.elements, ...(state.slices[slice.pairWith]?.elements || [])];
  return state.connections.filter(c => c.relation === 'trigger' && ids.includes(c.to) && state.elements[c.from]?.type === 'event').map(c => state.elements[c.from]);
}

const stickiesOf = (state, slice, type) => slice.elements.map(id => state.elements[id]).filter(e => e?.type === type);

// What a slice's draft is made from: its stickies with fields, or null when it can't have one
function parts(state, slice) {
  const events = stickiesOf(state, slice, 'event');
  if (slice.type === 'SV') {
    const view = stickiesOf(state, slice, 'readModel')[0];
    return view && events.length ? { view, events } : null;
  }
  const command = stickiesOf(state, slice, 'command')[0];
  const event = events.find(e => !e.flowId || e.flowId === 'main') || events[0];
  return command && event ? { command, event, trigger: triggersOf(state, slice)[0] || null } : null;
}

// The draft a slice's examples say: { given: [{ elementId, values }], when: { commandId, values } | null, then }, or null
export function draftOf(state, sliceId) {
  const slice = state.slices[sliceId];
  const p = slice && parts(state, slice);
  if (!p) return null;
  if (p.view) {
    if (!withExample([p.view, ...p.events])) return null;
    const values = valuesOf(p.view, p.events), list = !!(p.view.list || p.view.todo) && Object.keys(values).length > 0;
    return {
      type: 'SV', given: p.events.map(e => ({ elementId: e.id, values: valuesOf(e) })), when: null,
      then: { type: 'readModel', readModelId: p.view.id, values: list ? {} : values, ...(list ? { rows: [values] } : {}) }
    };
  }
  if (!withExample([p.command, p.event])) return null;
  const from = supplies(state, slice, p.command, p.trigger);
  if (!from) return null;
  return {
    type: 'SC', given: from.events.map(e => ({ elementId: e.id, values: valuesOf(e) })),
    when: { commandId: p.command.id, values: valuesOf(p.command, [p.event], from.examples) },
    then: { type: 'event', eventId: p.event.id, values: valuesOf(p.event, [p.command], from.examples) }
  };
}

// What a slice's draft would say, as one string: it changes when the draft does
export function draftSource(state, sliceId) {
  const draft = draftOf(state, sliceId);
  return draft ? JSON.stringify(draft) : '';
}

// The example a field of this name already has, earliest in the book (a sticky's own first): what an empty value's box suggests
export function exampleSuggestion(state, elementId, name) {
  const key = fieldKey(name);
  const inOrder = state.sliceOrder.flatMap(id => state.slices[id]?.elements || []);
  for (const id of [elementId, ...inOrder]) {
    const hit = state.elements[id]?.properties.find(p => p.example && fieldKey(p.name) === key);
    if (hit) return hit.example;
  }
  return null;
}
