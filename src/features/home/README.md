# Home (the Bookshelves page)

The page Event Book opens on once you have books: a calmer header, **On your desk**, **This week**, open shelves, and one row for the
books that are only in your library. Everything here is drawn from views (`<name>.read.js`) by components (`home.parts.js`);
`home.screen.js` only composes them, and the taps are in `home.tap.js`.

- **Header.** The app's header carries ＋ New (drawn by `homeNewButton` into `#homeNewSlot`), the account chip and ☰. Refresh, Share the
  bookshelves and Look up a book (the card catalog) are items of ☰ that show only on the Bookshelves (`.hm-only`).
- **On your desk** (`onYourDesk.read.js`): the 5 books changed most recently, as manuscript covers with where each stands (typesetting =
  an agent has it, at the press, on your desk, read only). *All recent →* opens 15.
- **This week** (right column from 1000 px, a card on a phone that starts closed: three numbers and the tray):
  - *Proof sheet* (`proofSheet.read.js`): slices sketched (`SliceCreated`), refined (`SliceMarkedRefined`), built (the slices a build
    book's edition added: its `SlicesBuilt` log, the velocity line's source), scenarios added (`ScenarioAdded`), open questions
    answered (a field given a source: `FieldMapped`, `FieldSourceAdded`, `FieldSetBySystem`, `FieldMarkedQuery`), counted by the
    events' own timestamps, Monday to Sunday, against last week, with a bar for each day. A book that came in as a snapshot has no dated history.
  - *Print runs* (`printRuns.read.js`): the 5 busiest projects (the app before " · " in a book's name); tap one to narrow the shelves to it.
  - *The printing log* (`printingLog.read.js`): the last 6 moves (edition published, build posted, sent to / back from the press,
    rejected, retired). A donation accepted is the server's and has no date on this device, so it is not there.
  - *On the press* (`onThePress.read.js`) and *The editor's tray* (`editorsTray.read.js`: Refine, Questions, Donations for the
    librarian, Retire anyway; a slip at 0 is not drawn; a slip counting one plan goes straight to the action in it (`trayGo.js`), several open `trayList.read.js`
    (newest change first, each row "plan · N to refine" and the same action); Donations go to the public library. The actions: Refine
    = the plan's Outline showing only the slices waiting for a Refined tick (stage filter `tick`, scenarios and not refined: the tray's own
    definition), scrolled to the first; Questions = the Outline with the open questions on, at the first slice with one; Retire anyway =
    that plan's own Retire anyway sheet).
- **The shelves.** Published, Drafts and the Public library are narrow bookcases (one row, *Show all →* opens them). The four tabs became
  a quiet filter (`shelfFilter.read.js`: All / Published / Drafts / Reference), the tag chips sit behind its Filter button.
- **Books not here.** The sync feature draws one dashed row (`missingBooksRow`) that opens the list on its own sheet (search, tags,
  Download all).
- **A library with no book of its own** (no book holds an event): *Start your first book* (`startFirstBook.read.js`), a blank proof sheet,
  the empty coffee table and the Public library with its first two books (`firstSamples.read.js`). A first visit with no account still gets
  the public library's welcome page.
- The page leaves an empty slot for the house sign (its first child, `.home-sign-slot`): the house feature fills it.

## How it starts fast (book summaries)

The page never replays a book to draw itself. Each book has one small **summary** (`bookSummary.js`): what the shelves' spine says of it, its name and
kind, where it stands (desk, press, typesetting), its dated happenings (two weeks of them, the last six moves), and what waits on the editor
(slices to refine, open questions, a plan worth checking against a newer build). It is remembered on this device (`eventpad_book_summaries`) by the
book's **stamp** (the library index's `updatedAt` and the stored size, `bookStamps()` in the event store: they change whenever its events do).
A start draws from the remembered summaries and parses no book that has not changed; a book without a fresh one is worked out then, and only that book.
Each view reads only its own part of a summary, and the store parses a stream the first time something asks for its events (`streamsParsed()`).
`booksOnDevice()` hands books out with `events` and `state` as getters, so asking for them is the visible cost. Bump `SUMMARY_VERSION` when what a
summary holds changes.

The editor's tray's **Retire anyway** count needs a plan set against its app's whole newest build, which is costly: `retireCheck.js` remembers the
answer in the plan's summary with the build it was worked out against, and checks the plans whose answer is missing or out of date one at a time when
the browser is idle after the page is drawn, then draws the tray again. Until then the last answer stands.

## To remove

Delete this folder and `tests/feature-home-boundary.test.js`, the `tests/gwt/home*.test.mjs` files, then remove the lines marked
`feature: home` (in `src/features/library/view.js`, `screen.js`, `rowView.js`, `src/core/eventStore.js`, `index.html`; the summary a book may carry
is read by `screen.js` and `retiredShelf.read.js` only when there). Removing the hooks takes the new page
with them: bring the previous Bookshelves back from git history (the header buttons, the chips and the shelves drawn in `renderLibrary`),
because this feature *is* that page.
