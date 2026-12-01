// ===========================================
// IMPRINT - the house now (feature: imprint, see README.md)
// The house belongs to the publishing-house feature; this feature only asks it. The house feature is optional: when its folder is gone
// there is no house, and nothing is stamped.
// ===========================================

// Asked without a top-level await: in the one-file build an awaited import of a module the app is still loading never settles,
// and the app would not start. The house is there long before anyone makes a book.
let read = () => null;
import('../house/house.command.js').then(m => { read = m.theHouse; }, () => { /* no house feature: no house */ });

export const houseNow = () => { try { return read(); } catch (e) { return null; } };

// The colophon's tap: the house's register, when there is a house feature
export const openRegisterNow = () => import('../house/index.js').then(m => m.openRegister(), () => { /* no house feature */ });
