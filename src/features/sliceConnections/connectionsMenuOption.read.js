// SLICE CONNECTIONS - Connections Menu Option (SV): whether a slice's ⋮ menu offers "Show connections": when it has any.
// -> { sliceId, offered, count, label, desc }
import { sliceConnections } from './sliceConnections.read.js';

export function connectionsMenuOption(book, sliceId) {
  const count = (sliceConnections(book)[sliceId] || []).length;
  return { sliceId, offered: count > 0, count, label: 'Show connections', desc: `${count} connected ${count === 1 ? 'slice' : 'slices'}, the rest fades` };
}
