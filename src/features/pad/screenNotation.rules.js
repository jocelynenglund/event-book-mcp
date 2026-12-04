// ===========================================
// PAD - The screen notation, in one list (pure data)
// Every way a screen's text can say something, with a real example the screen reader understands (padScreen.rules.js and the field readers it uses):
// the Pad guide's Screen entry and the screen editor's syntax help both read this list, so neither can drift from the other.
//   { key, syntax: how it is written, example: a line that works as typed, meaning: what it does }
// ===========================================

import { SCREEN_SELECT_NOTATION } from '../screenSelect/screenSelect.notation.js'; // feature: screen-select

export const SCREEN_NOTATION = [
  { key: 'title', syntax: 'First line', example: 'Basket', meaning: 'the screen\'s title' },
  { key: 'view', syntax: '{ Product List }', example: '{ Product List }', meaning: 'shows that view in a box' },
  { key: 'viewFields', syntax: '{ Basket: items, total }', example: '{ Basket: items, total }', meaning: 'shows that view, listing those fields' },
  { key: 'input', syntax: '[boardName]', example: '[boardName]', meaning: 'a text field: an input of the command' },
  { key: 'button', syntax: '(create Board)', example: '(create Board)', meaning: 'a button that sends the command called that' },
  ...SCREEN_SELECT_NOTATION,   // feature: screen-select
];

// One entry as a line of the Pad guide's Screen entry: the syntax and what it means, kept apart (the guide draws the syntax in monospace)
export const notationLine = e => ({ syntax: e.syntax, meaning: e.meaning });
