// ===========================================
// TWIN STICKIES - Command: Merge Twin Stickies
// SC: Merge Twin Stickies — two stickies of one type and one name become one: the keeper takes the twin's place everywhere (every slice that drew
//     it, its links to and from other stickies, the Given / When / Then of scenarios, the fields that come from it, the update roles of a to-do
//     list), gains the fields the twin had and it lacked (and its marks: external, stored elsewhere, published, to-do, list, flow), and the twin is
//     removed. One action: one undo.
// Refused (returns why, records nothing): a sticky that is gone, one of another type, or the sticky itself. Used through the fix list
// (fixes.command.js: merge|<keeper>|<twin>) and apply_fix.
// ===========================================

import { appendEvent, EventTypes } from '../../core/eventStore.js';
import { fieldKey } from '../../core/constants.js';
import { hasExternalMark } from '../../core/stickyNames.js';
import { addProperty } from '../properties/command.js';

const sameField = (a, b) => fieldKey(a ?? '') === fieldKey(b ?? '');
const swap = (id, twinId, keepId) => (id === twinId ? keepId : id);

// plan(state, keepId, twinId) → why it can't, or { touches: the slices it changes, go() → null }  (the shape fixes.command.js plans have)
export function mergeTwinsPlan(state, keepId, twinId) {
  const keep = state.elements[keepId], twin = state.elements[twinId];
  if (!keep || !twin) return 'No such sticky';
  if (keepId === twinId) return 'That is one sticky, not two';
  if (keep.type !== twin.type) return `${twin.name} is a ${twin.type} and ${keep.name} is a ${keep.type}: only stickies of one type merge`;
  const scenarios = Object.values(state.scenarios).filter(s => (s.given || []).some(g => g.elementId === twinId) || s.when?.commandId === twinId || s.then?.eventId === twinId || s.then?.readModelId === twinId);
  const slices = Object.values(state.slices).filter(s => s.elements.includes(twinId) || s.elements.includes(keepId));
  const touches = [...new Set([...slices.map(s => s.id), ...scenarios.map(s => s.sliceId)])];
  return { touches, go: () => { merge(state, keep, twin, scenarios); return null; } };
}

function merge(state, keep, twin, scenarios) {
  const keepId = keep.id, twinId = twin.id;

  // What the twin has that the keeper lacks: its fields (with their marks and where they come from), its marks
  (twin.properties || []).filter(p => !(keep.properties || []).some(k => sameField(k.name, p.name))).forEach(p => {
    const id = addProperty(keepId, p.name, p.type || 'string', p.items || null, p.example);
    if (p.generated) appendEvent(EventTypes.PropertyGeneratedSet, { elementId: keepId, propertyId: id, generated: true });
  });
  Object.values(twin.setBySystem || {}).filter(s => !keep.setBySystem?.[fieldKey(s.field)]).forEach(s => appendEvent(EventTypes.FieldSetBySystem, { elementId: keepId, field: s.field, how: s.how }));
  Object.values(twin.mappings || {}).filter(m => !keep.mappings?.[fieldKey(m.field)]).forEach(m => m.sources.forEach(src => appendEvent(EventTypes.FieldSourceAdded, { elementId: keepId, field: m.field, from: { elementId: swap(src.elementId, twinId, keepId), field: src.field } })));
  if ((twin.external || hasExternalMark(twin.name)) && !keep.external) appendEvent(EventTypes.ElementExternalSet, { elementId: keepId, external: true });
  if (twin.storage && !keep.storage) appendEvent(EventTypes.ElementStorageSet, { elementId: keepId, kind: twin.storage.kind, ...(twin.storage.name ? { name: twin.storage.name } : {}) }); // feature: stored-elsewhere
  if (twin.published && !keep.published) appendEvent(EventTypes.ElementPublishedSet, { elementId: keepId, published: true, to: twin.to || [] });
  if (twin.todo && !keep.todo) appendEvent(EventTypes.ElementTodoSet, { elementId: keepId, todo: true });
  if (twin.list && !keep.list) appendEvent(EventTypes.ElementListSet, { elementId: keepId, list: true });
  if (twin.flowId && !keep.flowId) appendEvent(EventTypes.ElementFlowSet, { elementId: keepId, flowId: twin.flowId });

  // Every slice that drew the twin draws the keeper
  Object.values(state.slices).filter(s => s.elements.includes(twinId)).forEach(s => {
    if (!s.elements.includes(keepId)) appendEvent(EventTypes.SliceElementAdded, { sliceId: s.id, elementId: keepId, position: 'end' });
    appendEvent(EventTypes.SliceElementRemoved, { sliceId: s.id, elementId: twinId });
  });

  // Its links, to and from every other sticky (a link the keeper has already stays as it is)
  state.connections.filter(c => c.from === twinId || c.to === twinId).forEach(c => {
    appendEvent(EventTypes.ConnectionRemoved, { fromId: c.from, toId: c.to, relation: c.relation });
    const from = swap(c.from, twinId, keepId), to = swap(c.to, twinId, keepId);
    if (from !== to && !state.connections.some(o => o.from === from && o.to === to && o.relation === c.relation)) appendEvent(EventTypes.ProducerSet, { fromId: from, toId: to, relation: c.relation });
  });

  // The fields of other stickies that come from it
  Object.values(state.elements).filter(el => el.id !== twinId).forEach(el => Object.values(el.mappings || {}).forEach(m => m.sources.filter(s => s.elementId === twinId).forEach(s => {
    appendEvent(EventTypes.FieldSourceRemoved, { elementId: el.id, field: m.field, from: { elementId: twinId, field: s.field } });
    if (el.id !== keepId && el.id !== twinId && !m.sources.some(o => o.elementId === keepId && sameField(o.field, s.field))) appendEvent(EventTypes.FieldSourceAdded, { elementId: el.id, field: m.field, from: { elementId: keepId, field: s.field } });
  })));

  // Scenarios: their Given, When and Then
  scenarios.forEach(s => {
    if ((s.given || []).some(g => g.elementId === twinId)) appendEvent(EventTypes.GivenSet, { scenarioId: s.id, events: s.given.map(g => ({ ...g, elementId: swap(g.elementId, twinId, keepId) })) , ...(s.draft ? { draft: true } : {}) }); // feature: field-examples
    if (s.when?.commandId === twinId) appendEvent(EventTypes.WhenSet, { scenarioId: s.id, commandId: keepId, values: s.when.values , ...(s.draft ? { draft: true } : {}) }); // feature: field-examples
    if (s.then?.eventId === twinId) appendEvent(EventTypes.ThenEventSet, { scenarioId: s.id, eventId: keepId, values: s.then.values , ...(s.draft ? { draft: true } : {}) }); // feature: field-examples
    if (s.then?.readModelId === twinId) appendEvent(EventTypes.ThenReadModelSet, { scenarioId: s.id, readModelId: keepId, values: s.then.values, ...(s.then.rows ? { rows: s.then.rows } : {}) , ...(s.draft ? { draft: true } : {}) }); // feature: field-examples
  });

  // A to-do list's update roles ("event>read model")
  Object.entries(state.updateRoles || {}).filter(([key]) => key.split('>').includes(twinId)).forEach(([key, role]) => {
    const [eventId, readModelId] = key.split('>').map(id => swap(id, twinId, keepId));
    appendEvent(EventTypes.UpdateRoleSet, { eventId, readModelId, role });
  });

  appendEvent(EventTypes.ElementDeleted, { elementId: twinId });
}
