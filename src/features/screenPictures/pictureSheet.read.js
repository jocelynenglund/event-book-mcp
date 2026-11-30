// ===========================================
// SCREEN PICTURES - Picture Sheet (SV): what the "Add a picture…" / "Replace picture…" sheet of a screen says: the picture it has (small,
// a tap opens it large), how many pictures the book keeps of how many it may, and, when the book is in the public library, that pictures
// stay private. public: the book is in the public library (found out by the sheet, not here). null when the sticky is not a screen.
// -> { key, name, src | null, width, height, has, room: "3 of 60 pictures in this book", publicNote | null }
// ===========================================

import { projectState } from '../../core/projections.js';
import { room } from './screenPictures.rules.js';

export const PUBLIC_NOTE = 'Pictures stay private: the public copy leaves them out.';

export function pictureSheet(state, elementId, { public: inLibrary = false } = {}) {
  const el = state.elements?.[elementId];
  if (el?.type !== 'screen') return null;
  const p = state.screenshots?.[elementId], r = room(state);
  return {
    key: elementId, name: el.name, src: p?.dataUrl || null, width: p?.width || 0, height: p?.height || 0, has: !!p,
    room: `${r.count} of ${r.maxCount} pictures in this book`,
    publicNote: inLibrary ? PUBLIC_NOTE : null
  };
}

// The same for the open book (the sheet's own replay)
export const pictureSheetNow = (elementId, opts) => pictureSheet(projectState(), elementId, opts);
