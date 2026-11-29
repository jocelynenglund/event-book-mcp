// ===========================================
// HOME - Week Toggle (SV): the button under a phone's "This week" card: it opens the rest of the week (the print runs,
// the printing log, what is on the press) or folds it away again. open: is it open now (a device setting).
// -> { open, label }
// (feature: home, see README.md)
// ===========================================

export const weekToggle = ({ open = false } = {}) => ({ open, label: open ? 'Show less ▲' : 'Show all ▼' });
