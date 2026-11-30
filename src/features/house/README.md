# Publishing house (the sign and the Deed of Establishment)

The library has a name: a sign on the bookshelves in one of four styles, and a Deed of Establishment that names the house. Decided with Jocelyn,
2026-11-29, from approved mockups.

- **The sign, four styles** (`style` on the event; none stored = Hanging; a new deed starts as Iron). Every name is typed once; the style only changes how it is drawn.
  - **Hanging board**: a board on a wrought-iron bracket (double border). Top line (default "BOOK HOUSE", editable, blank = none), a roundel with the name on
    the top arc, "ESTABLISHED ‹year›" on the bottom arc (nothing when the year is cleared), the initials in the middle, and the trade line
    (default "EVENT MODEL PUBLISHER") under it. The name is fitted (smaller type and tighter spacing, never cut); a name over 22 characters goes on the
    board's top line instead and the seal says only ESTABLISHED ‹year›. Boards: black, navy, oxblood, forest and cream (cream takes dark ink). The colour
    belongs to this style only (the deed shows its stamps only when Hanging is chosen).
  - **Wrought iron**: black iron letters with a drop shadow on a pale rendered wall: the top line small on top, the initials in an iron ring with mirrored
    scrolls, the name in iron capitals, a rule with a leaf, EST. ‹year›.
  - **Carved stone**: a pale slab, the initials in an engraved ring, the name in thin spaced capitals, a fine rule, then "‹top line› · EST. ‹year›".
  - **Cast bronze**: a raised-rim oval with verdigris: the top line on the top arc, the name in the middle, "ESTABLISHED ‹year›" on the bottom arc.
  Iron, stone and bronze have no trade line, and a long name wraps to two lines and shrinks to fit (`nameLines`, then measured in the browser): never cut, and it
  does not move to the top line. Blank top line or year leave nothing in their place. Iron, stone and bronze are set in Cinzel, loaded only when one is drawn.
- **The initials** are the only mark: one to three letters (auto: the first letters of up to three words, leaving out the / and / & / of; one large, two
  interlocked, three side by side), editable on the deed. Houses signed when there were eight engravings still read: an engraving gives the name's own initials.
- **Not named yet**: a dim unpainted hanging board, "THIS SIGN COULD BE YOURS", "YOUR HOUSE NAME", "ESTABLISHED ‹this year›", "?" and a **Name your house ✎** button.
- **Desktop**: the sign sits in the bookshelves' `[data-slot="house-sign"]` and scrolls away with the page. **Phone**: the big sign is at the top, and once it has
  scrolled out a slim banner sticks under the shelves' header, in the sign's style (initials, the name with an ellipsis, EST. ‹year›, ✎; blank: "Your publishing house · Name it ✎").
- **The deed** (the ✎ or the button): typewritten on cream paper, "No. 0001 · Register of publishing houses", a red FILED · EVENT BOOK stamp, and a sentence with
  its fields in place: name, "to be known upon its sign as", "trading as", "established in the year" (the year of the oldest book on this device, else this year;
  clearable), "bearing the mark" (the initials) "upon a sign of" four thumbnails (Hanging, Iron, Stone, Bronze; the chosen one ink-ringed), and for Hanging "its
  board painted" five colour stamps. A live preview draws the chosen style. **Signed** is typed (shown in handwriting), **Date** is today; **Sign** waits
  for a name and a signature; **Not now** and Esc leave it. After Sign: a SIGNED stamp, then the sheet closes and the sign shows the house. The deed's fonts
  (Special Elite, Homemade Apple) load when it is first opened. **The deed is signed once**: after that the pencil does not open it again.
