// ===========================================
// IMPRINT - Spine Imprint (SV): the tiny mark at the foot of a book's spine on the shelves.
// -> { initials, words, bg, ink, ring } or null (feature: imprint, see README.md)
// ===========================================

import { currentImprint } from './imprint.rules.js';
import { paletteOf, sealWords } from './palette.rules.js';

export function spineImprint(history) {
  const i = currentImprint(history);
  if (!i) return null;
  return { initials: i.initials || '', words: sealWords(i), ...paletteOf(i.style, i.colour) };
}
