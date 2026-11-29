# Retire what's superseded

A build book that newer ones replaced (an app split per module or episode: `hello-world · built` became `hello-world-tower · built` and
`hello-world-episode-2 · built`) is put away on the Retired shelf, pointing to what replaced it, instead of lingering as a stale build.

- **Mark Superseded** (`BuildBookSuperseded { bookId, successors: [build book names], reason, by }`): on a build book's details, **Superseded by…**
  opens a sheet to pick one or more other build books (and an optional reason). Refused: "‹x› isn't a build book" (a successor), "Already superseded".
  It is the one write a build book takes besides its builds. A newer edition of the same app (it builds again) makes it live again.
- **Superseded Note**: on the Retired shelf the book shows "Superseded by ‹a›, ‹b›"; each name opens that build book.
- **Agent tool** (MCP 0.23.0): `supersede_build {book, by: [books], reason?}`.
- **Nightly round** (`tools/superseded-folders.mjs`, run by `tools/post-models.mjs` after the builds): an app folder in `~/eventpad-models/<app>/` with
  no `latest-built.json` but a `latest-built.retired-<date>.json` and a `superseded.json` gets its build book marked superseded by those apps' build books.
  `~/eventpad-models/<app>/superseded.json`: `{"supersededBy": ["app1", "app2"]}` (app names, not book names). Without it, or while the folder still has a
  latest build, it does nothing and logs a line.

## Where it hooks in (lines marked `// feature: supersede`)

`core/constants.js` (the event), `core/eventStore.js` (a build book takes it), `features/sync/client.js` (the guard and the sync of that event),
`features/retire/retiredShelf.read.js` + `retire.parts.js` (the shelf row and its note), `features/library/view.js` (the button, the sheet and
its actions), `tools/eventpad-mcp/server.mjs` (the tool), `tools/post-models.mjs` (the nightly step), `styles.css` (`.sup-*`).

## To remove

Delete this folder and every line marked `feature: supersede` (tests/gwt/supersede.test.mjs, tests/feature-supersede-boundary.test.js and
tests/mcp-supersede.test.js too); the event then reads as unknown and is ignored, so superseded books are plain build books again.
