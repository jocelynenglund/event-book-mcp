// PROPERTIES - Property Edit Form (SV): the property being edited, as its form fills in (null: none, or gone).
// system: how it is set by the system (FieldSetBySystem: no source in the model on purpose), or null
// query: it is a query parameter (FieldMarkedQuery), and canQuery: only a read model's field can be one
// earlier: a command's field marked as coming from an earlier event (FieldMarkedEarlier), canEarlier: only a command's field can be
// from: the field it comes from (FieldMapped), { elementId, sticky, field, text }, or null
import { fieldKey } from '../../core/constants.js';
import { mappingOf } from '../fieldMapping/mappings.js';
import { isQueryField } from '../viewQueries/queryFields.js';
import { isEarlierField } from '../earlierFields/earlierFields.js'; // feature: earlier-fields

export function propertyEditForm(book, elementId, propertyId) {
  const p = book.elements[elementId]?.properties.find(x => x.id === propertyId);
  if (!p) return null;
  const type = p.type || 'string';
  return { id: p.id, name: p.name, type, ...(p.example ? { example: p.example } : {}), items: p.items || [], itemsText: (p.items || []).join(', '), isArray: type === 'array', generated: !!p.generated,
    query: isQueryField(book.elements[elementId], p.name), canQuery: book.elements[elementId].type === 'readModel',
    earlier: isEarlierField(book.elements[elementId], p.name), canEarlier: book.elements[elementId].type === 'command',   // feature: earlier-fields
    system: book.elements[elementId].setBySystem?.[fieldKey(p.name)]?.how || null,
    from: mappingOf(book, book.elements[elementId], p.name)?.from || null };
}
