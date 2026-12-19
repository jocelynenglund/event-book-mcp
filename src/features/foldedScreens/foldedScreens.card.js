// FOLDED SCREENS - the hook the Board's lane view calls for every sticky it makes: a screen sticky is marked folded
// (its card draws only its label and title; the screen opens as a floating card, see foldedScreens.hover.js).

import { foldedAttrs } from './foldedScreens.rules.js';
import { foldedCardShell } from './foldedScreens.parts.js';
import { screensUnfolded } from './foldedScreens.state.js';

export function foldScreenCard(card) {
  const attrs = foldedAttrs(card.type, { unfolded: screensUnfolded() });
  card.attrs = (card.attrs || '') + attrs;
  // The sticky is drawn with its own shell (a div, with the face as its one button); not a data field of the card
  if (attrs) Object.defineProperty(card, 'shell', { value: foldedCardShell, enumerable: false, configurable: true, writable: true });
  return card;
}
