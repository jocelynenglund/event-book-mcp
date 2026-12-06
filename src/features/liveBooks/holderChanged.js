// Whether a hub message says something a device must pull for (feature: live-books). Pure: no DOM, no store.
// The hub sends the holder's device id (holderId) and name (holder, for display). Ids are compared, since two devices can share
// a name; an older server sends the name only, and then names are compared, so old and new mix.

/** Does the message name a different holder than `held` ({deviceId, deviceName} or null/undefined: free)? */
export function holderMoved(m, held) {
  if (m.kind === 'appended') return false;
  if (m.holderId !== undefined) return (m.holderId ?? null) !== (held?.deviceId ?? null);
  return (m.holder ?? null) !== (held?.deviceName ?? null);
}

/** An undo or a release changes what the book is without moving its position: always pull. */
export const alwaysPull = m => m.kind === 'undo' || m.kind === 'cleared';
