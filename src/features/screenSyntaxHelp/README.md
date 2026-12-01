# Screen syntax help (an ⓘ in the Edit screen sheet)

The board's **Edit screen** sheet has an ⓘ ("Screen syntax") next to its title. It opens a panel inside the same sheet, between the text box and the preview, so what was typed stays. Each entry shows the syntax (monospace), what it means and a small window drawn from its example by the same wireframe as the preview. Tapping an entry adds its example on a line of its own at the cursor and the preview redraws. Open or closed is remembered on the device (localStorage).

The list of notations is one shared list, `src/features/pad/screenNotation.rules.js` (the pick-one, pick-many, hidden, required, optional and image entries come from the field feature's own notation file). The Pad guide's Screen entry reads it too, so the two cannot drift.

| View (file) | Component (`screenSyntaxHelp.parts.js`) |
| --- | --- |
| Screen Syntax Toggle (`screenSyntaxHelp.read.js`) | `screenSyntaxToggle` |
| Screen Syntax Help (`screenSyntaxHelp.read.js`) | `screenSyntaxHelp` |

Tests: `tests/gwt/screen-syntax-help.test.mjs` (views, component tests), `tests/screen-syntax-help.test.js` (browser: open Edit screen, ⓘ, tap an entry, text kept), `tests/feature-screen-syntax-help-boundary.test.js`.

## Hooks outside this folder

Two lines in `features/pad/screenText.sheet.js` marked `feature: screen-syntax-help` (the import and `mountScreenSyntaxHelp(box)`).
The shared notation list (`pad/screenNotation.rules.js`) and the Pad guide reading it stay when this is removed.

## To remove

1. Delete this folder, `tests/gwt/screen-syntax-help.test.mjs`, `tests/screen-syntax-help.test.js` and `tests/feature-screen-syntax-help-boundary.test.js`.
2. Delete every line marked `feature: screen-syntax-help` (`grep -rn "feature: screen-syntax-help" src`; each a whole line).
