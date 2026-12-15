# Boring mode (☰ → Boring mode)

A per-device switch (off at first, kept in `localStorage` as `eventbook:boring-mode`) that gives the home page a quiet, professional look.
Everything works the same: the same taps (`data-library-action …`), the same views feed it. Decided with Jocelyn, 2026-11-30, from the approved
mockup (variant B): "b for boring good one."

What changes (the playful look is untouched; off puts it back):

- **House sign** → a plain heading "‹House name›" with a muted "est. ‹year›" and a tiny ✎ (opens the same Change-the-sign sheet; `quietHeading.read.js`).
  No house named: no heading at all (the deed stays reachable from About's register).
- **A search field** under the heading, above Recent: full width, a ⌕ icon, "Search books — names, tags, chapters" and a small "/" key hint on desktop (hidden on touch and narrow screens; at least 44px tall). Focusing or typing in it opens the existing card catalog (`library/catalogView.js`, `openCatalog(books, { query })`) with what was typed already in its input; the catalog stays the one search, the field clears when the catalog takes the focus, and the "/" key works as before (`quietSearch.read.js`, `quietSearchTap` in `boring.tap.js`).
- **On your desk** → **Recent**: flat cards, each with name, project, "edited 2h ago" and a neutral status pill (`quietRecent.read.js`).
- **This week** → five stat cards (number, label, change in words, a single-colour bar for each day: `quietStats.read.js`), **Projects** (the print runs:
  `quietProjects.read.js`, a row narrows the shelves), **Activity** (the printing log: `quietActivity.read.js`), **In progress** (on the press:
  `quietInProgress.read.js`) and **To do** (the editor's tray: "Refine · 280 in 22 plans ›", `quietTodo.read.js`; each row goes where the slip goes).
- **The shelves** → plain tables, Published / Drafts / (On loan / Shared with me) / Public library, each with its count and "Show all N →":
  title, project, kind, **where** (▭ This device, ☁ Library, ✎ Checked out, ⇄ On loan to ‹holder›, ⚠ Not saved; a line under the title on a phone; `whereFacts()` in `sync/client.js`, no book read), edited, status, and a ⋮ that opens the book's details and actions (the same menu a spine's ⋯ opens). The row opens the
  book (`quietShelves.read.js`). The filter (All / Published / Drafts / Reference, tags, the project chip), the Retired shelf, the books not on
  this device and the Reference shelf are the home page's own components, restyled by the page.
- Sans-serif throughout, only the app's tokens (so dark mode follows), no paper, stamps, typewriter, wood or tilt.

Left out on purpose: the imprint marks on spines (the table has no spines; a stamped book is not marked there), the velocity line, the "This week"
fold on a phone (the quiet page is always open), and the welcome of a library with no book of its own (it keeps the playful welcome).

## How it is built

Each quiet component (`quiet.parts.js`) draws from one view of its own (`quiet*.read.js`), so views stay 1:1 with components. Each of those views is
a small reshaping of the home page's view it is named after (the desk, the proof sheet, the print runs, the printing log, the press, the tray, the
Library screen), so the data is never forked, and home-fast's summary-based reads stay as they are: nothing here reads a book or its history.
`quiet.screen.js` only composes. `home.screen.js` chooses it when the switch is on.

## To remove

Delete this folder, `tests/feature-boring-mode-boundary.test.js`, `tests/boring-mode.test.js` and `tests/gwt/boring-mode.test.mjs`, then remove the lines
marked `feature: boring-mode` (grep for it: the menu item in `index.html`, the choice in the home page's screen, the heading in the house's index, the ☰ hooks in the library view and the public library's rows). Nothing else changes: the playful page is what the other lines draw.
