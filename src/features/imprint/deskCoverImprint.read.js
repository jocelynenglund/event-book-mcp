// ===========================================
// IMPRINT - Desk Cover Imprint (SV): the press's small line on a manuscript cover on "On your desk".
// -> { initials, words, bg, ink, ring } or null (feature: imprint, see README.md)
// ===========================================

import { currentImprint } from './imprint.rules.js';
import { paletteOf, sealWords } from './palette.rules.js';

export function deskCoverImprint(history) {
  const i = currentImprint(history);
  if (!i) return null;
  return { initials: i.initials || '', words: sealWords(i), ...paletteOf(i.style, i.colour) };
}
