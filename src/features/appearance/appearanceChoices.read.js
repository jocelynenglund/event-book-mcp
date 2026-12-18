// ===========================================
// APPEARANCE - Appearance Choices (SV): what the Settings sheet's Appearance section shows. Three themes and six accents, the chosen ones marked;
// each swatch shows the accent as it looks in the page's theme now (dark: the lighter variant).
// -> { theme, accent, notes, notesLive, themes, accents, notesOptions: [{ id, label, selected, chips: [{ fill, edge }] }] }
// notes: pastel unless chosen; notesLive: the page is dark, so the choice shows now (in light it says "applies in dark"); each option has three mini note chips (command, event, view) (feature: appearance, see README.md)
// ===========================================

import { THEMES, ACCENTS } from './appearance.palette.js';
import { NOTES, NOTES_OPTIONS, NOTES_VARIANT } from './appearance.notes.js';

export function appearanceChoices({ theme = 'system', accent = 'neutral', dark = false, notes = NOTES_VARIANT } = {}) {
  return {
    theme, accent, notes, notesLive: dark,
    themes: THEMES.map(t => ({ id: t.id, label: t.label, selected: t.id === theme })),
    notesOptions: NOTES_OPTIONS.map(o => ({ id: o.id, label: o.label, selected: o.id === notes, chips: ['command', 'event', 'readModel'].map(k => ({ fill: NOTES[o.id][k].fill, edge: NOTES[o.id][k].edge || '' })) })),
    accents: ACCENTS.map(a => ({ id: a.id, label: a.label, swatch: (dark ? a.dark : a.light).fill, selected: a.id === accent }))
  };
}
