# Imprint (the press stamps every new book)

A book carries the mark of the press that made it. Decided with Jocelyn, 2026-11-29: "on book creation it should stamp the press".

- **The event**: `ImprintStamped {house, houseId, initials, style, colour, established, at}` in the book's own history: the house's name and its
  initials, the sign's style and colour, the year. **Never who signed the deed** (`signedBy`), the top line or the trade line.
- **Stamp Imprint** (`imprint.rules.js` `decideStampImprint`, pure): Given a house (this device's newest deed, read through the house feature's own
  export) → When Stamp Imprint → Then `ImprintStamped`. Refused: no house ("Name your house first"); the book's
  newest stamp is already this house's ("This book already carries your press": no duplicates). Another house later appends a new stamp, and the
  newest wins. A stamp is a moment: changing the house's sign later does not restamp books it already stamped.
- **Where a book is stamped** (`stampNewBook()` right after the book exists, quietly nothing when there is no house):
  - ＋ New (Fact book, Literature) on the shelves, and the first visit's "Start your own" (Sketch on the Pad, Start on the Board, Hand it to your AI agent)
  - Take a copy from the public library, and Add a shared link (the copy takes the taker's press; the donor's stamp stays in its history, the newest wins)
  - Imports: an `.eventbook` file, a model JSON, a model `.md`, an Event Book model file in Import Test Export, a plan file, a draft `.md` (literature)
  - A new plan started from a build book
  - **Not stamped, on purpose**: books that come from an account (sync, shared with you, review, live books); Duplicate, Start next draft, Restore from the
    replay (they copy a history that already carries its stamp); build books made from test exports; the agent tools (no browser, no house).
- **Existing books are not stamped by themselves.** A book's details sheet (a button) and its More… menu (a row) offer **Stamp with my press**,
  only when this device has a house and the book's newest stamp is not already that house's.
- **Shown, quietly**: a colophon (a thin rule, "Published by", a 44px seal in the house sign's style: stone engraved, iron a black ring with cream initials, bronze raised, hanging
  the board colour; the house name in spaced small caps; "est. ‹year› · stamped ‹date›"; all centred; tapping it opens the house register when the stamp is YOURS, else a small read-only card "Stamped by ‹House› · est. ‹year› · ‹date›") in the outline's title area (above the bottom bar on a phone, in the rail on a desktop) and in the book's details sheet; a tiny
  roundel with the initials at the foot of the spine on the shelves; the same line on an "On your desk" cover.
- **Exports**: the clean model JSON and the Markdown export are built from the model, so they carry no imprint (it is metadata). The `.eventbook` file keeps it (it
  is an event). **Public library**: the server's snapshot drops talk, bookkeeping and identity fields by name and keeps every other event, so the
  stamp stays in a public snapshot: only the house name, initials, style and year show publicly (what the house chose to put on its sign).
- **Whose stamp** (`isOwnStamp`): `houseId` is the day the house's first deed was signed (the deed's own `at`, which no amendment changes), so a renamed house is still itself. A stamp from
  before ids has only a name and a year: yours when both match your house. No house of your own: never yours. A book with no stamp shows no colophon, and a look at a public or
  shared book (a preview) is never stamped and never shows your house: only Take a copy / Add stamps, on the copy.
- A stamp is allowed on a published (frozen) book too: it changes no model (`ON_PUBLISHED`).
- **Depends on the house feature, loosely**: `houseNow.js` imports its export when the folder is there; with it gone there is no house and nothing is stamped.

## What is here

| File | What |
|---|---|
| `imprint.rules.js` | pure: the decision, the newest stamp, initials |
| `imprint.command.js` | Stamp Imprint on the open book, on a book on the shelves, and on the books an import just added |
| `imprintColophon.read.js`, `imprintCard.read.js`, `spineImprint.read.js`, `deskCoverImprint.read.js`, `stampWithMyPress.read.js` | the views Imprint Colophon, Spine Imprint, Desk Cover Imprint, Stamp With My Press |
| `imprint.parts.js` | the components Imprint colophon, Imprint spine mark, Imprint cover mark, Stamp with my press |
| `palette.rules.js` | the seal's colours by style |
| `houseNow.js` | the house now, asked of the house feature (optional) |
| `index.js` | what screens call (the seal's HTML, the control's HTML, the tap) |
| `styles.js` | the CSS, added when the app starts |

Tests: `tests/gwt/imprint.test.mjs` (scenarios, views, components), `tests/imprint.test.js` (browser), `tests/feature-imprint-boundary.test.js`.

## Hooks outside this folder

Each is a line marked `feature: imprint` (`grep -rn "feature: imprint" src tools tests`): the shelves' spine and menu and sheet, the home desk's covers, the
outline's title area (phone) and rail (desktop), every creation path listed above, the event store (`ImprintStamped` may go onto a published book) and the
test harness.

## To remove

1. Delete this folder.
2. Delete `tests/gwt/imprint.test.mjs`, `tests/imprint.test.js` and `tests/feature-imprint-boundary.test.js`.
3. Delete every line marked `feature: imprint`. Books draw and are made without a mark; books already stamped keep an unread `ImprintStamped` event in their history.
