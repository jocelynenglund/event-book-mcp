// ===========================================
// IMPRINT - Imprint Colophon (SV): the press's block on a book's title area, rail and details sheet: its seal (initials in the
// sign's style and colours), its name, and "est. ‹year› · stamped ‹date›".
// -> { house, initials, style, bg, ink, ring, est, stamped, line, mine, action } (house: the house now or null; mine: the stamp is yours, and a tap opens your register, else a read-only card) or null when the book carries no imprint (feature: imprint, see README.md)
// ===========================================

import { currentImprint, isOwnStamp } from './imprint.rules.js';
import { paletteOf, stampedOn } from './palette.rules.js';

export function imprintColophon(history, house = null) {
  const i = currentImprint(history);
  if (!i) return null;
  const est = Number.isInteger(i.established) ? `est. ${i.established}` : '';
  const on = stampedOn(i.at);
  const stamped = on ? `stamped ${on}` : '';
  return { house: i.house, initials: i.initials || '', style: i.style || 'hanging', ...paletteOf(i.style, i.colour), est, stamped, line: [est, stamped].filter(Boolean).join(' · '), mine: isOwnStamp(i, house), action: isOwnStamp(i, house) ? 'register' : 'card' };
}
