// ===========================================
// OUTLINE DESKTOP - Scenario Columns (SV: S3 Scenario as columns)
// One scenario as three columns, Given | When | Then: each sticky in it with the values it was given (only the fields it sets; the
// others are offered as "+ field" chips while this device can edit), a rejection with its reason, "nothing happens" with its reason, a
// view's query. Also its name, whether it is a must have, and how many open comments it holds.
// editable: this device can change the book here.
// ===========================================

import { draftCheck } from '../fieldExamples/draftCheck.read.js'; // feature: field-examples
import { viewThen } from '../../core/viewThen.js';
import { sliceComments } from '../comments/read.js';

const textOf = v => typeof v === 'string' ? v : JSON.stringify(v);
const isSet = v => v !== '' && v !== null && v !== undefined && !(Array.isArray(v) && !v.length);

// A sticky and the values it carries: only the fields the scenario sets (in the order given), plus the one being opened for
// filling. The rest are "addable" (a "+ field" chip each) and only when this device can edit the book.
function stickyOf(state, elementId, values = {}, { editable = false, opening = null } = {}) {
  const el = state.elements[elementId];
  if (!el) return null;
  const given = Object.entries(values || {}).filter(([, v]) => isSet(v)).map(([key, v]) => ({ key, text: textOf(v), set: true }));
  const unset = (el.properties || []).map(p => p.name).filter(n => !given.some(g => g.key === n));
  const open = opening && unset.includes(opening) ? [{ key: opening, text: '', set: false, open: true }] : [];
  return { elementId, name: el.name, values: [...given, ...open], addable: editable ? unset.filter(n => n !== opening) : [] };
}

// opening: { part: 'given'|'when'|'then', index, key } - the "+ field" chip just tapped, shown as an empty box
export function scenarioColumns(state, scenarioId, { editable = true, opening = null } = {}) {
  const scn = state.scenarios[scenarioId];
  if (!scn) return null;
  const sticky = (id, values, part, index = 0) => stickyOf(state, id, values, { editable, opening: opening && opening.part === part && Number(opening.index || 0) === index ? opening.key : null }) || { elementId: id, name: 'a sticky that was removed', values: [], addable: [] };

  const given = (scn.given || []).map((g, index) => ({ index, ...sticky(g.elementId, g.values, 'given', index) }));
  let when = { kind: 'none' };
  if (scn.when?.commandId) when = { kind: 'command', ...sticky(scn.when.commandId, scn.when.values, 'when') };
  else if (scn.when?.query) when = { kind: 'query', text: scn.when.query };

  const t = viewThen(scn.then);
  let then = { kind: 'unset' };
  if (t?.type === 'event') then = { kind: 'event', ...sticky(t.eventId, t.values, 'then') };
  else if (t?.type === 'readModel') then = { kind: 'readModel', ...sticky(t.readModelId, t.values, 'then'), rows: t.rows?.length || 0, list: Array.isArray(t.rows) };
  else if (t?.type === 'rejection') then = { kind: 'rejected', reason: t.reason || '' };
  else if (t?.type === 'nothing') then = { kind: 'nothing', reason: t.reason || '' };

  return {
    scenarioId, sliceId: scn.sliceId, name: scn.name, mustHave: !!scn.mustHave, editable: !!editable,
    ...(scn.draft && editable ? { draft: draftCheck(state, scn.id) } : {}), // feature: field-examples
    comments: sliceComments(state, scn.sliceId).threads.filter(c => c.scenarioId === scenarioId && !c.resolved).length,
    given, when, then
  };
}
