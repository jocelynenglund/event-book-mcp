# Work item links (the book's link, a chapter to a feature, a slice to stories, tasks and bugs)

Jocelyn, 2026-12-03: "a quick way to add Jira / Azure DevOps links" at three levels, "make sure it's also not messy". Pasting a work item's full link
makes **one quiet chip** on the thing it belongs to. The label is worked out from the link: Jira `KEY-123`, Azure DevOps `#123`, any other link its host.

## What is stored

| Event | Data | Meaning |
| --- | --- | --- |
| `WorkItemLinked` | `{ target: 'book'｜'chapter'｜'slice', targetId (null for the book), url, label, kind: 'jira'｜'azure-devops'｜'link', at }` | the thing points at a work item |
| `WorkItemUnlinked` | `{ target, targetId, url }` | the link is taken off |

The projection (`workItemLinks.projection.js`) keeps them in `state.workLinks`, a flat list, **apart from slices and chapters**. A deleted slice's or
chapter's links go with it. Commands (`workItemLinks.command.js`, rules in `workItemLinks.rules.js`, pure): **Link Work Item** (refused: not a full link,
no such slice or chapter, already linked) and **Unlink Work Item** (refused: not linked).

## Where it shows (one chip per thing, tap for the list)

- **Slice**: the board's header (a quiet line above the name; not on a phone's board), the Outline row (phone and desktop), the slice page header.
- **Chapter**: the board's chapter header, after the slice count, **inside the pinned title** (so it stays in view while scrolling right), and the Outline's chapter header. Its slices do not repeat it.
- **Book**: "Book: #5500" on the slice page; in the book's own menu (the ⋮ by its title, "This book") the same line is labelled "Work items". Not on the board.
- A chip reads `↗ SHOP-142`, and `↗ SHOP-142 +1` with more. A tap opens a small sheet listing each link (label and host, opens in a new tab with `rel="noopener noreferrer"`), **Remove** per link and **Link another…**.
- Adding: ⋮ of a slice, a chapter, or the book's menu ("This book") → **Link work item…** → one field (focused; Enter or pasting a link submits; a refusal shows under it).

| View (file) | Component (`workItemLinks.parts.js`) |
| --- | --- |
| Slice Work Links (`sliceWorkLinks.read.js`) | `sliceWorkLinksChip` |
| Chapter Work Link (`chapterWorkLink.read.js`) | `chapterWorkLinkChip` |
| Book Work Link (`bookWorkLink.read.js`) | `bookWorkLinkLine` |
| Work Links Popover (`workLinksPopover.read.js`) | `workLinksPopoverBox` |
| Work Link Sheet (`workLinkSheet.read.js`) | `workLinkSheetBox` |
| Work Link Menu Option (`workLinkMenuOption.read.js`) | `workLinkMenuOptionRow` |

`workItemLinks.sheet.js` is the taps (one capture listener on the document, like Slice stage). `workItemLinks.styles.js` is the look (tokens only, light and dark).

## Files and copies

| | Links |
| --- | --- |
| clean JSON (☰ → Export → JSON), the plain-text model file | **left out** (they draw from explicit fields; `state.workLinks` is not one) |
| `.eventbook` (with history: every event; without: the snapshot keeps `workLinks`) | kept |
| share links (`?m=`) | kept (the book's, and those of the slices and chapters the link shares) |
| **public library** (publish and donate) | **left out**: the server drops `WorkItem…` events and any `workLinks` of a snapshot (`PublicSnapshot.cs`, `PublicSnapshotWorkLinksTests.cs`) |

Boring mode only restyles the home page, which shows no slices or chapters, so it has nothing to change here.

## Agent tools (`tools/eventpad-mcp`, server 0.35.0)

`link_work_item { target: 'book'｜'chapter'｜'slice', chapter?, slice?, url }` and `unlink_work_item { same }` (`workItemLinks.mcp.js`); one undo step each.

## Where it hooks in (lines marked `// feature: work-item-links`)

`core/constants.js` (2), `core/projections.js` (2), `features/snapshot/keys.js` (1), `features/shareLink/read.js` (4), the board's header (`boardSliceHeaderFields.read.js`, `board.parts.js`, `view.js`),
the Outline (`outlineSliceRow.read.js`, `outline.parts.js`, `view.js`), the desktop Outline's screen and its row part, the slice page (`screen.js`, `rowView.js`),
the slice and chapter menus (`sheets/sliceMenu.js`, `sheets/chapters.js`), `main.js` (the start-up taps, and the book's menu: 9), `tools/eventpad-mcp/server.mjs` (2), `tests/gwt/gwt.mjs` (1).
On the server: `PublicSnapshot.cs` (the strip) and its spec.

## To remove

Delete this folder, `tests/gwt/work-item-links.test.mjs`, `tests/work-item-links.test.js`, `tests/mcp-work-item-links.test.js` and `tests/feature-work-item-links-boundary.test.js`, then every line marked
`feature: work-item-links` (`grep -rn "feature: work-item-links" src tools tests`). Leave the server's strip in place (it only drops events and fields this feature writes). Books that already have the
events: `core/projections.js` ignores an event type it has no case for, so they project without links (`tests/feature-work-item-links-boundary.test.js` removes the feature from a copy of `src/` to prove it).
