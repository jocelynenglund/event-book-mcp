// TWIN STICKIES - Shared pure rules
// A book never keeps two stickies of one type and one name (core/stickyNames.js is how the book decides they are one). A book that
// already has two (an older one, or one made before that rule) shows them as one completeness gap, "Two stickies are both called
// ‹Name›", with the fix "Merge them" (merge|<keep>|<twin>). The keeper is the one that is a trigger (it wakes an
// automation), else the most used (slices, links, scenarios), else the first made.
import { stickyKey, hasExternalMark } from '../../core/stickyNames.js';

export const FIX_LABEL = 'Merge them';
export const fixId = (keepId, twinId) => `merge|${keepId}|${twinId}`;

const memo = new WeakMap();

// How much of the book rests on a sticky
function use(state, el) {
  const slices = Object.values(state.slices).filter(s => s.elements.includes(el.id)).length;
  const links = state.connections.filter(c => c.from === el.id || c.to === el.id).length;
  const scenarios = Object.values(state.scenarios).filter(s => (s.given || []).some(g => g.elementId === el.id) || s.when?.commandId === el.id || s.then?.eventId === el.id || s.then?.readModelId === el.id).length;
  const wakes = state.connections.some(c => c.from === el.id && c.relation === 'trigger');
  return { wakes, total: slices + links + scenarios };
}

// The one to keep of stickies that are one: the trigger, else the most used, else the first made (the members come in the order made)
export function keeperOf(state, members) {
  const used = new Map(members.map(el => [el.id, use(state, el)]));
  return members.reduce((best, el) => {
    const a = used.get(el.id), b = used.get(best.id);
    return (a.wakes && !b.wakes) || (a.wakes === b.wakes && a.total > b.total) ? el : best;
  }, members[0]);
}

// The twins of the book: [{ keep, twin }], one per sticky that is a second one of its type and name. Stickies in no slice (their slices
// were deleted) are not counted: nothing draws them.
export function twinsOf(state) {
  if (memo.has(state)) return memo.get(state);
  const groups = new Map();
  Object.values(state.elements).filter(el => !el.orphaned).forEach(el => {
    const key = `${el.type}|${stickyKey(el.type, el.name)}`;
    if (stickyKey(el.type, el.name)) groups.set(key, [...(groups.get(key) || []), el]);
  });
  const out = [...groups.values()].filter(g => g.length > 1).flatMap(g => {
    const keep = keeperOf(state, g);
    return g.filter(el => el.id !== keep.id).map(twin => ({ keep, twin }));
  });
  memo.set(state, out);
  return out;
}

// The name as the book shows it ("Gateway Charge Settled (external)" for an external event)
export const shownName = el => (el.external && !hasExternalMark(el.name) ? `${el.name.trim()} (external)` : el.name.trim());

export const gapWords = keep => `Two stickies are both called ${shownName(keep)}`;

// The completeness gap (called by fieldSources/rules.js once per slice with its own gap function): on the first slice that holds either
export function twinsGap(state, slice, gap, seen) {
  twinsOf(state).forEach(({ keep, twin }) => {
    if (seen.has(twin.id) || !(slice.elements.includes(twin.id) || slice.elements.includes(keep.id))) return;
    const first = state.sliceOrder.map(id => state.slices[id]).find(s => s && !s.built && (s.elements.includes(twin.id) || s.elements.includes(keep.id)));
    if (first?.id !== slice.id) return;
    seen.add(twin.id);
    gap(twin, '(the event)', gapWords(keep), FIX_LABEL, 'twin', { refs: [keep], fixes: [{ id: fixId(keep.id, twin.id), kind: 'merge', label: FIX_LABEL }] });
  });
}
