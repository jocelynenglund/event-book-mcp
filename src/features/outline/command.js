// ===========================================
// OUTLINE - Commands
// SC: Add Outline Properties — the properties typed while adding a step in the
// outline go on that step's command and event (a view's read model). Names
// only; a type is optional ("amount:decimal"), text otherwise.
// SC: Reoutline Slice — a slice edited from the outline, starting from how it
// is on the board: its stickies renamed, swapped, added or taken out, its
// properties brought in line with the list, its description.
// ===========================================

import { appendEvent, EventTypes } from '../../core/eventStore.js';
import { projectState } from '../../core/projections.js';
import { findSticky } from '../../core/stickyNames.js';
import { setExamples } from '../properties/command.js';
import { parsePropertyText } from '../../core/constants.js';
import { setQueryFields } from '../viewQueries/command.js';
import { isQueryField } from '../viewQueries/queryFields.js';
import { setEarlierFields } from '../earlierFields/command.js'; // feature: earlier-fields
import { isEarlierField } from '../earlierFields/earlierFields.js'; // feature: earlier-fields
import { addToSlice, removeFromSlice, describeSlice } from '../board/command.js';

// Which stickies of a step carry its properties
const carriers = ['command', 'event', 'readModel'];

const newPropertyId = i => `prop_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`;

// An element of this type with this name (any case), if the model has one
// (an event also matches the one that differs only by an "(external)" marker: core/stickyNames.js)
export function findByName(type, name, state) {
  return findSticky(type, name, state);
}

// A view's fields are its read model's: the events feeding it keep their own
export function sliceCarriers(sliceId, state) {
  const slice = state.slices[sliceId];
  const own = slice?.type === 'SV' ? ['readModel'] : carriers;
  return (slice?.elements || []).map(id => state.elements[id]).filter(el => el && own.includes(el.type));
}

export function addOutlineProperties(sliceId, text) {
  const state = projectState();
  if (!state.slices[sliceId] || !text?.trim()) return 0;
  let added = 0;
  sliceCarriers(sliceId, state).forEach(el => {
    const { parsed, known } = parsePropertyText(text, 'string', el.properties.map(p => p.name));
    setExamples(el.id, known, { element: el });
    parsed.forEach(({ name, type, items, example }, i) => appendEvent(EventTypes.PropertyAdded, {
      elementId: el.id, propertyId: newPropertyId(i), name, propertyType: type, ...(items ? { items } : {}), ...(example ? { example } : {})
    }));
    added += parsed.length;
    setQueryFields(el.id, parsePropertyText(text, 'string', []).parsed);
    setEarlierFields(el.id, parsePropertyText(text, 'string', []).parsed);   // feature: earlier-fields
  });
  return added;
}

// The fields a slice's events were drawn with (a Pad view frame's orange notes): each event of the slice, by name, gains the fields it lacks
// (a field it has already is kept as it is, never twice). `byEvent`: [{ name, fields: ["amount", "total:decimal"] }]
export const addEventProperties = (sliceId, byEvent) => addElementProperties(sliceId, 'event', byEvent);
// The same for the slice's element of any type (an automation's command keeps only the fields its own note lists)
export function addElementProperties(sliceId, type, byEvent) {
  const state = projectState();
  byEvent.forEach(({ name, fields }, n) => {
    const el = (state.slices[sliceId]?.elements || []).map(id => state.elements[id]).find(e => e?.type === type && e.name.trim().toLowerCase() === name.trim().toLowerCase());
    if (!el || !fields.length) return;
    parsePropertyText(fields.join(', '), 'string', el.properties.map(p => p.name)).parsed.forEach(({ name: field, type, items, example }, i) => appendEvent(EventTypes.PropertyAdded, {
      elementId: el.id, propertyId: newPropertyId(n * 100 + i), name: field, propertyType: type, ...(items ? { items } : {}), ...(example ? { example } : {})
    }));
  });
}

