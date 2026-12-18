# Chapter links (a link to a chapter or a slice, like an anchor)

Jocelyn, 2026-12-18: "is it possible to get links to chapters? like anchor links?" A chapter's or a slice's ⋮ menu copies a link; opening it
opens the book on the Board, right there.

## The link

`https://eventbook.itsybit.se/?book=<book id>&chapter=<chapter id>` or `…&slice=<slice id>`. The book id is its library id (the same `?book=` link as ever).
The chapter's **id** is used, never its name, so a rename breaks nothing. `&slice=` also takes an S-number (`S2`, as the agents' outline numbers it)
or a short ref (`#3x66g`); a slice wins when a link names both.

A book that is **only on this device** (not in the library) gets its device id: the link is copied anyway, the toast says "Link copied — it opens on this device until the book is in your library",
and opening it on this device opens the book from here (no sign-in). A **shared copy** (`?m=`) does not take `&chapter=`: its address keeps its own preview state, so it is left out.

## Landing

`sync/view.js` takes `chapter` and `slice` out of the address with `book` and `do` (one `history.replaceState`), opens the book, and `landOnLink` goes to the Board:
the chapter is unfolded if it was folded, scrolled to and outlined for a moment; a slice goes through the Board's own slice focus (on a phone too). A chapter or slice
that isn't in the book: the book opens as usual and a toast says "That chapter isn't in this book any more" (or "That slice…").

## Where it shows

| View (file) | Component (`chapterLinks.parts.js`) |
| --- | --- |
| Chapter Link Menu Option (`chapterLinkMenuOption.read.js`) | `chapterLinkOption`: "Copy link to this chapter" in a chapter's ⋮ menu (board and Outline, and in a book that can't be changed here) |
| Slice Link Menu Option (`sliceLinkMenuOption.read.js`) | `sliceLinkOption`: "Copy link to this slice" in a slice's ⋮ menu |
| Link Landing (`linkLanding.read.js`) | none: what the address's `&chapter=` / `&slice=` lead to (chapter, slice, or missing with its toast) |

`chapterLinks.wire.js` is the tap (copy, close the menu, toast), the address and the landing. `chapterLinks.rules.js` builds the link and finds a slice by id, S-number or ref.

## Agent tools (`tools/eventpad-mcp`, server 0.45.0)

`outline` prints `link: <url>` under each chapter heading when the book is in the library.

## Hooks outside this folder (lines marked `// feature: chapter-links`)

`board/sheets/chapters.js`, `board/sheets/sliceMenu.js`, `sync/view.js`, `tools/eventpad-mcp/server.mjs`.

## To remove

Delete this folder, `tests/gwt/chapter-links.test.mjs`, `tests/chapter-links.browser.test.js`, `tests/mcp-chapter-links.test.js` and `tests/feature-chapter-links-boundary.test.js`,
then every line marked `feature: chapter-links` (`grep -rn "feature: chapter-links" src tools tests`).
