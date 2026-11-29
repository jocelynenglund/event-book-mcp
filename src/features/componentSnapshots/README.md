# Components on their screens

A build book keeps how each component looked in its build's tests, and shows it on its screen's sticky. Plan: library book
`m_mx0dumbniiopb` (chapter "Show what each screen draws").

- **Record Component Snapshot** (`ComponentSnapshotRecorded { app, component, view, screen, html, edition, commit }`): the component test
  (`thenComponent`, tests/gwt/gwt.mjs) exports the HTML its component drew from its view as `then.html` (sanitised: no scripts, handlers,
  embeds or links out; inline styles stay; at most 20 KB, else `then.htmlSkipped`). Posting the build book (`tools/build-book.mjs`) records one
  event per component per screen that reaches it (its Used by), before the edition is published, at most 200 KB per build (it says how many were
  left out). Refused (skipped, with a note): "‹x› isn't drawn on any screen", "‹x› drew nothing", "‹x› is over 20 KB".
- **Screen Components** (view `screenComponents.read.js`, part `screenComponentsStrip`): small renderings of the components drawn on a screen,
  newest edition only (a model snapshot starts the edition over; `projection.js`). On the Board a screen sticky shows its own component's; in the
  sticky's sheet (a build book is read only: `readOnly/sheet.js`) all the components on its screens.
- **Component Look** (view `componentLook.read.js`, part `componentLookLarge`): a tap on a small one in the sheet opens it large, with its view's name.
- A rendering is a sandboxed iframe (`sandbox=""`, a CSP of styles and data images only): nothing drawn at build time can run. Event Book's own
  book also gets its `styles.css`; other apps' renderings use their inline styles.
- Plans (non-build books) have no snapshots, so nothing shows.

## Where it hooks in (lines marked `// feature: component-snapshots`)

`core/projections.js` (2), `features/snapshot/keys.js` (1), `features/board/boardLaneStickies.read.js` (2) and `board.parts.js` (2),
`features/readOnly/sheet.js` (3), `tools/build-book.mjs` (5), `styles.css` (`.cs-*`), tests/gwt/gwt.mjs (3).

## To remove

Delete this folder and every line marked `feature: component-snapshots` (tests/gwt/component-snapshots.test.mjs, tests/component-snapshots.test.js
and tests/feature-component-snapshots-boundary.test.js too). Books that already have the events ignore them.
