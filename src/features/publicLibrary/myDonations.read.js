// ===========================================
// PUBLIC LIBRARY - My Donations: the donor's own list, what became of each book they offered: waiting for the librarian,
// accepted (on the Donated shelf: it can be taken down) or declined (with the reason). (feature: public-library, see README.md)
// ===========================================

const STATUS = { waiting: 'Waiting for the librarian', accepted: 'Accepted', declined: 'Declined' };

// donations: what GET /donations/mine answered ([{ donationId, modelId, title, status, reason, publicId, shareId }], newest first)
// -> { shown, title, count, rows: [{ id, title, key, status, reason, shareId, publicId, canOpen, canTakeDown }] }
export function myDonations(donations) {
  const list = (Array.isArray(donations) ? donations : []).filter(d => d && d.donationId && d.title);
  return {
    shown: list.length > 0,
    title: 'My donations',
    count: list.length,
    rows: list.map(d => ({
      id: d.donationId, title: d.title, key: d.status, status: STATUS[d.status] || d.status, reason: d.status === 'declined' ? d.reason || '' : '',
      shareId: d.shareId || '', publicId: d.publicId || '',
      canOpen: d.status !== 'declined' && !!d.shareId, canTakeDown: d.status === 'accepted' && !!d.publicId
    }))
  };
}
