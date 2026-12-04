
# Chapter context (a system or module a chapter belongs to; a context can be an external system)

Jocelyn, 2026-12-03: "adding context to a chapter ... marking the context as external? like an external system can be modeled so we see what's
happening but our own chapters might have different modules". Then: "chapter only is fine. Chapters should be context focused. let's keep it tags for now."
A chapter can be put in a **context** ("Orders", "Horizon"); a context can be marked **external**: a system we do not build, modelled so we see what happens there.

## What is stored

| Event | Data | Meaning |
| --- | --- | --- |
| `ChapterContextSet` | `{ chapterId, context }` | the chapter is in the context (trimmed; `""` takes it out) |
| `ContextMarkedExternal` | `{ context }` | the context is an external system |
| `ContextMarkedInternal` | `{ context }` | the context is ours again |

The projection (`chapterContext.projection.js`) keeps `state.chapterContexts` (`{ chapterId: 'Horizon' }`) and `state.externalContexts` (`['Horizon']`),
**apart from the chapters**. Names match without regard to case; the first spelling written is kept. A deleted chapter leaves its context. Commands
(`chapterContext.command.js`, rules in `chapterContext.rules.js`, pure): **Set Chapter Context** (refused: no such chapter, already in it, nothing to clear),
**Mark Context External** and **Mark Context Internal** (refused: no chapter has that context, already so).

## What "external" does

The chapters of an external context are in the book to be seen, not planned here:

- the board shows no stage tab on their slices (`sliceStage` returns nothing), and their columns are lightly hatched; their header is muted and carries the tag `HORIZON · EXTERNAL`;
- the bottom bar's To refine / Ready / Done counts, the stage filter, the home page's "to refine" and "open questions" counts and the Outline's chapter count leave them out;
- `generate_specs` lists none of their slices, Compare matches none of them, and Retire does not count them as unbuilt or unmatched;
- the information completeness check asks nothing of them (no gaps, no Refined nudge), so every event in them is a source for another chapter's fields, as an external event is.

## Where it shows

| View (file) | Component (`chapterContext.parts.js`) |
| --- | --- |
| Chapter Context Tag (`chapterContextTag.read.js`) | `chapterContextTagChip`: the small tag in the board's pinned chapter title (after the slice count and the work item chip), and in the Outline's chapter header |
| Chapter External Backdrop (`chapterExternalBackdrop.read.js`) | `chapterExternalBackdropBand`: the light hatching under an external chapter's columns |
| Context Menu Option (`contextMenuOption.read.js`) | `contextMenuOptionRow`: "Context…" in a chapter's ⋮ menu |
| Context Sheet (`contextSheet.read.js`) | `contextSheetBox`: one field (Enter saves), the book's contexts as chips, Clear, and the switch "External system (we do not build it)" with "Applies to every chapter in Horizon (2)" |
| Outline Context Heading (`outlineContextHeading.read.js`) | `outlineContextHeadingBand`: the heading over a group when the Outline is grouped |
| Group By Context Option (`groupByContextOption.read.js`) | `groupByContextToggle`: the Outline's "Group by context" switch (a device's own choice) |
| Outline Context Groups (`outlineContextGroups.read.js`) | no component: the Outline Layout with its chapters grouped by context |

`chapterContext.sheet.js` is the taps (one capture listener on the document). `chapterContext.styles.js` is the look: neutral tokens only (the accent is the
user's own), light and dark.

## Files and copies

| | Context |
| --- | --- |
| clean JSON (☰ → Export → JSON) | `context` on each chapter, `externalContexts` on the book; the import reads them |
| plain-text model file | on the chapter's heading: `## Order pool {context: Horizon · external}`; the import reads it |
| plan file (`eventbook-plan/1`), `add_steps` | `context` on a chapter, `externalContexts` on the plan; `add_steps` takes `context` |
| `.eventbook`, share links, snapshots | kept (`chapterContexts`, `externalContexts` are snapshot keys) |
| share pictures | the tag under the chapter's name (board) and beside it (outline picture) |
| **public library** | **kept**: contexts are part of the model, not private |

## Agent tools (`tools/eventpad-mcp`, server 0.36.0)

`set_chapter_context { chapter, context }` and `mark_context_external { context, external: true|false }` (`chapterContext.mcp.js`); the `outline` shows `[Horizon · external]` after a chapter's name.

## Where it hooks in (lines marked `// feature: chapter-context`)

`core/constants.js` (2), `core/projections.js` (2), `features/snapshot/keys.js`, `shareLink/read.js`, the board (`board/view.js`, `board.parts.js`, `sheets/chapters.js`), the Outline (`outline/view.js`,
`outline.parts.js`, the desktop screen), `sliceStage` and `filter/stage.js` (no stage), `fieldSources/rules.js`, `specs/generate.js`, `compare/diff.js`, `retire/*`, `home/bookSummary.js`, `home/tray.rules.js`,
the Outline's chapter count, the exports (`modelJson`, `modelMd`, `planFile/build.js`), the share pictures, `main.js`, `tools/eventpad-mcp/server.mjs`, `tests/gwt/gwt.mjs`.

## To remove

Delete this folder, `tests/gwt/chapter-context.test.mjs`, `tests/chapter-context.browser.test.js`, `tests/mcp-chapter-context.test.js` and `tests/feature-chapter-context-boundary.test.js`, then every line marked
`feature: chapter-context` (`grep -rn "feature: chapter-context" src tools tests`). Books that already have the events: `core/projections.js` ignores an event type it has no case for, so they
project without contexts (`tests/feature-chapter-context-boundary.test.js` removes the feature from a copy of `src/` to prove it).
