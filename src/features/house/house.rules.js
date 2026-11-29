// ===========================================
// HOUSE - the rules (pure: a house's own events in, a decision or a plain value out) (feature: house, see README.md)
// SC: Establish House · the house is the newest HouseEstablished: signing again appends another and the newest wins.
// ===========================================

export const HouseEventTypes = { HouseEstablished: 'HouseEstablished' };

export const NAME_MAX = 32;
export const LONG_NAME = 22;          // a longer name goes on the board's top line, not round the seal
export const TOP_LINE_MAX = 36, TRADE_LINE_MAX = 40, SIGNATURE_MAX = 60;
export const DEFAULT_TOP_LINE = 'BOOK HOUSE', DEFAULT_TRADE_LINE = 'EVENT MODEL PUBLISHER';

// Board and ink, per colour (the hanging board only): black, navy, oxblood, forest and cream (a cream board takes dark ink)
export const COLOURS = [
  { id: 'black', label: 'Black', board: '#14161a', ink: '#f1e8d0' },
  { id: 'navy', label: 'Navy', board: '#1b2c47', ink: '#f1e8d0' },
  { id: 'oxblood', label: 'Oxblood', board: '#5a1f1c', ink: '#f1e8d0' },
  { id: 'forest', label: 'Forest', board: '#1f3a2d', ink: '#f1e8d0' },
  { id: 'cream', label: 'Cream', board: '#efe4c8', ink: '#2a2218' }
];
export const colourById = id => COLOURS.find(c => c.id === id) || COLOURS[0];

// The four styles a sign can be drawn in. A house signed before styles existed has none stored: it is a hanging board.
export const STYLES = [
  { id: 'hanging', label: 'Hanging' },
  { id: 'iron', label: 'Iron' },
  { id: 'stone', label: 'Stone' },
  { id: 'bronze', label: 'Bronze' }
];
export const DEFAULT_STYLE = 'iron';          // a new deed starts here
export const styleOf = house => STYLES.some(s => s.id === house?.style) ? house.style : 'hanging';

const SKIP_WORDS = new Set(['the', 'and', '&', 'of']);

// The letters a name gives by itself: the first letters of up to three of its words, leaving out the, and, & and of
export function autoLetters(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  const kept = words.filter(w => !SKIP_WORDS.has(w.toLowerCase()));
  const letters = (kept.length ? kept : words).slice(0, 3).map(w => (w.match(/\p{L}/u) || [''])[0]).join('');
  return letters.toUpperCase();
}

// What a person typed as the mark's letters: letters only, capitals, one to three
export const cleanLetters = text => [...String(text || '').matchAll(/\p{L}/gu)].map(m => m[0]).slice(0, 3).join('').toUpperCase();

export const yearOf = at => { const y = new Date(at).getFullYear(); return Number.isFinite(y) ? y : null; };

// The house now: the newest HouseEstablished (its data), or null
export function currentHouse(history) {
  const all = (history || []).filter(e => e.type === HouseEventTypes.HouseEstablished);
  return all.length ? all[all.length - 1].data : null;
}

const refuse = why => ({ refused: why });

// Establish House: a name, a signature, and the rest as chosen. Newest wins, so a house can be signed again.
export function decideEstablishHouse(history, input = {}) {
  const name = String(input.name ?? '').trim().replace(/\s+/g, ' ');
  if (!name) return refuse('A house needs a name');
  if ([...name].length > NAME_MAX) return refuse(`Keep the name to ${NAME_MAX} characters`);
  const signedBy = String(input.signedBy ?? '').trim().replace(/\s+/g, ' ');
  if (!signedBy) return refuse('Sign the deed');
  if ([...signedBy].length > SIGNATURE_MAX) return refuse(`Keep the signature to ${SIGNATURE_MAX} characters`);
  const topLine = String(input.topLine ?? '').trim();
  if ([...topLine].length > TOP_LINE_MAX) return refuse(`Keep the sign's top line to ${TOP_LINE_MAX} characters`);
  const tradeLine = String(input.tradeLine ?? '').trim();
  if ([...tradeLine].length > TRADE_LINE_MAX) return refuse(`Keep the trade line to ${TRADE_LINE_MAX} characters`);
  const raw = input.established;
  const blank = raw === null || raw === undefined || String(raw).trim() === '';
  const year = blank ? null : Number(String(raw).trim());
  if (!blank && !(Number.isInteger(year) && year >= 1000 && year <= 9999)) return refuse('The year has four digits');
  const letters = cleanLetters((input.mark || {}).letters);
  if (!letters) return refuse('The mark needs one to three letters');
  const mark = { kind: 'letters', letters };
  const style = input.style ?? DEFAULT_STYLE;
  if (!STYLES.some(s => s.id === style)) return refuse('That is not one of the four styles');
  const colour = input.colour ?? 'black';
  if (!COLOURS.some(c => c.id === colour)) return refuse('That is not one of the five boards');
  return { event: { type: HouseEventTypes.HouseEstablished, data: { name, topLine, tradeLine, established: year, mark, style, colour, signedBy, at: input.at } } };
}

// ---------- How a name fits on the seal ----------

// Fraunces semibold capitals run about this wide (in ems) before their letter-spacing
const CAP_EM = 0.74;
export const ARC_LENGTH = 236;        // the part of the top arc the words may use, in the seal's own units

// A line on the top arc: the biggest size (11.5 down to 6) with its letter-spacing (.22em down to .03em) that fits
export function arcFit(text, { length = ARC_LENGTH, size = 11.5 } = {}) {
  const n = [...String(text || '')].length;
  let fs = size, ls = 0.22;
  const width = () => n * CAP_EM * fs + Math.max(0, n - 1) * ls * fs;
  while (width() > length && fs > 6) { fs -= 0.25; ls = Math.max(0.03, ls * 0.93); }
  return { size: Number(fs.toFixed(2)), spacing: Number(ls.toFixed(3)) };
}

// The board's top line scales down (a factor of its usual size) when the words would not fit across the board
export const TOP_LINE_FULL = 22;      // characters that fit at full size
export const lineScale = text => {
  const n = [...String(text || '')].length;
  return n <= TOP_LINE_FULL ? 1 : Math.max(0.5, Number((TOP_LINE_FULL / n).toFixed(3)));
};
