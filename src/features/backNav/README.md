# Back navigation

Android's Back button (an installed PWA exits on Back) stays inside Event Book.

- **A link opens with the bookshelves underneath.** When the app is opened by `?book=`, `?m=`, `?pub=`, `?review=` or `?live`, the link's own history entry becomes the bookshelves and the link's screen is pushed on top, so the first Back lands on the shelves.
- **Screens are history entries.** Bookshelves, a book, a slice page, the preface: moving between them pushes an entry, and Back restores the previous one. `‹` and the Bookshelves link, when they return to the screen just below, step back instead of piling up entries. Board / Outline / Pad inside one book are tabs: they replace the entry.
- **Sheets are entries.** Opening a sheet pushes a marker; Back closes the top sheet (as a tap outside would, so a sheet holding a draft stays); closing it another way takes the marker away.
- On the bookshelves with nothing open, Back leaves the app as before.
- Not covered: the burger menu, the event log and the FAB menu (not sheets).

Files: `backNav.js` (the whole thing). Hooks, each marked `feature: back-nav`: `main.js` (init, `restoreScreen`, the render hook) and `ui/feed.js` (`screenOnShow`).

## To remove

1. Delete this folder and `tests/back-nav.test.js`, `tests/feature-back-nav-boundary.test.js`.
2. Delete every line marked `feature: back-nav` in `src/main.js` and `src/ui/feed.js`.
