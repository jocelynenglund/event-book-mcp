// ===========================================
// SLICE CONNECTIONS - Slice Connections (SV): which slices a slice is connected to, by the events between them
// A change (or an automation) PRODUCES the events on it; a view READS the events on it and an automation is WOKEN by its trigger events.
// Two slices are connected when one produces an event the other reads or is woken by: the same event, or another sticky of its name
// (a Translate or external event kept once per chapter), wherever they sit. Also: an automation is connected to the view slice it reads
// and to the slice of the command it sends. The relation is two-way: a change lights the views it feeds, a view the changes feeding it.
// book: the replayed book. -> { [sliceId]: [connected sliceIds, in timeline order] }: every slice has an entry, [] when nothing is
// connected (feature: slice-connections, see README.md)
// ===========================================

import { stickyKey } from '../../core/stickyNames.js';
import { processorReads, processorTriggers } from '../board/processorReads.js';

// Worked out once per replayed book: every draw of the board, outline and slice page asks for it (the state is read, not changed)
const remembered = new WeakMap();
export function sliceConnections(book) {
  let map = remembered.get(book);
  if (!map) remembered.set(book, map = connectionsOf(book));
  return map;
}

function connectionsOf(book) {
  const slices = book.sliceOrder.map(id => book.slices[id]).filter(Boolean);
  const el = id => book.elements[id];
  const key = id => stickyKey('event', el(id).name);
  const eventIds = s => s.elements.filter(id => el(id)?.type === 'event' && !el(id).orphaned);
  const processors = s => s.elements.filter(id => el(id)?.type === 'processor');

  // the book's connections by what they point at / start from, so each slice finds its own without scanning them all
  const consumers = new Map(), invokes = new Map(), slicesOf = new Map();
  book.connections.forEach(c => {
    if (c.relation === 'consumer' && el(c.from)?.type === 'event') (consumers.get(c.to) || consumers.set(c.to, []).get(c.to)).push(c);
    if (c.relation === 'invokes') (invokes.get(c.from) || invokes.set(c.from, []).get(c.from)).push(c);
  });
  slices.forEach(s => s.elements.forEach(id => (slicesOf.get(id) || slicesOf.set(id, []).get(id)).push(s)));

  const makes = new Map();    // event key -> the slices that produce it
  const wants = new Map();    // event key -> the slices that read it or are woken by it
  const add = (map, k, s) => { const a = map.get(k); if (a) a.push(s.id); else map.set(k, [s.id]); };
  slices.forEach(s => {
    if (s.type === 'SV') {
      eventIds(s).forEach(id => add(wants, key(id), s));
      // A read model also reads the events that feed it on the book's connections, wherever they are drawn
      s.elements.filter(id => el(id)?.type === 'readModel').forEach(rm => (consumers.get(rm) || []).forEach(c => add(wants, key(c.from), s)));
    } else {
      const sends = s.elements.some(id => el(id)?.type === 'command');
      const woken = new Set(processors(s).flatMap(p => processorTriggers(book, p).map(t => stickyKey('event', t.name))));
      woken.forEach(k => add(wants, k, s));
      if (sends) eventIds(s).filter(id => !woken.has(key(id))).forEach(id => add(makes, key(id), s));
    }
  });

  const links = new Map(slices.map(s => [s.id, new Set()]));
  const join = (a, b) => { if (a && b && a !== b && links.has(a) && links.has(b)) { links.get(a).add(b); links.get(b).add(a); } };
  makes.forEach((from, k) => from.forEach(a => (wants.get(k) || []).forEach(b => join(a, b))));
  slices.forEach(s => processors(s).forEach(p => {
    processorReads(book, p).forEach(r => join(s.id, r.sliceId));
    (invokes.get(p) || []).forEach(c => (slicesOf.get(c.to) || []).forEach(o => join(s.id, o.id)));
  }));
  const at = new Map(slices.map((s, i) => [s.id, i]));
  return Object.fromEntries(slices.map(s => [s.id, [...links.get(s.id)].sort((a, b) => at.get(a) - at.get(b))]));
}
