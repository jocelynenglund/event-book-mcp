// ===========================================
// SCREEN SYNTAX HELP - Screen Syntax Help (SV) and Screen Syntax Toggle (SV)
// The cheat sheet inside the screen editor's sheet. Screen Syntax Toggle: the ⓘ next to the title and whether the panel is open.
// Screen Syntax Help: every notation of a screen's text (the one list the Pad guide reads too, pad/screenNotation.rules.js), each with the
// syntax, what it means and a small window drawn from its example (the same wireframe the editor's preview draws).
// `open` is what this device remembers (the sheet keeps it).
// -> help: { open, lead, entries: [{ key, syntax, meaning, example, wire }] }    toggle: { open, label }
// ===========================================

import { SCREEN_NOTATION } from '../pad/screenNotation.rules.js';
import { wireframe } from '../pad/padScreen.rules.js';

const LABEL = 'Screen syntax';

export const screenSyntaxToggle = ({ open = false } = {}) => ({ open: !!open, label: LABEL });

// A window to draw an example in: the first line is the title, so an example that is not a title goes under a plain one
const windowOf = e => wireframe(e.key === 'title' ? e.example : `Screen\n${e.example}`);

export function screenSyntaxHelp({ open = false } = {}) {
  return {
    open: !!open,
    lead: 'Tap one to add it where the cursor is.',
    entries: SCREEN_NOTATION.map(e => ({ key: e.key, syntax: e.syntax, meaning: e.meaning, example: e.example, wire: { key: `syntax:${e.key}`, ...windowOf(e) } }))
  };
}
