# Screen pictures (one optional picture on a screen sticky)

Jocelyn, 2026-11-30: "an optional screenshot on a screen" and, for the public library, "yes strip". Backlog idea t-a44c.

A **screen sticky** can carry **one small picture**: a screenshot of the real screen or a photo of a sketch. Attach it from the screen's ⋮ menu
(**Add a picture…** / **Replace picture…** / **Remove picture**): choose a file, take a photo (`capture`), or paste a copied picture (Ctrl+V / ⌘V while the sheet is
open, or the Paste button). It is made small in the browser before it is kept.

## What is stored

| Event | Data | Meaning |
| --- | --- | --- |
| `ScreenshotAttached` | `{ elementId, dataUrl, width, height, bytes, at }` | the screen's picture (a second one replaces the first: the newest wins) |
| `ScreenshotRemoved` | `{ elementId }` | the screen carries no picture |

The projection (`screenPictures.projection.js`) keeps them in `state.screenshots[<screen id>]`, **apart from the stickies**, so nothing that copies a
sticky (an export, a summary) can take a picture with it by accident. A deleted screen's picture goes with it. Commands (`screenPictures.command.js`, rules in
`screenPictures.rules.js`, pure): **Attach Screenshot**, **Remove Screenshot**.

## Limits

| What | Limit | Where |
| --- | --- | --- |
| one picture | 480 px wide (never scaled up), 1600 px tall, **120 KB** (the browser aims for 60 KB: WebP, quality stepped down, then narrower; JPEG where the browser has no WebP) | `screenPictures.rules.js`, `screenPictures.image.js` |
| per book | **60 pictures**, and **2 MB** of them together (the shared host keeps 5 MB of events per book) | `screenPictures.rules.js` |
| refusals | not a screen, not a picture, too big, too many, too much; remove: not a screen, nothing to remove | `decideAttach`, `decideRemove` |

Sync: a picture is one event of about 80 KB (120 KB at the very most, plus base64 about a third more, so up to 160 KB). The sync client already sends events in parts of at most
800 KB and the host's body cap is 1 MB, so one event always fits; the per-book cap above keeps a book under the shelf's 5 MB. No server change is needed for sync.

## Where it shows

- **Board**: a small thumbnail on the screen sticky (view `screenPictureOnCard.read.js`, part `screenPictureOnCardPart`, a card extra).
- **Outline**: small thumbnails on the slice's row, one per screen with a picture (`outlineScreenPictures.read.js`, `outlineScreenPicturesPart`, a row extra).
- **Slice page**: on the screen sticky (`slicePageScreenPicture.read.js`, `slicePageScreenPicturePart`).
- **Large**: a tap on any small picture opens the viewer sheet (`pictureViewer.read.js`, `pictureViewerPart`), also in a book that is only read; Replace and Remove show where the book can be changed.
- All pictures are `loading="lazy" decoding="async"`. The home page summaries (`home/bookSummary.js`) are made of named facts and carry no picture data.

## Files and copies

| | Pictures |
| --- | --- |
| clean JSON (☰ → Export → JSON), the plain-text model file | **left out** (they draw from explicit fields; `state.screenshots` is not one) |
| `.eventbook` (with history: every event; without: the snapshot keeps `screenshots`) | kept |
| share links (`?m=`) | kept (only for the screens the link shares) |
| **public library** (publish and donate) | **left out**: the server drops `ScreenshotAttached` / `ScreenshotRemoved` events and any `screenshots` of a snapshot (`PublicSnapshot.cs`, in the server's public-book feature); the publish and donate sheets say "Pictures stay private: the public copy leaves them out." when the book has pictures, and the picture sheet says it too for a book that is in the public library |

A share link is limited to 1 MB by the host: a book with many pictures can make a link too big (the existing "too big" message), as a big book always could.

## Agent tools (`tools/eventpad-mcp`, server 0.29.0)

`attach_screenshot { screen, slice?, kind?, file | dataUrl }` and `remove_screenshot { screen, slice?, kind? }` (`screenPictures.mcp.js`, `screenPictures.file.js`).
No image library exists on the server side, so a picture is taken as it is (width and height read from the file's own header): it must already be at most 480 px wide
and 120 KB, else the refusal says how to make it (`cwebp -resize 480 0 -q 60 in.png -o out.webp`).

## What is here

| File | What |
| --- | --- |
| `screenPictures.events.js` | the two events |
| `screenPictures.rules.js` | limits, `decideAttach`, `decideRemove`, `room`, sizes (pure) |
| `screenPictures.projection.js` | `state.screenshots` |
| `screenPictures.command.js` | Attach Screenshot, Remove Screenshot |
| `screenPictures.image.js` | the browser makes a picture small (canvas, WebP) |
| `screenPictures.file.js` | a picture from bytes or a data URL (agent tools); no image library |
| `screenPictures.mcp.js` | the two agent tools |
| `screenPictureOnCard.read.js`, `outlineScreenPictures.read.js`, `slicePageScreenPicture.read.js`, `pictureViewer.read.js`, `pictureSheet.read.js`, `pictureCount.read.js` | the views, each for one component |
| `screenPictures.parts.js` | the five components |
| `sheet.js` | the sheets' taps, file / camera / paste, the tap on a small picture |

## Where it hooks in (lines marked `// feature: screen-pictures`)

`core/constants.js` (2), `core/projections.js` (2), `features/snapshot/keys.js` (1), `features/shareLink/read.js` (3), `features/board/boardLaneStickies.read.js` (2) and `board.parts.js` (2),
`features/board/sheets.js` (2), `features/outline/outlineSliceRow.read.js` (2) and `outline.parts.js` (2), `features/slicePage/screen.js` (2) and `rowView.js` (2),
`features/elementMenu/elementMenuOptions.read.js` (2), `main.js` (2), the public library's own folder (its `index.js`, `donationForm.read.js`, `publicBookStatus.read.js` and the two sheet parts: 9),
`tools/eventpad-mcp/server.mjs` (3) and its README, `styles.css` (`.spx-*`), `tests/gwt/gwt.mjs` (1), `tests/gwt/snapshot-roundtrip.test.mjs` (4).
On the server: `PublicSnapshot.cs` (the strip) and its spec.

## To remove

Delete this folder, `tests/gwt/screen-pictures.test.mjs`, `tests/screen-pictures.test.js`, `tests/mcp-screen-pictures.test.js`, `tests/feature-screen-pictures-boundary.test.js` and
`tests/fixtures/screen-pictures/`, then every line marked `feature: screen-pictures` (`grep -rn "feature: screen-pictures" src tools tests styles.css`). Leave the server's strip in
place (it only drops events and fields this feature writes). Books that already have the events: `core/projections.js` ignores an event type it has no case for, so they project
without pictures (`tests/feature-screen-pictures-boundary.test.js` removes the feature from a copy of `src/` to prove it).
