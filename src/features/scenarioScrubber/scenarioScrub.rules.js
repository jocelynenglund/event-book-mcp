// ===========================================
// SCENARIO SCRUBBER - Rules: what a view scenario's Given events give its read model, event by event (feature: scenario-scrubber)
// Where a field comes from is the book's own notion (fieldMapping/mappings.js, which the completeness check and the field trace
// share): the sources it is mapped from (a field of an event, or a whole event), else a field of the same name on an event
// (names match without regard to case, [] and ?). Nothing here writes: looking only.
// ===========================================

import { fieldKey } from '../../core/constants.js';
import { viewThen } from '../../core/viewThen.js';
import { sourcesOf, itemField, isList } from '../fieldMapping/mappings.js';
import { isQueryField } from '../viewQueries/queryFields.js';
import { filled } from '../scenarios/scenarioLines.read.js';

export const same = (a, b) => fieldKey(a) === fieldKey(b);
const valueOf = (values, name) => { const k = Object.keys(values || {}).find(key => same(key, name)); return k === undefined ? undefined : values[k]; };
const filledValues = values => Object.fromEntries(Object.entries(values || {}).filter(([, v]) => filled(v)));
const carries = (el, name) => (el?.properties || []).some(p => same(p.name, name));
const bare = name => String(name).replace(/\s*\[\s*\]$/, '');

// A value as people read it: text as it is, a list as [a, b], a row of several fields as {k: v}
export function valueText(v) {
  if (Array.isArray(v)) return `[${v.map(valueText).join(', ')}]`;
  if (v && typeof v === 'object') {
    const entries = Object.entries(v).filter(([, x]) => filled(x));
    return entries.length === 1 ? valueText(entries[0][1]) : `{${entries.map(([k, x]) => `${k}: ${valueText(x)}`).join(', ')}}`;
  }
  return String(v);
}
// An event with its values: "Order placed {orderId: o1, total: 12}"
export const eventText = (name, values) => {
  const entries = Object.entries(filledValues(values));
  return entries.length ? `${name} {${entries.map(([k, v]) => `${k}: ${valueText(v)}`).join(', ')}}` : name;
};

// What one Given event gives one field of the read model: { whole: values } (a whole event, one row of a list), { value } or null
function givenBy(book, rm, prop, event, values) {
  const mapped = sourcesOf(book, rm, prop.name).filter(s => s.elementId === event.id);
  const whole = mapped.find(s => s.whole);
  if (whole) return { whole: filledValues(values) };
  const named = mapped.find(s => s.field != null)?.field ?? (!sourcesOf(book, rm, prop.name).length && carries(event, prop.name) ? prop.name : null);
  if (named != null) { const v = valueOf(values, named); return filled(v) ? { value: v } : null; }
  // a list's item fields mapped to this event's fields ("products[].frameId")
  if (isList(prop) && prop.items?.length) {
    const row = {};
    prop.items.forEach(item => { const s = sourcesOf(book, rm, itemField(prop, item)).find(x => x.elementId === event.id && x.field != null); if (s) { const v = valueOf(values, s.field); if (filled(v)) row[item] = v; } });
    if (Object.keys(row).length) return { whole: row };
  }
  return null;
}

// The read model's fields as the first `step` Given events give them: Map field name → value (a list: its rows)
function fold(book, rm, props, entries, step) {
  const got = new Map();
  entries.slice(0, step).forEach(({ event, values }) => props.forEach(prop => {
    const g = givenBy(book, rm, prop, event, values);
    if (!g) return;
    if (isList(prop)) {
      const rows = got.get(prop.name) || [];
      if (g.whole) rows.push(g.whole); else if (Array.isArray(g.value)) rows.push(...g.value); else rows.push(g.value);
      got.set(prop.name, rows);
    } else got.set(prop.name, g.whole ?? g.value);
  }));
  return got;
}

// What a scenario scrubs: its Given events that are still on the board, and the read model they feed. null: no view scenario, or no read model
// A read model's fields the events can feed (its query fields are not)
export const propsOf = rm => (rm.properties || []).filter(p => p.name && !isQueryField(rm, p.name));

export function scrubbed(book, scn) {
  if (!scn || scn.type !== 'SV') return null;
  const slice = book.slices[scn.sliceId];
  const rm = book.elements[scn.then?.readModelId] || (slice?.elements || []).map(id => book.elements[id]).find(e => e?.type === 'readModel');
  if (!rm) return null;
  const entries = (scn.given || []).filter(g => book.elements[g.elementId]).map(g => ({ event: book.elements[g.elementId], values: g.values || {} }));
  return { rm, entries, props: propsOf(rm) };
}

// The read model after `step` events: { shown: [{field, text}], notYet: [{field, text}], differs: [{field, then, events, text}] }
// Differences are worked out at the last step only.
export function readModelAt(book, scn, { rm, entries, props }, step) {
  const last = step >= entries.length;
  const then = viewThen(scn.then);
  const label = p => bare(p.name);
  // A list view: its example rows are the rows the events make, one per event that gives anything
  if (Array.isArray(then?.rows)) {
    const rows = entries.slice(0, step).map(({ event, values }) => {
      const row = {};
      props.forEach(p => { const g = givenBy(book, rm, p, event, values); if (g) Object.assign(row, g.whole ?? { [label(p)]: g.value }); });
      return row;
    }).filter(r => Object.keys(r).length);
    const fed = new Set(entries.slice(0, step).flatMap(({ event, values }) => props.filter(p => givenBy(book, rm, p, event, values)).map(p => p.name)));
    // Each row in the read model's own field order (then any other fields), so a Then that writes a row's fields in
    // another order than the event still matches, and every row reads the same way
    const inOrder = row => {
      const keys = Object.keys(row);
      const ordered = props.map(p => keys.find(k => same(k, p.name))).filter(k => k !== undefined);
      return Object.fromEntries([...ordered, ...keys.filter(k => !ordered.includes(k)).sort()].map(k => [k, row[k]]));
    };
    const ours = rows.map(inOrder), theirs = then.rows.map(r => inOrder(filledValues(r)));
    const text = valueText(ours), expected = valueText(theirs);
    return {
      shown: ours.map((row, i) => ({ field: `row ${i + 1}`, text: valueText(row) })),
      notYet: props.filter(p => !fed.has(p.name)).map(p => ({ field: label(p), text: last ? `${label(p)} (no event gives it)` : label(p) })),
      differs: last && rows.length !== undefined && text !== expected ? [{ field: 'rows', then: expected, events: text, text: `rows: the Then says ${expected}, the events give ${text}` }] : []
    };
  }
  const got = fold(book, rm, props, entries, step);
  const shown = props.filter(p => got.has(p.name)).map(p => ({ field: label(p), text: valueText(got.get(p.name)) }));
  const notYet = props.filter(p => !got.has(p.name)).map(p => ({ field: label(p), text: last ? `${label(p)} (no event gives it)` : label(p) }));
  const differs = [];
  if (last && then?.type === 'readModel') props.forEach(p => {
    const said = valueOf(then.values, p.name);
    if (!filled(said)) return;
    const thenText = valueText(said);
    const eventsText = got.has(p.name) ? valueText(got.get(p.name)) : null;
    if (eventsText === thenText) return;
    differs.push({ field: label(p), then: thenText, events: eventsText, text: `${label(p)}: the Then says ${thenText}, ${eventsText === null ? 'no event gives it' : `the events give ${eventsText}`}` });
  });
  return { shown, notYet, differs };
}
