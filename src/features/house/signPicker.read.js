// ===========================================
// HOUSE - Sign Picker: the small sheet the pencil on a signed sign opens: the four styles (and, for a hanging board, its colours),
// which apply at once; the sign's two small lines, saved with a button (no signature); and the way to rename the house by amendment.
// The sign as it is now is drawn above them. (feature: house, see README.md)
// ===========================================

import { currentHouse, decideChangeSignWording, lettersOf, styleOf, colourById, COLOURS, STYLES, TOP_LINE_MAX, TRADE_LINE_MAX } from './house.rules.js';
import { faceOf } from './seal.rules.js';

// history: the house's own events. draft: what has been typed so far { topLine, tradeLine, notice }.
// -> { title, letters, style, styles, colour, colours, showColours, wording: { topLine, tradeLine, limits, canSave, why }, rename: { label }, register: { label }, notice, preview }
export function signPicker(history, { draft = {} } = {}) {
  const house = currentHouse(history) || {};
  const style = styleOf(house);
  const colour = colourById(house.colour).id;
  const topLine = draft.topLine !== undefined ? draft.topLine : (house.topLine ?? '');
  const tradeLine = draft.tradeLine !== undefined ? draft.tradeLine : (house.tradeLine ?? '');
  const decision = decideChangeSignWording(history, { topLine, tradeLine });
  const typed = draft.topLine !== undefined || draft.tradeLine !== undefined;
  return {
    title: 'Change the sign',
    letters: lettersOf(house),
    style,
    styles: STYLES.map(s => ({ id: s.id, label: s.label, on: s.id === style })),
    colour,
    colours: COLOURS.map(c => ({ id: c.id, label: c.label, board: c.board, on: c.id === colour })),
    showColours: style === 'hanging',        // a board's paint matters only to the hanging board
    wording: {
      topLine, tradeLine, limits: { topLine: TOP_LINE_MAX, tradeLine: TRADE_LINE_MAX },
      canSave: !decision.refused,
      // Only said once something was typed (an unchanged pair needs no scolding, a too-long line does)
      why: typed && decision.refused && decision.refused !== 'Those are the lines already' ? decision.refused : ''
    },
    rename: { label: 'Rename the house…' },
    register: { label: 'The register →' },
    notice: draft.notice || '',
    preview: faceOf({ ...house, style, topLine, tradeLine })
  };
}
