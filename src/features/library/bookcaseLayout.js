// ===========================================
// LIBRARY - Bookcase layout (pure): which books stand on which row
// ===========================================

// Slot widths in reading order → rows of indices, each row as full as it can be without
// going past rowWidth (a book wider than the row still gets a row of its own)
export function layoutRows(widths, rowWidth) {
  const rows = [];
  let row = [], used = 0;
  widths.forEach((w, i) => {
    if (row.length && used + w > rowWidth) { rows.push(row); row = []; used = 0; }
    row.push(i);
    used += w;
  });
  if (row.length) rows.push(row);
  return rows;
}

// How big a shelf is drawn. A shelf with no book standing (books lying flat, or none) is a coffee table;
// otherwise a case just wide enough for its books (their slots, plus its frame and some air), never
// narrower than its brass plate, and once the books would fill the window it is the full width.
// books: { standing: widths of the upright books' slots (px), propped: how many are turned cover out, flat: how many lie flat }
// -> { kind: 'table' | 'case' | 'wall', width (px, or null for the full width), books }
export const SHELF_MIN = 320;      // the plate fits
export const TABLE_WIDTH = 360;
export const WALL_FROM = 1100;     // from here a case is the full width
const PROPPED_SLOT = 180, FRAME_AND_AIR = 60;
export function shelfSize({ standing = [], propped = 0, flat = 0 } = {}) {
  const books = standing.length + propped;
  if (!books) return { kind: 'table', width: TABLE_WIDTH, books: flat };
  const width = Math.max(SHELF_MIN, Math.round(standing.reduce((a, w) => a + w, 0) + propped * PROPPED_SLOT + FRAME_AND_AIR));
  return width >= WALL_FROM ? { kind: 'wall', width: null, books } : { kind: 'case', width, books };
}
