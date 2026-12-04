// ===========================================
// APPEARANCE - the palette of a share picture (feature: appearance, see README.md)
// picturePalette({ theme: 'light' | 'dark', notes: 'paper' | 'pastel' | 'neon', accent: <accent id> }) -> what a picture draws with, and nothing of the page:
//   the paper wall or the chalkboard (themes in shareImage/render.js), the sticky colours (NOTES in appearance.notes.js: the same table the page's CSS is generated
//   from; a light picture always has the light "paper" stickies, as a light page does), and the accent (appearance.palette.js) as the colour of the credit line.
// Pure: no page, no storage. Light with no accent is exactly what pictures always drew (tests/gwt/appearance-share-theme.test.mjs holds it to render.js's own colours).
// ===========================================

import { NOTES, NOTES_VARIANT } from './appearance.notes.js';
import { ACCENTS } from './appearance.palette.js';
import { themes } from '../shareImage/render.js';

// What the Pad's screen window needs that NOTES has no row for. Paper is today's; the others follow their screen sticky.
const WINDOW_FIXED = {
  paper: { muted: '#5a5144', rule: '#c9c2b3', input: '#8f877a', pill: '#ffffff', inputText: '#7a7266' },
  pastel: { muted: '#5a5144', rule: '#d8ccb4', input: '#8f877a', pill: '#ffffff', inputText: '#6a6256' },
  neon: { muted: '#c9bda6', rule: '#4a4236', input: '#8a7f6e', pill: '#2b2620', inputText: '#c9bda6' }
};
// Text on a screen sticky that is not its main ink: the quiet line, and a refusal's red
const SCREEN_EXTRA = {
  paper: { muted: '#75675a', refusal: '#b4442f' },
  pastel: { muted: '#6b5f52', refusal: '#a63a26' },
  neon: { muted: '#b3a693', refusal: '#ff9aa8' }
};

function stickies(variant) {
  const table = NOTES[variant];
  const screen = { ...table.screen, ...SCREEN_EXTRA[variant] };
  const legacy = variant === 'paper';   // the light pictures' own scenario note and window
  return {
    command: { ...table.command }, event: { ...table.event }, readModel: { ...table.readModel }, processor: { ...table.processor },
    screen, external: { ...table.external }, stored: { ...table.stored }, published: { ...table.external },
    red: { ...table.red }, white: { ...table.white },
    scenario: legacy ? { fill: '#ebe6dc', text: '#2b241c', stroke: '#d9ccb6' } : { fill: screen.fill, text: screen.text, stroke: screen.stroke },
    window: { fill: legacy ? '#ffffff' : screen.fill, text: screen.text, stroke: legacy ? '#b4ad9e' : screen.stroke, ...WINDOW_FIXED[variant] }
  };
}

export function picturePalette({ theme = 'light', notes = NOTES_VARIANT, accent = null } = {}) {
  const dark = theme === 'dark';
  const variant = dark ? (NOTES[notes] ? notes : NOTES_VARIANT) : 'paper';
  const found = ACCENTS.find(a => a.id === accent);
  const tone = found && found[dark ? 'dark' : 'light'];
  return { ...themes[dark ? 'dark' : 'light'], notes: stickies(variant), noteStyle: variant, accent: tone ? tone.text : null, accentId: found ? found.id : null };
}
