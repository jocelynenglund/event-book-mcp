// ===========================================
// EARLIER FIELDS - Commands
// SC: Mark Field Earlier — a command's field comes from an earlier event: until something maps it, it is an open question.
//     Marking it again changes nothing.
// SC: Clear Field Earlier — it is an ordinary field again (the caller supplies it).
// Like Set By System, a mark on a field and no edit to the slice's plan, so Refined stays.
// Each returns why it was refused, or null.
// ===========================================

import { appendEvent, EventTypes } from '../../core/eventStore.js';
import { projectState } from '../../core/projections.js';
import { fieldKey } from '../../core/constants.js';
import { isEarlierField } from './earlierFields.js';

const record = (type, data) => (appendEvent(type, data) ? null : 'Read only');

export function markFieldEarlier({ elementId, field, state = projectState() } = {}) {
  const el = state.elements[elementId];
  if (!el) return 'No such sticky';
  if (el.type !== 'command') return `${el.name} is not a command: only a command's field can come from an earlier event`;
  const prop = (el.properties || []).find(p => fieldKey(p.name) === fieldKey(field));
  if (!prop) return `${el.name} has no field ${field}`;
  if (isEarlierField(el, field)) return `${prop.name} is already marked as coming from an earlier event`;
  return record(EventTypes.FieldMarkedEarlier, { elementId, field: prop.name });
}

export function clearFieldEarlier({ elementId, field, state = projectState() } = {}) {
  const el = state.elements[elementId];
  if (!el) return 'No such sticky';
  if (!isEarlierField(el, field)) return `${field} is not marked as coming from an earlier event`;
  return record(EventTypes.FieldEarlierCleared, { elementId, field: el.earlierFields[fieldKey(field)].field });
}

// A list of fields as written ("^sauce, pot": parsePropertyText's entries, earlier: true on the ones with a ^) put on a command:
// those are marked now (clear: the others are not any more). Other stickies take no mark. Returns how many marks changed.
export function setEarlierFields(elementId, fields, { clear = false } = {}) {
  const el = projectState().elements[elementId];
  if (el?.type !== 'command') return 0;
  let changed = 0;
  fields.forEach(f => {
    const marked = isEarlierField(el, f.name);
    if (f.earlier && !marked) { appendEvent(EventTypes.FieldMarkedEarlier, { elementId, field: f.name }); changed++; }
    else if (clear && !f.earlier && marked) { appendEvent(EventTypes.FieldEarlierCleared, { elementId, field: f.name }); changed++; }
  });
  return changed;
}
