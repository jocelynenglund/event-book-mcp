// ===========================================
// SHARE LINKS - Opened Share: what opening a share link came to: the copy opens, or the one who shared it removed
// the link and the page says so (not the same as a link that was never there).
// ===========================================

export const REMOVED_MESSAGE = 'This link was removed by the person who shared it';

export const TAKEN_DOWN_MESSAGE = 'This book was taken down from the public library';

// answer: what the share service said { status, body }. -> { shareId, state: 'open' | 'moved' | 'removed' | 'unavailable', message, publicId? }
// 'moved': a public book published again: its old link follows the book's public id (publicId). A taken-down public book says so.
// 'unavailable' is any other answer (not found, the server down): the loader says why from the status, as before.
export function openedShare(shareId, answer = {}) {
  const gone = answer.status === 410 && answer.body?.removed === true;
  if (gone && answer.body?.movedTo) return { shareId, state: 'moved', message: null, publicId: String(answer.body.movedTo) };   // feature: public-library
  if (gone && answer.body?.takenDown) return { shareId, state: 'removed', message: TAKEN_DOWN_MESSAGE };   // feature: public-library
  if (gone) return { shareId, state: 'removed', message: REMOVED_MESSAGE };
  if (answer.status >= 200 && answer.status < 300) return { shareId, state: 'open', message: null };
  return { shareId, state: 'unavailable', message: null };
}
