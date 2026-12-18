# EMD (import and export)

Event Book reads and writes EMD, the Event Model Diagram markdown (`.emd.md`, eventmodeling.ai/emd), so a model can move between an EMD tool and Event Book both ways.
Plan: "EMD import and export" (m_mxteqktoahgnz).

- **☰ → Import…** with a file named `*.emd.md` makes a **new book** (named from `# EMD: <name>`), then a **summary sheet** says what came in (chapters, slices) and lists every line it could not read.
  A file with no Diagram table is refused ("Not an EMD file: …") and nothing is created. Refined is never set.
- **☰ → Export… → EMD (.emd.md)** downloads `<Book name>.emd.md`.
- **Agent tools**: `import_file {path}` reads an `.emd.md` (a `# EMD:` title), `export_file {format: "emd", path?}` writes one (tools/eventpad-mcp, server 0.47.0).

## What is here

| File | What |
| --- | --- |
| `emd.parse.rules.js` | `parse(text)` → the title, lists, the Diagram table's columns and their items, arrows, properties, and what it could not read (`skipped`). Pure and lenient (dashes, spacing, bold, `<br>` or ", " between items, `->` arrows, no title, no lists). |
| `emd.model.rules.js` | `toModel(parsed)` → the clean model JSON (`event-book-model`) the model JSON import builds, so an EMD import behaves like every other import. Pure. |
| `emd.render.rules.js` | `render(model)` → `{ fileName, text, leftOut }` from the clean model JSON. Pure. |
| `emd.command.js` | Import EMD File (through the model JSON import) and Export EMD. |
| `emdImportSummary.read.js` | the view behind the summary (EMD Import Summary); `emdOfTheBook.read.js` the file the export writes (EMD Of The Book) and the Export format's words. |
| `emd.parts.js` | the summary's component. `sheet.js` the sheet and the taps, `emd.styles.js` the CSS, `emd.mcp.js` the agent side. |

## How EMD maps to the book

| EMD | Event Book |
| --- | --- |
| `# EMD: name` | the book's name (no title: the file's name) |
| WFL (the Diagram's WFL row, else the WFLs list's ranges, else the column before) | chapter, in order; a column with no WFL goes in the chapter "Slices" |
| SLC with a COM / only an RMO / a PRO | change slice / view slice / automation, named by its command / view / processor |
| SCR, COM, RMO, EVT, PRO | screen, command, read model, event, processor |
| LBA lane (an SVC) | the chapter's context: the SVC of most of its events (several: the most common, and a line says so) |
| UBA lane (a USR) | the screen's description, "Used by Customer." (Event Book has no named users); export reads it back into the UBA row |
| arrow EVT → RMO | the view reads that event (it is put on the view's slice); EVT → PRO the automation's trigger; RMO → PRO a view it reads |
| Properties `name = value` | the field names on the sticky; the values go on its description as `Example: name = value, …` (a sticky has no example slot; 300 characters at most). A screen's properties text becomes its description |
| anything else (an unknown prefix or row, a second command in a slice, a column with nothing to build a slice of, a property for nothing) | listed in the summary with its SLC, never dropped silently |

Export is the same table the other way: chapter → WFL, slice → `SLC<chapter>.<n>`, chapter context → SVC (the LBA row), a screen "Used by X." → USR X, fields → Properties (values from the sticky's first scenario that has any, else its `Example:` description), a view's events → arrows from the slice that records them.
What EMD has no place for (scenarios, slice notes, sticky descriptions, field types, Refined marks, a trigger no slice records) is counted on one closing HTML comment line, which markdown readers do not show: `<!-- Not in EMD: 2 Given/When/Then scenarios (EMD has no place for them) -->`. Nothing left out, no line.

## Hooks outside this folder

Every one is a single line marked `feature: emd` (`grep -rn "feature: emd" src tools`): `eventLog/panel.js` (2: a `*.emd.md` picked in Import), `exportSheet/index.js` (2: the format),
`tools/eventpad-mcp/server.mjs` (4: the import, the two uses, the descriptions) and the two agent READMEs (1 row each). `tests/feature-emd-boundary.test.js` keeps it so.
It uses the model JSON feature's import and render (`modelJson/`), so removing that feature removes this one.

## To remove

1. Delete this folder: `src/features/emd/`.
2. Delete the tests: `tests/gwt/emd.test.mjs`, `tests/emd-rules.test.js`, `tests/mcp-emd.test.js`, `tests/emd-sheet.test.js` and `tests/feature-emd-boundary.test.js`.
3. Delete every line marked `feature: emd`.
4. The agent server's version (0.47.0, the release that added it) is asserted by a few tests; `llms.txt` and `llm.txt` have one sentence about EMD.

A slice made by an EMD import is an ordinary slice (the view-slice screen on model JSON import and export, added with this feature, stays). Nothing is stored in a book by this feature, so books made with it open as before.
