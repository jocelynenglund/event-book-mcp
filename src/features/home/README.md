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
    librarian, Retire anyway; a slip at 0 is not drawn; a tap opens `trayList.read.js`, or the public library for Donations).
- **The shelves.** Published, Drafts and the Public library are narrow bookcases (one row, *Show all →* opens them). The four tabs became
  a quiet filter (`shelfFilter.read.js`: All / Published / Drafts / Reference), the tag chips sit behind its Filter button.
- **Books not here.** The sync feature draws one dashed row (`missingBooksRow`) that opens the list on its own sheet (search, tags,
  Download all).
- **A library with no book of its own** (no book holds an event): *Start your first book* (`startFirstBook.read.js`), a blank proof sheet,
  the empty coffee table and the Public library with its first two books (`firstSamples.read.js`). A first visit with no account still gets
  the public library's welcome page.
- The page leaves an empty slot for the house sign (its first child, `.home-sign-slot`): the house feature fills it.

## To remove

Delete this folder and `tests/feature-home-boundary.test.js`, the `tests/gwt/home*.test.mjs` files, then remove the lines marked
`feature: home` (in `src/features/library/view.js`, `screen.js`, `rowView.js`, `index.html`). Removing the hooks takes the new page
with them: bring the previous Bookshelves back from git history (the header buttons, the chips and the shelves drawn in `renderLibrary`),
because this feature *is* that page.
