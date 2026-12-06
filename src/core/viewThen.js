// ===========================================
// CORE - View Then (what a view scenario's Then really holds)
// A plan stores a list view's example rows as `rows`. A build book (imported from Given/When/Then test exports) stores the
// expected view value as one field `shows`: the JSON text of an array of objects (a list), of one object (a record), or any
// other text. This reads both the same way: { rows } for a list (also when empty), { values } for a record (its fields, with
// the other values kept), the Then unchanged for anything else (scalars stay one value).
// ===========================================

const plainObject = v => v && typeof v === 'object' && !Array.isArray(v);

function parsed(v) {
  if (typeof v !== 'string') return v;
  const t = v.trim();
  if (!/^[[{]/.test(t)) return undefined;
  try { return JSON.parse(t); } catch { return undefined; }
}

export function viewThen(then) {
  if (!then || then.type !== 'readModel' || Array.isArray(then.rows) || !then.values || !('shows' in then.values)) return then;
  const { shows, ...rest } = then.values;
  const v = parsed(shows);
  if (Array.isArray(v) && v.every(plainObject)) return { ...then, values: rest, rows: v };
  if (plainObject(v)) return { ...then, values: { ...v, ...rest } };
  return then;
}
