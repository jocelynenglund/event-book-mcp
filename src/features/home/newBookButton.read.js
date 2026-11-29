// ===========================================
// HOME - New Book Button (SV): the ＋ New in the app's header while the Bookshelves show: for everyone but a reviewer
// (a reviewing-only account can't start books).
// -> { shown, label }
// (feature: home, see README.md)
// ===========================================

export const newBookButton = ({ reviewer = false } = {}) => ({ shown: !reviewer, label: '＋ New' });
