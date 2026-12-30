// ===========================================
// PAD - Swatches (SV: Pad Swatches)
// The strip of colours, each with its one-word name: drag one onto the canvas for a new note, tap one to arm it: the next tap on empty canvas puts a note of that
// colour there (tap it again, or Escape, to put it down). A swatch never changes a note that is already on the Pad: that is the toolbar's Colour. Blue stands for a command, orange for an event, green for a view, red for a hotspot, white for a plain note, warm grey for a scenario, a long blue arrow for a chapter heading (for the eye only), a white window for a screen, lilac for an automation.
// The lit (pressed) one is the armed colour, none when nothing is armed. null where the book can not be changed.
// ===========================================

import { COLOURS, KIND_OF } from './sketch.js';

// The one short word under each colour
const SHORT = { command: 'Command', event: 'Event', readModel: 'View', hotspot: 'Hotspot', note: 'Note', scenario: 'Scenario', screen: 'Screen', automation: 'Automation', arrow: 'Arrow' };

const KIND_NAME = { command: 'command', event: 'event', readModel: 'view', hotspot: 'hotspot', note: 'note', scenario: 'Given, When, Then', screen: 'screen sketch', automation: 'automation', arrow: 'chapter arrow' };

export function padSwatches(state, { armed = null, editable = true } = {}) {
  if (!editable) return null;
  return { swatches: COLOURS.map(c => ({ colour: c, kind: KIND_OF[c], name: SHORT[KIND_OF[c]], label: `${c[0].toUpperCase()}${c.slice(1)} note (${KIND_NAME[KIND_OF[c]]})`, current: c === armed })) };
}
