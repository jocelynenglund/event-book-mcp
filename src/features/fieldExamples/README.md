# Field examples: the drafted happy case

A field can carry an example (`size: Large`; parsing and storage are core: `core/constants.js` `splitExample`, `PropertyAdded` / `PropertyUpdated` `example`). This feature turns examples into a slice's first scenario.

**Type words are not examples.** After the colon a type name stays a type, in any case: `string number decimal boolean date guid array object image`, and `int integer float double long` (number), `text str` (string), `bool` (boolean), `datetime timestamp` (date), `uuid` (guid), `list` (array). Someone who means the word quotes it: `kind: "text"`. Pad notes and the plain-text model file read the same words.

- **Drafted** when a live change (the property sheet, the outline's add and edit forms, the board's "Several…", the goal's make-slice sheet, the agent tools) gives examples to a slice that has a command and an event, or a view and the events it reads, and has no scenario. Same undo step. Never on import, open or replay.
- **What it says:** change: Given the earlier events the command's fields come from, plus the automation's trigger (nothing when there are neither); When the command; Then the event. A command field mapped from an event needs that event; an unmapped `^field` needs the nearest earlier event with that name (one already in the Given is reused). The command and event take those examples where they have none of their own. No event to supply a field: no draft. Mapping and earlier-mark changes (the field sheets, apply_fix, map_field) bring the draft up to date. View: Given the events it reads; Then the view. A field without its own example takes the same-named one from the other side; with none, it stays blank.
- **A draft** (`ScenarioAdded {draft: true}`) is not a scenario yet: refining, counts, specs, proofs, Compare and exports leave it out (`getScenariosForSlice`); screens list it (`getScenariosShown`) with "Draft" and "Looks right" (`ScenarioDraftConfirmed`). Any edit of it confirms it. While only a draft exists, changed examples update it. A deleted draft does not come back (`slice.draftDeclined`).
- **Scenario editor:** an empty value's box suggests the example that field already has in the book (a placeholder, never saved by itself).

| View (file) | Component (`fieldExamples.parts.js`) |
| --- | --- |
| Draft Check (`draftCheck.read.js`) | `draftStrip` |

Tests: `tests/gwt/field-examples.test.mjs`, `tests/field-examples.test.js` (browser), `tests/mcp-field-examples.test.js`, `tests/feature-field-examples-boundary.test.js`.

## Hooks outside this folder

Lines marked `feature: field-examples` (`grep -rn "feature: field-examples" src tools`).

## To remove

1. Delete this folder, the four test files above.
2. Delete every line marked `feature: field-examples`, restoring `getScenariosForSlice` where a screen used `getScenariosShown`. Keep the `draft` filters if books with drafts should not show them as written scenarios.
