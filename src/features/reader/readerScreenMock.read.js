// ===========================================
// READER - Reader Screen Mock (SV)
// The slice's screen drawn as the screen it is, the same window the Pages view draws: the screen's name as a title, then its lines: a view as a labelled box
// with its fields (the view's real name and current fields when the slice's view is the one the box names), an input as a box, a pick-one or pick-many
// as a box, a hidden field as a dashed one, a button, plain text as text. The first screen of the slice (the screen is as typed on the board: with no
// sketch it is an empty window named after the screen). A slice with no screen has none: null (the page then draws no window).
// -> { screenId, name, wire: { key, title, empty, lines: [[part]] } } | null
// ===========================================

import { wireframe, liveViews } from '../pad/padScreen.rules.js';
import { readerSlice } from './reader.rules.js';

export function readerScreenMock(state, asked = null) {
  const slice = readerSlice(state, asked);
  const screen = slice?.elements.map(id => state.elements[id]).find(e => e?.type === 'screen');
  if (!screen) return null;
  return {
    screenId: screen.id, name: screen.name,
    wire: { key: `reader:${screen.id}`, ...wireframe(screen.sketch || screen.name, { commands: [], readModels: [] }, liveViews(state, screen.id)) }
  };
}
