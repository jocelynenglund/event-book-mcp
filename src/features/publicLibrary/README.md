# Public library

A small public catalog of books their owners chose to publish, a first visit that starts from it, and the sheet that puts one of
your own books there. Publishing a book is always the owner's own tap; nothing is ever published for you.

- **Bookshelves**: a "Public library" shelf (cloth spines with a small *public* mark), shown when the list is not empty. Tap a book:
  it opens read only on the Board (it is a share copy), with no card over it: the bar at the top has **Take a copy**. The copy is named "‹title› · from the public library · as of ‹date›",
  is a book of your own, fully editable, never linked back.
- **First visit**: nobody signed in and no book of your own (an untouched empty "Untitled model" does not count) sees the pitch, "See one
  first" (the public shelf, "Try me" on the first book; left out when the list is empty or unreachable), "Start your own" (Sketch on the
  Pad, Start on the Board, Hand it to your AI agent: a sheet with the export, the way to connect an agent, and the import) and "Already have a library? Sign in". The Pad and Board starts ask nothing: the book is "Untitled model" until named (its name in the bottom bar reads **Name this book**).
  They use an untouched book the device already has instead of making another, record nothing in it, and one left untouched is deleted when the
  bookshelves show (`startedBook.js`). Detection: `firstVisitStart.read.js` (no account here, and no book has content).
