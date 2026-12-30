// ===========================================
// PROPERTIES - Commands
// SC: Add Property — a field on a sticky (the property sheet; the outline adds them its own way).
// A sticky in a refined slice takes refined (and built) back from every slice it sits in (see sliceRefined).
// ===========================================

import { appendEvent, EventTypes } from '../../core/eventStore.js';

const newPropertyId = () => 'prop_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);

export function addProperty(elementId, name, propertyType = 'string', items = null, example = null) {
  const propertyId = newPropertyId();
  appendEvent(EventTypes.PropertyAdded, { elementId, propertyId, name, propertyType, ...(items ? { items } : {}), ...(example ? { example } : {}) });
  return propertyId;
}

// SC: Remove Property — a field taken off a sticky
export function removeProperty(elementId, propertyId) {
  return appendEvent(EventTypes.PropertyRemoved, { elementId, propertyId });
}

// SC: Update Property — a field renamed, retyped, or given (or rid of) its item fields or its example
// (example: undefined keeps the one there is, '' takes it away)
export function updateProperty(elementId, propertyId, { name, propertyType = 'string', items = null, example }) {
  return appendEvent('PropertyUpdated', { elementId, propertyId, name, propertyType, items: items && items.length ? items : null, ...(example !== undefined ? { example } : {}) });
}

// The examples typed for fields a sticky already has ([{ name, example }], any case): set where they differ.
// onlyMissing: a field that has an example keeps it (an import). -> the number of fields changed
export function setExamples(elementId, typed, { element, onlyMissing = false } = {}) {
  let changed = 0;
  for (const { name, example } of typed || []) {
    const p = element?.properties.find(x => x.name.toLowerCase() === name.toLowerCase());
    if (!p || !example || p.type === 'array' || p.example === example || (onlyMissing && p.example)) continue;
    updateProperty(elementId, p.id, { name: p.name, propertyType: p.type, items: p.items, example });
    changed++;
  }
  return changed;
}