// The step's properties as one list, the way the outline shows them:
// text names bare, other types as name:type, lists as name[] or name[]{fields}, a query parameter with a ? in front
export function outlinePropertiesText(sliceId, state = projectState()) {
  const seen = new Map();
  sliceCarriers(sliceId, state).forEach(el => el.properties.forEach(p => {
    if (!seen.has(p.name.toLowerCase())) seen.set(p.name.toLowerCase(), { p, query: isQueryField(el, p.name), earlier: isEarlierField(el, p.name) });
    else { if (isQueryField(el, p.name)) seen.get(p.name.toLowerCase()).query = true; if (isEarlierField(el, p.name)) seen.get(p.name.toLowerCase()).earlier = true; }
  }));
  return [...seen.values()].map(({ p, query, earlier }) => (query ? '?' : earlier ? '^' : '') + (
    p.type === 'array' ? `${p.name}[]${p.items?.length ? `{${p.items.join(', ')}}` : ''}`
      : !p.type || p.type === 'string' ? p.name
      : `${p.name}:${p.type}`)).join(', ');
}

// Every carrier ends up with exactly the listed names: missing ones added, unlisted
// ones removed, a type written out (or a changed list's fields) updated
function syncProperties(sliceId, text) {
  sliceCarriers(sliceId, projectState()).forEach(el => setElementProperties(el.id, text));
}

// One sticky ends up with exactly the listed names (shared by every slice it's on)
export function setElementProperties(elementId, text) {
  const el = projectState().elements[elementId];
  if (!el) return 0;
  const typed = parsePropertyText(text, null, []).parsed;
  const wanted = new Map(typed.map(p => [p.name.toLowerCase(), p]));
  let changed = 0;
  el.properties.forEach(p => {
    const w = wanted.get(p.name.toLowerCase());
    if (!w) { appendEvent(EventTypes.PropertyRemoved, { elementId: el.id, propertyId: p.id }); changed++; return; }
    const type = w.type || p.type;
    const items = w.items || (type === 'array' ? p.items : null) || null;
    if (type !== p.type || (items || []).join('|') !== (p.items || []).join('|')) {
      appendEvent('PropertyUpdated', { elementId: el.id, propertyId: p.id, name: p.name, propertyType: type, items });
      changed++;
    }
  });
  changed += setExamples(el.id, [...wanted.values()].filter(w => w.example), { element: projectState().elements[elementId] });
  const have = new Set(el.properties.map(p => p.name.toLowerCase()));
  [...wanted.values()].filter(w => !have.has(w.name.toLowerCase())).forEach((w, i) => {
    appendEvent(EventTypes.PropertyAdded, {
      elementId: el.id, propertyId: newPropertyId(i), name: w.name, propertyType: w.type || w.exampleType || 'string', ...(w.items ? { items: w.items } : {}), ...(w.example ? { example: w.example } : {})
    });
    changed++;
  });
  return changed + setQueryFields(el.id, typed, { clear: true }) + setEarlierFields(el.id, typed, { clear: true });   // feature: earlier-fields
}

// fields: [{ type, elementId (what's there now, or null), value (what's typed) }]
// props: { before, after } the property lists as text; description: the new one
export function reoutlineSlice(sliceId, { fields = [], props = null, description = null } = {}) {
  const state = projectState();
  const slice = state.slices[sliceId];
  if (!slice) return;
  fields.forEach(({ type, elementId, value }) => {
    const el = elementId && state.elements[elementId];
    const name = (value || '').trim();
    if (el && !name) { removeFromSlice(sliceId, el.id); return; }
    if (!name || (el && el.name === name)) return;
    // Another sticky by that name: swap to it. Otherwise a new name for this one.
    const other = findByName(type, name, state);
    if (el && other?.id === el.id) appendEvent(EventTypes.ElementRenamed, { elementId: el.id, name });
    else if (other) { if (el) removeFromSlice(sliceId, el.id); addToSlice(sliceId, type, { elementId: other.id }); }
    else if (el) appendEvent(EventTypes.ElementRenamed, { elementId: el.id, name });
    else addToSlice(sliceId, type, { name });
  });
  if (props && props.after.trim() !== props.before.trim()) syncProperties(sliceId, props.after);
  if (description !== null && description.trim() !== (slice.description || '')) describeSlice(sliceId, description.trim());
}
