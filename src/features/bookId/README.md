# Book id (a book's details show its id)

Jocelyn, 2026-12-14: "this should show the book id so i can make sure i'm deleting the right one".

- A book's details sheet shows its id under the status line (monospace, muted) with a small **Copy** button (`aria-label` "Copy the book id"; it copies, the
  button says "Copied" for a moment and a toast says so; works without the Clipboard API through a select-and-copy fallback).
- The question asked before **Delete model** (More… on a book) names the book and shows its id: `Delete "‹name›" from this device?` and `Book id: ‹id›`.
- No events and no server: the id is the book's own.

| File | What |
|---|---|
| `bookId.read.js` | the view Book Id Line |
| `deleteBookPrompt.read.js` | the view Delete Book Prompt |
| `bookId.parts.js` | the component Book id |
| `index.js` | what the library uses, and the Copy tap |
| `styles.js` | the CSS (`.bkid-*`) |

## Where it hooks in (lines marked `// feature: book-id`)

`features/library/view.js` (the line on the details sheet, the delete question).

## To remove

Delete this folder and every line marked `feature: book-id` (tests/gwt/book-id.test.mjs, tests/book-id.test.js and tests/feature-book-id-boundary.test.js too).
