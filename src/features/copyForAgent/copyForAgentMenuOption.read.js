// ===========================================
// COPY FOR AN AGENT - Copy For Agent Menu Option (SV)
// What a menu (the book's ⋮ or a slice's ⋮) offers as "Copy for an agent": its title, a note and the line it copies.
// -> { scope: 'slice' | 'book', title, note, text }, or null when the slice is not in the book.
// ===========================================

import { copyForAgentLine, copyLabel } from './copyForAgentLine.read.js';

const notes = { slice: 'Its book link, number and ref, to paste to an agent', book: 'This book\'s link, to paste to an agent' };

export function copyForAgentMenuOption(state, { sliceId = null, where } = {}) {
  const line = copyForAgentLine(state, { sliceId, where });
  return line ? { scope: line.scope, title: copyLabel, note: notes[line.scope], text: line.text } : null;
}
