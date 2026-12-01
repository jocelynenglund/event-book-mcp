# Sticky descriptions (a short description on an event, command, view, automation or screen)

Jocelyn, 2026-12-01: "should we add optional descriptions to events?" → "just build it". A slice already has a description (behind its ⓘ); now a
sticky may carry one of its own: what it means, in a line or two. It is the sticky's, so it reads the same in every slice the sticky is on.

- **The event** `StickyDescribed { elementId, description }`: at most 300 characters, trimmed, `""` clears it, the newest wins. Projected onto
  `state.elements[id].description`. Allowed on events, commands, read models, automations (processors) and screens.
- **Describe Sticky** (`stickyDescriptions.command.js`, the pure rule `decideDescribe` in `stickyDescriptions.rules.js`): refused, recording nothing,
  for a sticky that is gone, a kind that takes none, more than 300 characters, and words it already has (or clearing none). One event, one undo step.
  It counts as an edit to every slice the sticky is on (a Refined slice is no longer Refined).
- **Edit**: the sticky's ⋮ menu (board, Outline, Slice page: wherever a sticky is tapped to edit) has a *Description* box, optional, saved when
  you leave it (`stickyDescriptions.sheet.js`).
- **Show**: a ¶ on the Board sticky with the words as its tooltip; the words under the Outline row; the words under the sticky's name on the Slice
  page; the read sheet already shows `description` in full. Home summaries don't carry element text, so they don't grow.
- **Exports**: model JSON writes `description` on the screen, command, view, processor and each event (left out when there is none); the plain-text model (v1.1) writes a
  line `  > words` under the sticky (one per line of the words). Both imports read it back, onto the stickies they make (a sticky in several slices keeps
  its first words; words over 300 characters are said back as a skipped line). Public snapshots and share links keep it: it is model content.
  A sticky copied into another book, or a built book's adopted, takes it along (`core/carriedEvents.js`).
- **Agent tools** (`stickyDescriptions.mcp.js`): `set_fields` and `rename_sticky` take an optional `description` (the sticky is found the same way,
  with `slice` and `kind`; checked first, recorded after; `""` clears it); the outline lists a slice's described stickies under it.

## What is here

| File | What |
| --- | --- |
| `stickyDescriptions.events.js` / `.projection.js` | the event and what it does to the book |
| `stickyDescriptions.rules.js` / `.command.js` | Describe Sticky (pure rule, then the command), and what an import puts on its stickies |
| `stickyDescriptionField.read.js` | view **Sticky Description Field** (the ⋮ menu's box), drawn by the component **Sticky description field** |
| `stickyDescriptionOnCard.read.js` | view **Sticky Description On Card** (the Board's ¶), component **Sticky description mark** |
| `outlineStickyDescriptions.read.js` | view **Outline Sticky Descriptions**, component **Outline sticky descriptions** |
| `slicePageStickyDescription.read.js` | view **Slice Page Sticky Description**, component **Slice page sticky description** |
| `stickyDescriptions.parts.js` / `.styles.js` / `.sheet.js` | the components, the CSS and the box's taps |
| `stickyDescriptions.format.js` | how the plain-text model and model JSON write and read it; `stickyDescriptions.carry.js` copies; `stickyDescriptions.mcp.js` the tools |

## Hooks outside this folder

Each a single line marked `feature: sticky-descriptions` (`grep -rn "feature: sticky-descriptions" src tools tests`): `core/constants.js` (2),
`core/projections.js` (2), `core/sliceEdits.js` (1), `core/carriedEvents.js` (2), `elementMenu/sheet.js` (2), `board/boardLaneStickies.read.js` (2),
`board/board.parts.js` (2), `outline/outlineSliceRow.read.js` (2), `outline/outline.parts.js` (2), the desktop Outline's screen file (3), `slicePage/screen.js` (2), `slicePage/rowView.js` (2),
`modelJson/modelJson.render.rules.js` (3, a key in an object), `modelJson/modelJson.command.js` (4), the plain-text model's writer (3), parser (3), plan (2) and importer (2), `tools/eventpad-mcp/server.mjs` (3), and
`tests/gwt/gwt.mjs` (1). No marked line ends a template literal or a bracket: each stands on its own.

## To remove

1. Delete this folder.
2. Delete `tests/gwt/sticky-descriptions.test.mjs`, `tests/mcp-sticky-descriptions.test.js`, `tests/sticky-descriptions.test.js` and
   `tests/feature-sticky-descriptions-boundary.test.js`.
3. Delete every line marked `feature: sticky-descriptions` (the boundary test removes them in a copy and checks every file still parses and the app still draws).
4. The agent server's version (0.33.0, the release that added `description`) is asserted by a few tests.

A book that already holds `StickyDescribed` events opens as before: nothing reads them without the feature, and the words stay in its history.
