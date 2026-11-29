// ===========================================
// HOUSE - House Banner: the slim strip under the header on a phone once the big sign has scrolled away, in the sign's style: its initials,
// the name (cut with an ellipsis by the strip), "EST. <year>" and the pencil; a blank sign says "Your publishing house" and offers "Name it".
// (feature: house, see README.md)
// ===========================================

import { currentHouse, colourById, styleOf } from './house.rules.js';
import { markView } from './seal.rules.js';

// -> { state: 'house' | 'blank', style, text, est, mark, colour: { id, board, ink }, button: { label, aria } }
export function houseBanner(history) {
  const house = currentHouse(history);
  if (!house) {
    return {
      state: 'blank', style: 'hanging', text: 'Your publishing house', est: '', mark: markView({ kind: 'question' }),
      colour: { id: 'blank', board: '#4f4b44', ink: '#d8cfb6' }, button: { label: 'Name it ✎', aria: 'Name your house' }
    };
  }
  const c = colourById(house.colour);
  return {
    state: 'house', style: styleOf(house), text: house.name, est: house.established ? `EST. ${house.established}` : '', mark: markView(house.mark, house.name),
    colour: { id: c.id, board: c.board, ink: c.ink }, button: { label: '✎', aria: 'Change your house’s sign' }
  };
}
