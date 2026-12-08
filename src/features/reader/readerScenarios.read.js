// ===========================================
// READER - Reader Scenarios (SV, a list)
// The right page: each scenario of the slice, must haves first, as the book tells it: its name, what is given (none: an empty list, the page says
// "nothing yet"), what happens (a command with its values, or a query), and what comes of it: an event with its values, a refusal as
// "Refused: <reason>", a list view's rows as a small table (a build book's `shows` text too: core/viewThen.js), a view with no list as its values.
// Its running head, at the top of the page like a printed book's: the chapter ("Chapter 2 · Joining a household"; null for a slice in no chapter).
// A slice with no scenario: no items.
// -> { runningHead | null, items: [{ name, given: [{ name, values }], when: { name, values } | null, then: { kind: 'event' | 'view' | 'refused' | 'nothing' | 'none', name?, values?, text?, columns?, rows? } }] }
// ===========================================

import { getScenariosForSlice } from '../../core/projections.js';
import { scenarioLines } from '../scenarios/scenarioLines.read.js';
import { readerSlice, readerChapterLine } from './reader.rules.js';

// "size "footlong", count 1" -> `size footlong, count 1`
const unquote = t => (/^".*"$/.test(t) ? t.slice(1, -1) : t);
const valuesText = values => (values || []).map(v => `${v.key} ${unquote(v.text)}`).join(', ');

export function readerScenarios(state, asked = null) {
  const slice = readerSlice(state, asked);
  if (!slice) return { runningHead: null, items: [] };
  const items = [...getScenariosForSlice(slice.id, state)].sort((a, b) => !!b.mustHave - !!a.mustHave).map(scn => {
    const lines = scenarioLines(state, scn).lines;
    const given = lines.filter(l => l.kw !== 'When' && l.kw !== 'Q' && l.kw !== 'Then' && l.body.ref).map(l => ({ name: l.body.ref.name, values: valuesText(l.body.ref.values) }));
    const whenLine = lines.find(l => l.kw === 'When' || l.kw === 'Q');
    const when = !whenLine ? null : whenLine.body.query ? { name: whenLine.body.query, values: '' } : { name: whenLine.body.ref.name, values: valuesText(whenLine.body.ref.values) };
    const body = lines.at(-1).body;
    const then = body.rejected !== undefined ? { kind: 'refused', text: body.rejected ? `Refused: ${body.rejected}` : 'Refused' }
      : body.nothing !== undefined ? { kind: 'nothing', text: body.nothing ? `Nothing happens: ${body.nothing}` : 'Nothing happens' }
      : body.table ? { kind: 'view', name: body.ref.name, columns: body.table.columns, rows: body.table.rows.map(r => r.map(c => (c ? unquote(c.text) : ''))) }
      : body.ref ? { kind: body.ref.type === 'readModel' ? 'view' : 'event', name: body.ref.name, values: valuesText(body.ref.values) }
      : { kind: 'none' };
    return { name: scn.name, given, when, then };
  });
  return { runningHead: readerChapterLine(state, slice), items };
}
