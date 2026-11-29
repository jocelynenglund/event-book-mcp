// ===========================================
// HOUSE - House Sign: what the sign says. The house the library has signed for (name, top line, initials, style, board colour, trade
// line), drawn in its style (a house signed before styles existed is a hanging board), or the dim blank hanging board that asks for one.
// (feature: house, see README.md)
// ===========================================

import { currentHouse, styleOf, lineScale, DEFAULT_TRADE_LINE } from './house.rules.js';
import { sealOf, faceOf, BLANK_ARC } from './seal.rules.js';

export const BLANK_TOP_LINE = 'THIS SIGN COULD BE YOURS';
export { BLANK_ARC };

// history: the house's own events. today: 'YYYY-MM-DD'.
// -> { state: 'house' | 'blank', style, name, topLine, topScale, seal, tradeLine, colour: { id, board, ink }, plate, edit: { label } | null, button: { label } | null }
// (seal for the hanging board, plate for the others: see faceOf)
export function houseSign(history, { today } = {}) {
  const year = Number(String(today || '').slice(0, 4)) || new Date().getFullYear();
  const house = currentHouse(history);
  if (!house) {
    return {
      state: 'blank', style: 'hanging', name: '', topLine: BLANK_TOP_LINE, topScale: lineScale(BLANK_TOP_LINE),
      seal: sealOf({ name: '', established: year, mark: { kind: 'question' }, ask: BLANK_ARC }), plate: null,
      tradeLine: DEFAULT_TRADE_LINE, colour: { id: 'blank', board: '#4f4b44', ink: '#d8cfb6' },
      edit: null, button: { label: 'Name your house ✎' }
    };
  }
  return {
    state: 'house', ...faceOf({ ...house, style: styleOf(house) }),
    edit: { label: 'Change your house’s sign' }, button: null
  };
}
