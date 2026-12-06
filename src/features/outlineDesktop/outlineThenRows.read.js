// ===========================================
// OUTLINE DESKTOP - Outline Then Rows (SV: a list view's rows in a scenario's Then)
// When a scenario's Then is a list view with example rows: the field names (the keys the rows carry, in the order they come,
// hidden ids left out as elsewhere), one line per row with its values (the first MAX_ROWS), and how many more there are.
// No rows: nothing in fields or rows ("shows nothing"). Not a list Then: null.
// ===========================================

import { viewThen } from '../../core/viewThen.js';
import { scenarioLines } from '../scenarios/scenarioLines.read.js';

const MAX_ROWS = 8;

export function outlineThenRows(state, scenarioId) {
  const scn = state.scenarios[scenarioId];
  const then = scn && viewThen(scn.then);
  if (!then || then.type !== 'readModel' || !Array.isArray(then.rows)) return null;
  const table = scenarioLines(state, scn).lines.at(-1)?.body?.table || { columns: [], rows: [] };
  const lines = table.rows.map(cells => Object.fromEntries(table.columns.map((c, i) => [c, cells[i]?.text ?? ''])));
  return { fields: table.columns, rows: lines.slice(0, MAX_ROWS), more: Math.max(0, lines.length - MAX_ROWS) };
}
