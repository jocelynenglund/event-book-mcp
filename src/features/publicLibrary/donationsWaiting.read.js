// ===========================================
// PUBLIC LIBRARY - Donations Waiting: what the librarian has yet to decide, each with who gave it, their note, its size and the
// stamp the donor chose (the librarian may accept without it). The book opens read only through its snapshot.
// (feature: public-library, see README.md)
// ===========================================

import { donorStamp, PLAIN } from './donorStamp.rules.js';

const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

// donations: what GET /donations/waiting answered (null: not the librarian, or not reached)
// -> { shown, title, count, rows: [{ id, title, donorName, note, size, shareId, stamp, canSkipCredit }] }
// A donation from before credits has none: the public would read "Donated by ‹donor›", which is what the stamp shows.
export function donationsWaiting(donations) {
  const list = (Array.isArray(donations) ? donations : []).filter(d => d && d.donationId && d.title);
  return {
    shown: list.length > 0,
    title: 'Waiting for you',
    count: list.length,
    rows: list.map(d => {
      const donorName = d.donorName || 'A friend';
      const stamp = donorStamp({ text: d.credit || `Donated by ${donorName}`, seal: d.seal });
      return {
        id: d.donationId, title: d.title, donorName, note: d.note || '',
        size: `${plural(d.slices || 0, 'slice')} · ${plural(d.scenarios || 0, 'scenario')}`, shareId: d.shareId || '',
        stamp, canSkipCredit: stamp.text !== PLAIN
      };
    })
  };
}
