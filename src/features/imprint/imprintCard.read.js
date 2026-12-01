// ===========================================
// IMPRINT - Imprint Card (SV): the small read-only card a colophon opens when the stamp is another house's: its seal and
// "Stamped by ‹House› · est. ‹year› · ‹date›". -> { house, initials, style, bg, ink, ring, text } or null (feature: imprint, see README.md)
// ===========================================

import { currentImprint } from './imprint.rules.js';
import { paletteOf, stampedOn } from './palette.rules.js';

export function imprintCard(history) {
  const i = currentImprint(history);
  if (!i) return null;
  const est = Number.isInteger(i.established) ? `est. ${i.established}` : '';
  const on = stampedOn(i.at);
  return { house: i.house, initials: i.initials || '', style: i.style || 'hanging', ...paletteOf(i.style, i.colour), text: [`Stamped by ${i.house}`, est, on].filter(Boolean).join(' · ') };
}
