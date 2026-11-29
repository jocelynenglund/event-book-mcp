// ===========================================
// IMPRINT - Imprint Seal (SV): the seal on a book's title area: the press's name and year, its initials in the sign's colours.
// -> { house, initials, words, style, bg, ink, ring } or null when the book carries no imprint (feature: imprint, see README.md)
// ===========================================

import { currentImprint } from './imprint.rules.js';
import { paletteOf, sealWords } from './palette.rules.js';

export function imprintSeal(history) {
  const i = currentImprint(history);
  if (!i) return null;
  return { house: i.house, initials: i.initials || '', words: sealWords(i), style: i.style || 'hanging', ...paletteOf(i.style, i.colour) };
}