- **Welcome page**: the landing stays after the first visit. ☰ → About → **Welcome page** (or `?welcome` in the address, shareable) opens it for anyone.
  Someone with books gets **Your bookshelves →** at the top (Esc does the same; both drop `?welcome`); the three start cards still make a book;
  the sign-in line is hidden once signed in. Under the cards, the words moved out of About: **How it works** (four steps, in a row on desktop),
  **Your books stay yours**, **A frustrated writer's notebook** (and where the name came from), **Made by** with its link. About keeps the practical
  parts (version, storage used, event log, the Based-on credits, What's new, feedback). Kept in this folder (not a feature of its own): it is the same screen as the first visit.
- **Put in the public library…** (a kept book's details sheet): title, one line, a warning ("Anyone can read this book. Check it has no real
  names or work details.") and **What goes public**: the model, its scenarios and Pad, never comments or who wrote what. Published: "In the
  public library · as of ‹date›", **Update** (a new snapshot) and **Take down**.
- **Donate to the public library…** (a non-librarian's kept book; the librarian, the admin account, still has "Put in the public library…"): title, a note for the
  librarian, a **credit** with a live stamp preview (below) and the same warning and **What goes public**. A donation is a snapshot taken then,
  waiting for the librarian; a book can wait once, an account can have 3 waiting. **My donations** (under the public shelves) says Waiting for the
  librarian / Accepted (with Take down) / Declined · reason. The librarian sees **Waiting for you**: each donation to Open (read only, through its
  snapshot), **Accept** (it goes on the *Donated* shelf, credited "Donated by ‹name›") or **Decline** (a reason is required). The public section has two
  shelves, *From the librarian* and *Donated*. Updating a donated book is a new donation; the old entry stays until it is accepted, then it is replaced.
- **Donated-by stamps**: the donor chooses how the book is credited, and the sheet shows the stamp it would leave:
  **Name and house** ("Donated by ‹signedBy› · ‹house name›", the default when a publishing house is named; the name is the deed's signature), **House only**
  ("Donated by ‹house name›") or **Anonymous** (plain "Donated", the default when there is no house, with a nudge "Name your house to be credited ✎" that opens the deed;
  the sheet then shows the new credit). A stamp is the words with a mini seal in the house's sign style and colours (initials, Hanging board colour, iron, stone or bronze).
  The donor's name is told to the librarian only when it is in the credit ("A friend" otherwise, so that a server that doesn't know credits yet cannot publish it).
  The librarian sees the stamp on each waiting donation and has **Accept without credit** next to **Accept** (the entry then says plain "Donated").
  A donated book wears its stamp beneath the Donated shelf, and when it is read: on the card that opens it and in the slim bar (read-only view). The public payload carries
  only the credit text and the seal the donor chose (`credit`, `seal`): no account id, no email, no name when they chose not to give one. Donations from before credits, or from
  a client that sends none, are credited "Donated by ‹donor name›" as they were.
- Everywhere: the Published and Reference shelves (and their chips) are not drawn while empty; the long legend only with 2 or more books.

## What goes public

The server makes the snapshot from the kept copy of the book (`api/EventPad/Features/PublicLibrary/PublicSnapshot.cs`): comments, chat,
presence, votes, holds, device and sync bookkeeping are dropped, and every identity field (accountId, deviceId, nickname, author, by,
email…) is removed from the events that stay. It is stored as a share copy nobody lists (not on the owner's "Share links").

## Server (api module `EventPad`)

| Call | Who | What |
|---|---|---|
| `GET /public-library/{publicId}` | anyone, same limit, never cached by the browser | the book's entry with its current `shareId` (404 `{error}` once taken down). The app's stable address is `?pub=<publicId>`; an old share id of a republished book answers `GET /shares/{old}` 410 `{removed, movedTo: publicId}` (taken down: `{removed, takenDown}`) and the app follows it |
| `GET /public-library` | anyone, 120/min per IP, cached 60 s | `[{publicId, title, blurb, slices, scenarios, publishedAt, shareId, by}]`, no events; `[]` when `EventPadPublicLibrary__Enabled=false` |
| `POST /models/{id}/public {title?, blurb?, slices?, scenarios?, by?}` | the book's account (Bearer) | publish a snapshot (201) or replace it (200; the old share copy answers 410) |
| `GET /models/{id}/public` | the book's account | this book's entry, `{published:false}` when none |
| `DELETE /models/{id}/public` | the book's account | take it down (204; its share copy answers 410) |
| `DELETE /public-library/{publicId}` | the library's admin, or the entry's donor | take an entry down (403 for anyone else) |
| `POST /models/{id}/donate {title?, note?, donorName?, slices?, scenarios?, credit?}` | the book's account (not the librarian) | offer a snapshot (201 `{donationId, status: "waiting"}`); 409 already waiting, 400 3 waiting or a credit that can't be valid, 404 not kept. `credit`: `{kind: "name-house"\|"house"\|"anonymous", name? (≤60), house? (≤32), initials? (1–3 letters), style? (hanging, iron, stone, bronze), colour? (black, navy, oxblood, forest, cream)}`; name-house needs both, house needs a house; anonymous keeps nothing else, house keeps no name |
| `GET /donations/mine` | any account | the caller's donations, newest first: `{donationId, modelId, title, status: waiting\|accepted\|declined, reason, publicId, shareId}` |
| `GET /donations/waiting` | the admin | donations to decide: `{donationId, title, donorName, note, slices, scenarios, shareId, credit, seal}` (`credit`: the text the public would read, null when none was chosen; `seal`: `{initials, style, colour}` or null) |
| `POST /donations/{id}/accept {withoutCredit?}` | the admin | it becomes a public entry (shelf "Donated", credit as chosen: "Donated by ‹name› · ‹house›", "Donated by ‹house›", "Donated", or from before credits "Donated by ‹donor name›"); `withoutCredit: true` clears it to plain "Donated" |
| `POST /donations/{id}/decline {reason}` | the admin | the reason is required (400); the snapshot is removed |

`POST /models/{id}/public` is the librarian's only now (403 for others: they donate). `GET /public-library` entries carry `shelf` ("From the librarian" or "Donated"), `credit` (the text) and `seal` (`{initials, style, colour}` or null); `by` is the person named in the credit, null for house-only and anonymous.

Up to 50 entries per account; title 80 and blurb 200 characters, trimmed. Reading a book is the existing `GET /shares/{shareId}`.
Slices: `Features/PublicLibrary/` (`PublishBook`, `UpdatePublicBook`, `TakeDownPublicBook`, `PublicLibraryList`; `DonateBook`, `AcceptDonation`,
`DeclineDonation`, `MyDonations`, `DonationsWaiting`; the credit rules are `Credits` in `Donations.cs`), tests in `api/EventPad.Tests/Specs/PublicLibrarySpecs.cs`, `DonationSpecs.cs`, `DonorStampSpecs.cs`, `PublicLibraryEndpointTests.cs`, `DonationEndpointTests.cs` and `DonorStampEndpointTests.cs`.

## What is here

| File | What |
|---|---|
| `publicLibraryShelf.read.js` | view Public Library Shelf (drawn by `Public library shelf`) |
| `firstVisitStart.read.js` | view First Visit Start (drawn by `First visit`) |
| `publicBookStatus.read.js` | view Public Book Status (drawn by `Public book sheet`) |
| `welcomePage.read.js` | view Welcome Page (drawn by `Welcome page`: how it works, your books stay yours, why it exists, who made it) |
| `agentHandover.read.js` | view Agent Handover (drawn by `Agent handover sheet`: the "Hand it to your AI agent" card opens it) |
| `donorStamp.rules.js` | the stamp's words and its seal's colours (pure) |
| `publicLibraryShelves.read.js`, `myDonations.read.js`, `donationsWaiting.read.js`, `donationForm.read.js`, `declineDonationForm.read.js` | views Public Library Shelves, My Donations, Donations Waiting, Donation Form, Decline Donation Form |
| `donations.parts.js` | their components: Public library shelves, My donations shelf, Waiting for you shelf, Donate sheet, Decline donation sheet |
| `publicCopyName.rules.js` | the name of a copy taken from the library |
| `publicLibrary.parts.js` | the components |
| `client.js` | the calls |
| `publicLibrary.mcp.js` | the agent tools (`tools/eventpad-mcp`): `publish_public`, `unpublish_public`, `donate_public` (`credit?`, anonymous unless told), `public_library`, `decide_donation` (`withoutCredit?`) (the connected account's token; the librarian's account publishes) |
| `index.js` | what the rest of the app uses; the taps |
| `publicLibrary.styles.js` | its CSS |

Tests: `tests/gwt/public-library.test.mjs`, `tests/gwt/public-library-donations.test.mjs`, `tests/public-library*.test.js` (`public-library-stamps.test.js` for the stamps) (`public-library-mcp.test.js` for the agent tools), `tests/feature-public-library-boundary.test.js`.

## To remove

Every place outside this folder is marked `feature: public-library`:

    grep -rn "feature: public-library" --exclude-dir=node_modules --exclude-dir=.git .

1. Delete this folder and the two tests above.
2. Remove each marked line (also `tools/eventpad-mcp/server.mjs`, its README rows and the tool list in `tests/mcp-server.test.js`): `index.html` (the About button), `src/main.js` (the import, `showWelcome`, `?welcome`), `src/features/library/view.js` (first visit, the shelf, the details button, the tap, init),
   `src/features/shareLink/link.js` (the `from=public` read-only open and the named copy), `readOnly/readOnlyFooter.read.js`,
   `linkLoading/sharedCopyBanner.read.js` and `shareBrowse.js` (the "public book" wording).
3. Not marked, and worth keeping: Published and Reference are not drawn while empty, and the legend needs 2 books
   (`library/screen.js`, `library/view.js`).
4. Server: delete `api/EventPad/Features/PublicLibrary/`, its two test files, the marked lines in `EventPadModule.cs` and `Shared/Codec.cs`,
   and set the `HostStartupTests` count back (10 fewer routes). Streams already written keep their events; share copies stay readable until
   removed.