- **Changing the house** (the ✎ on an established sign, or the banner's) opens a small sheet, "Change the sign": the four styles as thumbnails and, for Hanging, the colour
  stamps (a tap **applies at once**, no deed; tapping what it already is says "That is the sign already"), "Wording" (the top line and trade line, **Save wording**, no
  signature) and **Rename the house…**, which opens an **amendment** on the deed's paper: "AMENDMENT No. N to the Deed of Establishment … the house shall henceforth be known
  as ‹name›, bearing the mark ‹initials›. All else in the Deed stands. Signed ‹ › Date ‹ ›". Sign waits for a signature and a change; N counts the amendments signed (No. 1 first).

- **The register** (About's **📜 The house register**, and "The register →" in the Change the sign sheet): a sheet on the deed's paper, "Register of ‹name›", with the house's events oldest
  first, one typed line each with its date: `Established · name · signed by · est. year` (a second `HouseEstablished` reads `Re-signed`), `The sign rehung: wrought iron / carved stone / cast bronze /
  hanging board (colour)`, `Amendment No. N: renamed ‹name› (‹initials›)`, `Wording changed: ‹top› / ‹trade›`. No house: "No house established yet" and **Name your house ✎**.

## Events

The house is folded from four events (`currentHouse` in `house.rules.js`; one command slice each, with its own decision):

| Command | Event | What it does | Refused |
|---|---|---|---|
| Establish House | `HouseEstablished {name, topLine, tradeLine, established, mark: {kind: 'letters', letters}, style: 'hanging' \| 'iron' \| 'stone' \| 'bronze', colour, signedBy, at}` | the first deed only | already established; no name, a name over 32 characters, no signature (also a year that is not four digits, a mark with no letters, an unknown style, an unknown board) |
| Rehang Sign | `SignRehung {style, colour, at}` | switches the board, no deed | before establishment; an unknown style or board; nothing would change ("That is the sign already") |
| Rename House | `HouseRenamed {name, initials, signedBy, at}` | an amendment, signed: name and mark | before establishment; no name or one over 32; no signature; nothing would change ("That is the name already") |
| Change Sign Wording | `SignWordingChanged {topLine, tradeLine, at}` | the small lines, no signature | before establishment; a line over its limit (36, 40); nothing would change |

The established year and `signedBy` stay from the deed; `amendmentCount` gives N for "Amendment No. N". Older data still reads, with no migration: houses signed again before
amendments existed hold several `HouseEstablished` events, and each later one folds as if it were a rename + rehang + rewording together (the newest is the house, as it always was);
older events also have no `style`, and a mark that may be `{kind: 'symbol', id}`. The imprint reads the folded house (`theHouse`), so a new book carries the current name, mark and style;
stamps already on books are unchanged.

**Kept on this device** (`localStorage` `eventpad_house_events`, a short log, newest 200 and always the first deed), like the shelves' prop-up log, and **syncs with your library when signed in**
(below). Signed out, it is this device's own, as before.

## Following the account

Signed in (a member's account, not a reviewer's), the house follows the account to every device through the account's own event stream on the server
(`accountStream.js`, rules in `house.sync.rules.js`):

- **Reading**: when the bookshelves are shown (at most once a half minute, and again for another account) the app reads `GET /account/events`, puts the account's
  house events (the deed and its amendments) together with this device's (each once, in the order they were made; the fold is the house) and keeps the result here as the offline cache.
  A house signed on another device appears on the sign without a reload of anything else.
- **Uploading**: what this device holds and the account lacks goes up (`POST /account/events`, up to 20 a call, the server skips what it already has). So a device's first
  sign-in uploads its own house once, and a deed signed offline goes up on the next visit.
- **Signing and amending** append to the account as well as to this device.
- **A server that has not learnt the amendments yet** (it refuses a call holding `SignRehung`, `HouseRenamed` or `SignWordingChanged` with a 400): the change stays on this device,
  quietly, and goes up on a later visit once the server accepts it. Deeds are uploaded first and in calls of their own, so a refused amendment never holds a deed back.
- **Degrades quietly**: signed out, offline, a reviewer's account, or a server that has no account stream yet (404): nothing is asked or said, the house stays on this device.
  Nothing else in the app waits for it.
- When the house changes (a deed signed, or one arriving from the account) the page fires `eventpad:house-changed`; the donate sheet listens, to show the new credit.

Two accounts on one device: a device-local house that the account lacks is uploaded to whichever account signs in next (it is the device's house).

### Server (api module `EventPad`, `Features/AccountStream/`, marked `feature: account-stream`)

| Call | Who | What |
|---|---|---|
| `GET /account/events` | the caller's account (Bearer device token) | its newest 200 events, oldest first: `[{type, data, recordedAt}]`; 401 without a valid token; 429 over 120 a minute per client and account |
| `POST /account/events {events: [{type, data}]}` | the caller's account | records up to 20 events (type `HouseEstablished`, `SignRehung`, `HouseRenamed` or `SignWordingChanged`; `data` a JSON object up to 4 KB; one the account already has is skipped): `{recorded, skipped}`; 400 bad shape, unknown type or too big, 401, 403 a reviewer's account, 409 the stream holds 1000 events, 413 a body over 128 KB, 429 over 30 calls a minute for the account |

The stream is named from the token's account (`eventpad-acct-{accountId}`): nothing in the request chooses it, so a token only ever reaches its own account's events.
It is read in full on each call and capped (1000 stored, 200 returned): no work at startup, nothing heavy per request. Slices: `AppendAccountEvents`, `AccountStreamRead`;
tests `api/EventPad.Tests/Specs/AccountStreamSpecs.cs`, `AccountStreamEndpointTests.cs`.

## What is here

| File | What |
|---|---|
| `house.rules.js`, `seal.rules.js` | pure rules: the four decisions and the fold, styles, auto letters, how a name fits and wraps, what a sign says |
| `house.command.js` | Establish House, Rehang Sign, Rename House, Change Sign Wording, and the device's log |
| `houseSign.read.js`, `houseBanner.read.js`, `deedForm.read.js`, `signPicker.read.js`, `amendmentForm.read.js` | the views House Sign, House Banner, Deed Form, Sign Picker, Amendment Form |
| `houseRegister.read.js`, `register.parts.js` | the view House Register and the component House register |
| `house.parts.js`, `amend.parts.js` | the components House sign, House banner, Deed; Sign picker, Amendment |
| `accountStream.js`, `house.sync.rules.js` | following the account: the calls, and the pure rules that put the account's events and the device's together |
| `index.js` | `mountHouseSign(container)` (the slot, or the top of the bookshelves) and `openDeed()` (the first deed, or the sign sheet once the house is established) |
| `styles.js` | the CSS, the deed's fonts and Cinzel, added when first needed |

Tests: `tests/gwt/house.test.mjs` (scenarios, views, components), `tests/house.test.js` (browser), `tests/house-account.test.js` (the account stream, browser, and its rules), `tests/feature-house-boundary.test.js`.

## Hooks outside this folder

Each is a line marked `feature: house` (`grep -rn "feature: house" src tools tests`): `features/library/view.js` (the import and the one call that mounts the sign
after the shelves draw), `tests/gwt/gwt.mjs` (the command module, and keeping the house's events apart from the book's) and the public library's index file (About's "The house register" button in `index.html` and `showHouseRegister` in `src/main.js`, with its import; the donate
sheet's credit reads the house, offers "Name your house to be credited ✎" and redraws on `eventpad:house-changed`; without these lines donations are anonymous).

## To remove

1. Delete this folder.
2. Delete `tests/gwt/house.test.mjs`, `tests/house.test.js` and `tests/feature-house-boundary.test.js`.
3. Delete every line marked `feature: house`. The bookshelves draw without a sign; a device that has a kept house just leaves its events in the browser unread.
4. Server, if the account stream goes too: delete `api/EventPad/Features/AccountStream/`, its specs and endpoint tests, the lines marked `feature: account-stream` in `EventPadModule.cs`,
   `Shared/Codec.cs` and `Features/Accounts/AccountStreams.cs`, and set the `HostStartupTests` route count back (2 fewer). Streams already written keep their events.
