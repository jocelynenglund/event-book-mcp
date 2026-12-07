// FACT GAPS - The rules (pure). A gap in a fact book is an open point on a slice ("a step is missing here") or on one field of one of its
// stickies ("this field has no source yet"), with a short note. It is open until somebody fills it (with what was missing, or just marked done).
// Numbered G1, G2… per book, in the order they were marked: that is how an agent names one.

import { fieldKey } from '../../core/constants.js';
import { sliceTitle } from '../../core/projections.js';

export const WHOLE_SLICE = '(the slice)';
const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim();
export const isFactBook = state => state.kind !== 'literature' && state.bookKind !== 'literature';

// Every gap of the book, open and closed, with the slice it is on, in the order they were marked
export function allFactGaps(state) {
  return state.sliceOrder.map(id => state.slices[id]).filter(Boolean)
    .flatMap(slice => (slice.factGaps || []).map(g => ({ ...g, sliceId: slice.id })))
    .sort((a, b) => (a.n || 0) - (b.n || 0));
}
export const openFactGaps = (state, sliceId = null) => allFactGaps(state).filter(g => !g.closed && (!sliceId || g.sliceId === sliceId));
export const gapLabel = g => `G${g.n}`;

// Where a gap is: "Place Order · orderId" or the slice alone
export function gapWhere(state, g) {
  const slice = state.slices[g.sliceId];
  const el = g.elementId ? state.elements[g.elementId] : null;
  return el && g.field ? `${el.name} · ${g.field}` : slice ? sliceTitle(slice, state) : '';
}

// The sticky + field a gap is on: `sticky` is optional when one sticky of the slice carries the field
function target(state, slice, { sticky, field }) {
  const name = clean(field);
  if (!name) return { elementId: null, field: null };
  const els = slice.elements.map(id => state.elements[id]).filter(Boolean);
  const named = sticky ? els.filter(e => clean(e.name).toLowerCase() === clean(sticky).toLowerCase()) : els;
  if (sticky && !named.length) return { refused: `${sliceTitle(slice, state)} has no sticky "${sticky}" (it has ${els.map(e => e.name).join(', ') || 'none'})` };
  const hits = named.filter(e => (e.properties || []).some(p => fieldKey(p.name) === fieldKey(name)));
  if (!hits.length) return { refused: `${sticky ? named[0].name : sliceTitle(slice, state)} has no field "${name}"` };
  if (hits.length > 1) return { refused: `Both ${hits.map(e => e.name).join(' and ')} carry ${name}: say which sticky` };
  const prop = hits[0].properties.find(p => fieldKey(p.name) === fieldKey(name));
  return { elementId: hits[0].id, field: prop.name };
}

// Mark a gap: → { event: { gapId, n, sliceId, elementId, field, question, by } } or { refused }
export function decideMarkGap(state, { sliceId, sticky = null, field = null, note, by = null, gapId }) {
  if (!isFactBook(state)) return { refused: 'This is for fact books: a literature book asks for a line with add_gap and its point' };
  const slice = state.slices[sliceId];
  if (!slice) return { refused: 'No such slice' };
  const question = clean(note);
  if (!question) return { refused: 'Say what is missing: a few words' };
  const where = target(state, slice, { sticky, field });
  if (where.refused) return { refused: where.refused };
  const n = allFactGaps(state).reduce((m, g) => Math.max(m, g.n || 0), 0) + 1;
  return { event: { gapId, n, sliceId, elementId: where.elementId, field: where.field, question, by: by || null } };
}

// A gap by its id, or its number ("G3", "3")
export function findFactGap(state, ref) {
  const key = clean(ref);
  const n = /^g?(\d+)$/i.exec(key)?.[1];
  return allFactGaps(state).find(g => g.id === key || (n && g.n === Number(n))) || null;
}

// Fill a gap: → { event: { gapId, sliceId, by, text } } or { refused }
export function decideFillGap(state, { gap, text = '', by = null }) {
  const g = findFactGap(state, gap);
  if (!g) return { refused: `No gap "${clean(gap)}"` };
  if (g.closed) return { refused: `${gapLabel(g)} is filled already` };
  return { event: { gapId: g.id, sliceId: g.sliceId, by: by || null, text: clean(text) } };
}
