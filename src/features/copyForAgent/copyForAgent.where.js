// COPY FOR AN AGENT - where the open book lives: the id an agent opens it by (its library id when it is kept, else this device's)
// and whether a link to it works for anyone else. Read once per replay of the book (the views call this).
import { getCurrentModelId } from '../../core/eventStore.js';
import { isKept, serverIdOfModel } from '../sync/client.js';

const cache = new WeakMap();

export function bookWhere(state) {
  if (state && cache.has(state)) return cache.get(state);
  const id = getCurrentModelId();
  const kept = isKept(id);
  const where = { bookId: (kept ? serverIdOfModel(id) : null) || id, kept };
  if (state) cache.set(state, where);
  return where;
}
