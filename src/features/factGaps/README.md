# Fact gaps (a fact book can have gaps too)

Jocelyn, 2026-12-07: "gaps should also be in fact books no?" A recipe drawn as a fact book (steps = commands, what a step makes = event, fields mapped from
earlier events) needs "this field must come from somewhere and doesn't yet" or "a step is missing here" as a visible open point the person fills.
Literature books already had gaps (a whole empty point named by its question); fact books get the same word on a slice or on one field.

## What is stored (the literature book's two events, with a `gapId`)

| Event | Data | Meaning |
| --- | --- | --- |
| `GapAdded` | `{ gapId, n, sliceId, elementId?, field?, question, by }` | the slice (no field) or one field of one of its stickies has a gap, G`n`, with a short note |
| `GapFilled` | `{ gapId, sliceId, by, text }` | somebody filled it, with what was missing (`text`) or empty: just done |

An event without `gapId` is a literature gap and goes the old way. The projection (`factGaps.projection.js`) keeps `slice.factGaps` on the slice, so snapshots,
copies and a deleted slice carry them without a key of their own. Filling a gap is not an edit of the slice (it does not take Refined back).
Commands (`factGaps.command.js`, rules in `factGaps.rules.js`): **Add Gap** (refused: a literature book, no such slice, no note, no such sticky or field,
two stickies carry the field) and **Fill Gap** (refused: no such gap, filled already).

## Where it shows

An open gap is an **open question** (`factGaps.questions.js` adds it to the field-sources list): it counts in the slice's, chapter's and book's open questions (and goes
away with the Open questions switch like the others), a field gap shows as the field's ⚠, and the fix list has a row with **Fill it…**.

- **Board**: a dashed mark under the slice header (`◌ G1 note`, two named, "+N"), tap to fill. Component `Board fact gap marks`, view `boardFactGapMarks.read.js`.
- **Outline** (phone and desktop): `Gap G1 · Place Order · orderId  note` lines under the slice. Component `Outline fact gap lines`, view `outlineFactGapLines.read.js`.
- **Add**: a slice's ⋮ → **Mark a gap…** (the sheet picks the step itself or one of its fields) (`markGapMenuOption.read.js`, `markGapSheet.read.js`).
- **Fill**: the mark, the ⚠ or the fix list opens the **Fact gap sheet** (`factGapSheet.read.js`): write what was missing or leave it empty, **Fill it**. One undo step. `factGaps.sheet.js` is the taps.

## Agent tools (`tools/eventpad-mcp`, server 0.38.0)

`add_gap {slice, note, field?, sticky?}` and `fill_gap {gap: "G1", answer?}` on a fact book (`factGaps.mcp.js`); the outline lists `? gap G1 …` under its slice; `apply_fix gapfill|<gap>` does the same as fill_gap.
In a literature book both work as before (the author alone fills).

## Where it hooks in (lines marked `// feature: fact-gaps`)

`core/projections.js` (4), `core/sliceEdits.js` (1), `fieldSources/rules.js` (2), `fieldSources/fixes.parts.js`, `fixes.command.js` (4), `fieldGapSheet.read.js`, `sheet.js` (2),
the board's header (`boardSliceHeaderFields.read.js`, `board.parts.js`), the Outline (`outlineSliceRow.read.js`, `outline.parts.js`, the desktop outline's screen), `board/sheets/sliceMenu.js`, `main.js`, `tools/eventpad-mcp/server.mjs`, `tests/gwt/gwt.mjs`.

## To remove

Delete this folder, `tests/gwt/fact-gaps.test.mjs`, `tests/fact-gaps.test.js`, `tests/mcp-fact-gaps.test.js` and `tests/feature-fact-gaps-boundary.test.js`, then every line marked
`feature: fact-gaps` (`grep -rn "feature: fact-gaps" src tools tests`). Books that already have such gap events: the events then read as literature gaps on a slice, which a fact book ignores
(`tests/feature-fact-gaps-boundary.test.js` removes the feature from a copy of `src/` to prove the app still builds and projects).
