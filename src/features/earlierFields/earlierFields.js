// ===========================================
// EARLIER FIELDS - A command's field marked "comes from an earlier event"
// Written ^sauce in a field list (like ?name marks a read model's query parameter). On a command with no screen the
// caller is trusted to supply its fields, so nothing asks where they come from; this mark says "an earlier event made it",
// and the information completeness check asks which one until something maps it (fieldSources/rules.js).
// ===========================================

import { fieldKey } from '../../core/constants.js';

export const isEarlierField = (el, name) => !!el?.earlierFields?.[fieldKey(name)];

// The names of a command's fields marked as coming from an earlier event, in the order it lists its fields
export const earlierFieldsOf = el => (el?.properties || []).filter(p => isEarlierField(el, p.name)).map(p => p.name);
