# Reader

The book read **one slice at a time, like pages**: the fifth entry of the view switch (and ☰), with a glasses icon. The left page is the slice (its number
and kind, name, story, and its stickies in the order they read with their fields and example values); the right page its scenarios (Given, When, Then; a
refusal as "Refused: <reason>", a list view's rows as a small table). "Contents" (every chapter, the one being read opened on its slices) sits at the left on a desk and, on a phone, behind a Contents button in the header, Previous / Next (or ← →, or a
sideways swipe) turn the page in book order across chapters. Plan: "Reader: read a book one slice at a time, like pages" (m_mxdcwoqoy2cec).

- **Desktop**: an open book, two pages, contents beside it (a « folds them away, a » tab or the Contents button brings them back; remembered per device in `eventpad_reader_contents`), a progress line under the header, Previous / Next below.
- **Phone upright** (up to 640 px wide): one column, the slice then its scenarios, Previous / Next in a bar at the bottom.
- **Phone sideways** (landscape, up to 520 px high): the two pages, ‹ and › at the edges.
- **Read only**: nothing here edits. "↗ On the Board" shows the slice on the Board. Every slice is shown (folds and filters of the Board do not apply).
- Opening the Reader starts at the slice last opened on its own page (Slice page), else the first. An empty book says "Nothing to read yet · add a slice on the Board".

No events: navigation is not recorded. Which slice is on show is this device's, in memory (`view.js`), handed to each view as a query.

## Views and their components

| View (file) | Component (`reader.parts.js`) |
| --- | --- |
| Reader Header (`readerHeader.read.js`) | `readerHeader` |
| Reader Slice Page (`readerSlicePage.read.js`) | `readerSlicePage` |
| Reader Screen Mock (`readerScreenMock.read.js`) | `readerScreenMock` |
| Reader Scenarios (`readerScenarios.read.js`) | `readerScenarios` |
| Reader Chapter Contents (`readerChapterContents.read.js`) | `readerChapterContents` |
| Reader Turn (`readerTurn.read.js`) | `readerTurn` |

**The slice's screen is drawn, not noted.** When the slice has a screen, the left page draws it as a window (its title, its views as boxes with their fields, inputs,
pick-one and hidden fields, buttons, text: the same picture Pages shows) in the place of the screen's note: first in a change (screen, command, event), last in a view
(events, read model, screen). The drawing is the Pad's `Screen wireframe` (`pad/screenWire.parts.js`) fed by `pad/padScreen.rules.js`, shared with Pages and the Board; Reader
depends on the Pad for it, not on Pages, so both stay deletable. A slice with no screen draws no window; a screen with no sketch is an empty window named after it. It is a
picture: no control in it. Only the slice's first screen is drawn; any further screen stays a note.

`reader.rules.js` says which slice a page shows (the one asked for, else the first). `view.js` is the screen (registered with `registerView`); its styles
(`reader.styles.js`) are handed over on registration. Tests: `tests/gwt/reader-views.test.mjs`, `tests/gwt/reader-components.test.mjs`, `tests/reader.test.js`.

## How it hooks in

Everything outside this folder that knows about the Reader is **one line carrying the marker `// feature: reader`**: the import and the `registerView`
call in `src/main.js`. `tests/feature-reader-boundary.test.js` keeps it so, and removes the folder and the marked lines from a copy of `src/` to check
that the app still bundles. (`registerView` takes an optional `icon` for the switch button: a general option of `ui/feed.js`, not marked.)

## To remove the Reader

1. Delete this folder: `src/features/reader/`.
2. Delete the tests: `tests/reader.test.js`, `tests/feature-reader-boundary.test.js`, `tests/gwt/reader-views.test.mjs`, `tests/gwt/reader-components.test.mjs`.
3. Remove the lines marked `feature: reader`: `src/main.js` (2) and `tests/gwt/usedBy.mjs` (1).
4. Tests that name the Reader button or menu item: the switch lists in `tests/pad.test.js` and `tests/literature.test.js` (`Board, Outline, Pad, Pages, Reader`),
   `tests/menu.test.js` if it lists ☰, `tests/screen-pass.test.js` (the `Reader` screen) and `"Reader"` in `docs/screen-pass.json`.

`grep -rn "feature: reader" src tests` lists the lines.
