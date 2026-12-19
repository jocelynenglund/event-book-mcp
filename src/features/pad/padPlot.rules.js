// ===========================================
// PAD - Plot the events (SV: Pad Toolbar, Pad Story)
// Event Modeling step 2, "formulate the plot": the orange notes lined up left to right, in the order they stand now (read as a grid: rows, then left to right), so the row reads as one story.
// An event note is an orange note the Pad draws (not shelved, not folded away). `selectedIds` are the notes selected: none selected means every event on the Pad,
// some selected means the events among them (a selection with no event in it has none). Order is reading order: rows top to bottom (tops within half a note are one row), left to right within a row.
// Plot: each event gets a place in a row, one NOTE_SIZE + NOTE_GAP apart, starting at the leftmost x, at the y of the topmost. Notes that are
// inside a frame are plotted in a row of their own inside that frame (the events of no frame in another), so the plot never takes a note out of a
// slice, and a frame is never resized: a long row can reach past its frame's edge. A note that lands on a note that is not plotted just overlaps
// it: nothing else is moved. -> [{ noteId, x, y }], every plotted note (the ones already in place included; moveNotes skips them)
// ===========================================

import { NOTE_SIZE, NOTE_GAP, isHidden } from './sketch.js';

// Reading order, as people read a grid: rows top to bottom, left to right within a row. Notes whose tops are less than half a note apart (from the
// first of the row) are one row, so a slightly crooked row still reads left to right. ＋ Events pastes a grid of rows: its order survives.
const ROW_BAND = NOTE_SIZE / 2;
const byPlace = (a, b) => a.x - b.x || a.y - b.y;
const inReadingOrder = notes => {
  const rows = [];
  for (const n of [...notes].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const row = rows[rows.length - 1];
    if (row && n.y - row[0].y < ROW_BAND) row.push(n); else rows.push([n]);
  }
  return rows.flatMap(row => row.sort(byPlace));
};

// The event notes the story is about, in timeline order
export function eventNotes(pad, selectedIds = []) {
  const chosen = new Set(selectedIds.filter(id => pad?.notes?.[id]));
  const notes = Object.values(pad?.notes || {})
    .filter(n => n.colour === 'orange' && !isHidden(n) && (!selectedIds.length || chosen.has(n.id)));
  return inReadingOrder(notes);
}

const frameOf = (pad, n) => {
  const mid = NOTE_SIZE / 2;
  return Object.values(pad.frames || {}).filter(f => !f.shelved && n.x + mid >= f.x && n.x + mid <= f.x + f.w && n.y + mid >= f.y && n.y + mid <= f.y + f.h).pop()?.id ?? null;
};

export function plotEvents(pad, selectedIds = []) {
  const groups = new Map();
  for (const n of eventNotes(pad, selectedIds)) {
    const key = frameOf(pad, n);
    groups.set(key, [...(groups.get(key) || []), n]);
  }
  return [...groups.values()].flatMap(notes => {
    const x0 = Math.min(...notes.map(n => n.x)), y0 = Math.min(...notes.map(n => n.y));
    return notes.map((n, i) => ({ noteId: n.id, x: x0 + i * (NOTE_SIZE + NOTE_GAP), y: y0 }));
  });
}
