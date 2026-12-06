// ===========================================
// APPEARANCE - the themes and the accent colours (feature: appearance, see README.md)
// The accent drives --jam (fills, rings, highlights), --jam-text (text on paper: AA, 4.5:1) and --jam-on (the label on a --jam fill). Each accent has a light and a dark
// variant; tests/gwt/appearance.test.mjs holds their contrast and styles.css to these values. Sticky kinds, stages and status colours are not accents: they keep their meaning.
// ===========================================

export const THEMES = [{ id: 'system', label: 'System' }, { id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark' }];

export const ACCENTS = [
  { id: 'neutral', label: 'Ink', light: { fill: '#2b241c', text: '#2b241c', on: '#fffaf0' }, dark: { fill: '#efe6d6', text: '#efe6d6', on: '#1c1813' } },
  { id: 'teal', label: 'Teal', light: { fill: '#1f6f6a', text: '#1f6f6a', on: '#ffffff' }, dark: { fill: '#5fbdb4', text: '#5fbdb4', on: '#1c1813' } },
  { id: 'ink', label: 'Ink blue', light: { fill: '#3f6fae', text: '#3b68a3', on: '#ffffff' }, dark: { fill: '#7aa6dd', text: '#7aa6dd', on: '#1c1813' } },
  { id: 'forest', label: 'Forest green', light: { fill: '#52802b', text: '#4a7327', on: '#ffffff' }, dark: { fill: '#9ccb68', text: '#9ccb68', on: '#1c1813' } },
  { id: 'plum', label: 'Plum', light: { fill: '#9a4f93', text: '#934c8d', on: '#ffffff' }, dark: { fill: '#c68ac0', text: '#c68ac0', on: '#1c1813' } },
  { id: 'oxblood', label: 'Oxblood', light: { fill: '#a8342f', text: '#a8342f', on: '#ffffff' }, dark: { fill: '#e0827b', text: '#e0827b', on: '#1c1813' } }
];

export const DEFAULT_ACCENT = 'neutral';   // labelled "Ink"; the id 'ink' stays Ink blue so a device that chose it keeps it

// The page colour of each theme, for the browser's own bar (<meta name="theme-color">)
export const BAR = { light: '#f6f1e7', dark: '#1c1813' };
