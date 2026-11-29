// ===========================================
// PUBLIC LIBRARY - Decline Donation Form: what the librarian is asked when sending a donation back: why, so the donor can fix it.
// (feature: public-library, see README.md)
// ===========================================

export const REASON_MAX = 300;

// donation: one row of Donations Waiting's answer ({ title, donorName })
// -> { heading, donorLine, reasonLabel, limit }
export function declineDonationForm(donation = {}) {
  return {
    heading: `Decline “${donation.title || 'this book'}”`,
    donorLine: `Donated by ${donation.donorName || 'A friend'}`,
    reasonLabel: 'Why? The donor will read this.',
    limit: REASON_MAX
  };
}
