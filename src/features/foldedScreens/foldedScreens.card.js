// FOLDED SCREENS - the hook the Board's lane view calls for every sticky it makes: a screen sticky is marked folded
// (its card draws only its label and title; the screen opens as a floating card, see foldedScreens.hover.js).

import { foldedAttrs } from './foldedScreens.rules.js';
import { screensUnfolded } from './foldedScreens.state.js';

export function foldScreenCard(card) {
  card.attrs = (card.attrs || '') + foldedAttrs(card.type, { unfolded: screensUnfolded() });
  return card;
}
