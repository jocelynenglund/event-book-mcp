// ===========================================
// APPEARANCE - the sticky colours on a dark page, in three variants (feature: appearance, see README.md)
// <html data-notes="paper|pastel|neon"> picks one while the page is dark (light pages always use the light stickies). NOTES_VARIANT is the default (pastel);
// a device's own choice (☰ → Settings… → Appearance → Notes in dark) is kept in localStorage and set by index.html's head script and appearance.state.js (keep the three in step). styles.css's dark section is generated from these tables.
//   paper   the light-theme stickies and dark ink, as paper notes on a dark desk
//   pastel  softer, lighter fills (butter, powder blue, peach, mint, lavender, blush), dark ink
//   neon    near-black fills with a vivid edge and glow in each kind's hue, neon-tinted text
// Each kind: fill, text (4.5:1 on it, tests/gwt/appearance.test.mjs), edge (neon only: the edge and glow colour).
// ===========================================

export const NOTES_VARIANT = 'pastel';   // the default; ☰ → Settings… → Appearance → Notes in dark lets a device choose (kept per device)
export const NOTES_OPTIONS = [{ id: 'paper', label: 'Paper' }, { id: 'pastel', label: 'Pastel' }, { id: 'neon', label: 'Neon' }];

export const NOTE_KINDS = ['command', 'event', 'readModel', 'processor', 'screen', 'external', 'stored', 'red', 'white'];

export const NOTES = {
  paper: {
    command: { fill: '#a9cdf5', text: '#0e2a4a' }, event: { fill: '#ffc58a', text: '#4a2306' }, readModel: { fill: '#b6e3a8', text: '#163b10' },
    processor: { fill: '#d9c8f5', text: '#2a1a4d' }, screen: { fill: '#fffdf8', text: '#2b241c', stroke: '#cdbfa6' }, external: { fill: '#fde58a', text: '#3d3005' },
    stored: { fill: '#c99a6c', text: '#2a1606' }, red: { fill: '#f6a5a5', text: '#3a0f0f' }, white: { fill: '#ffffff', text: '#1f1f1f' }
  },
  pastel: {
    command: { fill: '#bcd7f0', text: '#1d3350' }, event: { fill: '#f9d3b3', text: '#4a2c14' }, readModel: { fill: '#c4e8cf', text: '#1d3a2a' },
    processor: { fill: '#d8cff0', text: '#34285a' }, screen: { fill: '#f6f0e4', text: '#2b241c', stroke: '#d8ccb4' }, external: { fill: '#f3e6a8', text: '#3d3410' },
    stored: { fill: '#e6cdb0', text: '#3a2410' }, red: { fill: '#f1c7cc', text: '#4a1c24' }, white: { fill: '#f7f2e8', text: '#2b241c' }
  },
  neon: {
    command: { fill: '#0f2230', text: '#7fe8ff', edge: '#22d3ee' }, event: { fill: '#2a1a08', text: '#ffc266', edge: '#ffa31a' }, readModel: { fill: '#11260f', text: '#b6ff6e', edge: '#9be324' },
    processor: { fill: '#221538', text: '#d4a8ff', edge: '#a855f7' }, screen: { fill: '#1d1a16', text: '#f5ecd8', stroke: '#e8dcc0', edge: '#e8dcc0' }, external: { fill: '#2a2408', text: '#ffe97a', edge: '#f5d90a' },
    stored: { fill: '#2a1c0f', text: '#f1c18a', edge: '#d99a5a' }, red: { fill: '#2c0f14', text: '#ff9aa8', edge: '#ff4d6d' }, white: { fill: '#1f1c18', text: '#f4efe6', edge: '#f4efe6' }
  }
};
