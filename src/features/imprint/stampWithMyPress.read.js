// ===========================================
// IMPRINT - Stamp With My Press (SV): whether a book offers "Stamp with my press": only when this device has a house and the
// book's newest stamp is not already that house's. house: the house now (name), or null.
// -> { show, label, house } (feature: imprint, see README.md)
// ===========================================

import { stampedBy } from './imprint.rules.js';

export function stampWithMyPress(history, house) {
  const show = !!house?.name && !stampedBy(history, house);
  return { show, label: 'Stamp with my press', house: show ? house.name : '' };
}
