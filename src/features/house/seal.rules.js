// ===========================================
// HOUSE - what a sign says (pure) (feature: house, see README.md)
// The hanging board carries a seal: its name round the top (or, when the name is long, on the board's top line and only "ESTABLISHED <year>"
// on the seal), "ESTABLISHED <year>" round the bottom (nothing when the year is cleared), and the initials in the middle. The iron, stone
// and bronze signs carry a plate instead: the name on one line or two (never cut), the initials, the top line and the year.
// One face serves the sign on the shelves and the deed's preview of it.
// ===========================================

import { LONG_NAME, arcFit, autoLetters, cleanLetters, colourById, lineScale } from './house.rules.js';

// The initials as the sign draws them (one large, two interlocked, three side by side), or the question mark of a blank sign.
// Anything that is not letters (a mark from before marks were only initials) gives the name's own initials.
export function markView(mark, name = '') {
  if (!mark || mark.kind === 'question') return { kind: 'question' };
  const letters = (mark.kind === 'letters' ? cleanLetters(mark.letters) : '') || autoLetters(name);
  if (!letters) return { kind: 'question' };
  return { kind: 'letters', letters, layout: ['one', 'two', 'three'][letters.length - 1] };
}

// name: what the seal's house is called; established: the year or null; mark: as stored; ask: a blank sign's words in place of a name
export function sealOf({ name, established, mark, ask = null }) {
  const long = [...String(name || '')].length > LONG_NAME;
  const top = ask || (long ? '' : String(name || '').toUpperCase());
  return {
    long,
    arcTop: top ? { text: top, ...arcFit(top) } : null,
    arcBottom: established ? `ESTABLISHED ${established}` : '',
    mark: markView(mark, name)
  };
}

// ---------- The name on one line or two ----------

// How many characters one line of the name takes before it wraps (iron and stone run across the plate, bronze across the oval)
export const LINE_LIMIT = { iron: 18, stone: 18, bronze: 12 };

// The name as one line or two, never cut: the first line takes as many words as fit its limit; when what is left is longer than a line,
// the words are split as evenly as they go instead. A single long word stays whole (the drawing shrinks it to fit).
export function nameLines(text, limit) {
  const t = String(text || '').trim().replace(/\s+/g, ' ');
  const len = s => [...s].length;
  if (!t) return [];
  if (len(t) <= limit) return [t];
  const words = t.split(' ');
  if (words.length === 1) return [t];
  const split = i => [words.slice(0, i).join(' '), words.slice(i).join(' ')];
  let first = 1;
  while (first < words.length - 1 && len(words.slice(0, first + 1).join(' ')) <= limit) first++;
  let best = split(first);
  if (len(best[1]) > limit) {
    const widest = pair => Math.max(len(pair[0]), len(pair[1]));
    const all = Array.from({ length: words.length - 1 }, (_, k) => split(k + 1));
    best = all.reduce((x, y) => widest(x) <= widest(y) ? x : y);
  }
  return best;
}

// ---------- The face of a sign ----------

export const BLANK_ARC = 'YOUR HOUSE NAME';

// What any sign of this house shows: used by the sign on the shelves and by the deed's preview.
// -> { style, name, topLine, topScale, seal, tradeLine, colour: { id, board, ink }, plate }
// plate (iron, stone, bronze; null for the hanging board): { initials, lines, top, est, estLong, footer, placeholder }
export function faceOf({ style, name, topLine, tradeLine, established, colour, mark }) {
  const text = String(name || '').trim();
  const c = colourById(colour);
  const base = { style, name: text, colour: { id: c.id, board: c.board, ink: c.ink } };
  if (style === 'hanging') {
    const seal = sealOf({ name: text, established, mark, ask: text ? null : BLANK_ARC });
    // A long name takes the top line; otherwise the top line is the one the house chose (blank: none)
    const top = seal.long ? text.toUpperCase() : String(topLine || '').toUpperCase();
    return { ...base, topLine: top, topScale: lineScale(top), seal, tradeLine: String(tradeLine || '').toUpperCase(), plate: null };
  }
  const top = String(topLine || '').toUpperCase();
  const est = established ? `EST. ${established}` : '';
  const shown = text ? text.toUpperCase() : BLANK_ARC;
  return {
    ...base, topLine: top, topScale: 1, seal: null, tradeLine: '',
    plate: {
      initials: text ? (markView(mark, text).letters || '') : '?',
      lines: nameLines(shown, LINE_LIMIT[style]),
      top, est, estLong: established ? `ESTABLISHED ${established}` : '',
      footer: [top, est].filter(Boolean).join(' · '),
      placeholder: !text
    }
  };
}
