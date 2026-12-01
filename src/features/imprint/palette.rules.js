// ===========================================
// IMPRINT - the seal's colours (pure) (feature: imprint, see README.md)
// The mark takes the colours of the house's sign: a hanging board is the board's own colour, iron is dark iron, stone a pale slab,
// bronze a bronze with verdigris. Each gives a ground, an ink and a ring.
// ===========================================

const BOARDS = {
  black: { bg: '#14161a', ink: '#f1e8d0' },
  navy: { bg: '#1b2c47', ink: '#f1e8d0' },
  oxblood: { bg: '#5a1f1c', ink: '#f1e8d0' },
  forest: { bg: '#1f3a2d', ink: '#f1e8d0' },
  cream: { bg: '#efe4c8', ink: '#2a2218' }
};

export function paletteOf(style, colour) {
  if (style === 'iron') return { bg: '#26272a', ink: '#ddd7c8', ring: '#8a8a8e' };
  if (style === 'stone') return { bg: '#d9d2c2', ink: '#4a4439', ring: '#a39a86' };
  if (style === 'bronze') return { bg: '#7b5a2f', ink: '#f2e2b8', ring: '#5f8f80' };
  const board = BOARDS[colour] || BOARDS.black;
  return { ...board, ring: board.ink };
}

// "Lantern Lane Press · est. 2026" (no year: just the name)
export const sealWords = ({ house, established }) => `${house}${Number.isInteger(established) ? ` · est. ${established}` : ''}`;

// "29 Nov 2026" from an event's ISO time ('' when it has none); read in UTC so it is the same everywhere
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function stampedOn(at) {
  const d = new Date(at);
  return Number.isNaN(d.getTime()) ? '' : `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
