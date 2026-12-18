// CHAPTER LINKS - where the open book lives: its library id when it is kept (the id the link opens it by), else this device's id.
import { getCurrentModelId } from '../../core/eventStore.js';
import { isKept, serverIdOfModel } from '../sync/client.js';

export function bookWhere() {
  const id = getCurrentModelId();
  if (!id) return null;
  const kept = isKept(id);
  return { bookId: (kept ? serverIdOfModel(id) : null) || id, kept };
}
