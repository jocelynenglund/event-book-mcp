# Checkout log (feature: checkout-log)

Jocelyn, 2026-12-01: "We should add a check out log so we can see which agents and session and user made updates." Every agent (Claude, Codex,
Antigravity) shares one agent device connection, so a loan could only say "ItsyBOT". This records **who** made every write and loan, and shows it
as **Who worked on this book** (the book's ⋮ menu, and a link in its info block).

## What it records

Every write to a kept book (`POST /models/{id}/events`) and every loan call (`checkout`, `takeover`, `checkin`) says who makes it:
`label` (an agent's session label, `ItsyBOT · Codex · gpt-5.5`; a person's device name) and `session` (an opaque id: an agent's server process,
reset by `introduce`; a browser tab). They go in the request **body** (`label`, `session`; the `X-EventBook-Label` / `X-EventBook-Session` headers
work too). The server cleans them (printable only, blanks collapsed), caps them (label 60, session 40), adds the device it knows from the sign-in,
and stores them **beside the batch, never inside the client's events** (`who` next to `events` on the stored `EventsSynced`; `CheckedOut`,
`TakenOver`, `CheckedIn` carry it too). No label means the device's name. A write is never refused for a label.

`GET /models/{id}/checkout-log` returns `{entries: [{kind: batch|out|in|take, at, deviceId, device, label, session, from, count, types, firstId,
firstBatch, fromDevice}]}`, oldest first (the last 2000), from the book's stored summary (built from the stream once, for a book from before the
log: two builds at a time, else 429). Public snapshots and shares are built from the events alone, so they carry none of it. A loan's holder now has
`label` too, and the app shows it ("On loan to ItsyBOT · Codex · gpt-5.5").

## What is here

- `checkoutLog.rules.js`: pure: entries into stints (a loan from out/take to in, with the writes made in it; own writes grouped by label + session;
  writes from before the log), counts (slices, scenarios, fields), the time text.
- `checkoutLogStints.read.js` (view **Checkout Log Stints**) and `checkoutLogNote.read.js` (view **Checkout Log Note**), drawn by `checkoutLog.parts.js`
  (components **Checkout log stints**, **Checkout log note**).
- `checkoutLog.ui.js`: the sheet; fetches the log, composes the parts, and opens Replay at the tapped stint's first action.
- `checkoutLog.identity.js`: the tab's session id and the device label every write sends. `checkoutLog.mcp.js`: the `checkout_log` agent tool.
- Without the server's log (an older server, offline, a book only on this device) the sheet shows what this device has (its writes grouped by the
  time between them, and the loan open now) and says "Agents and sessions show after the next server update".

## Hooks outside this folder

Every one is a single line marked `feature: checkout-log` (`grep -rn "feature: checkout-log" src tools api tests`): `main.js` (the import, the menu
entry, its click, the link in the info block), `sync/client.js` (who is writing, on every call; the loan's label), `tools/eventpad-mcp/server.mjs` (the
tool, and the session on every write and loan call), `tools/eventpad-mcp/library.mjs` (the session id and the label sent). On the server:
`api/EventPad/Features/CheckoutLog/` (the endpoint, `Who`, `LogEntry`), and the marked lines in `Features/Sync/` (`Events.cs`, `SyncState.cs`,
`LineState.cs`, `ModelEvents.cs`, `Checkouts.cs`), `Shared/Codec.cs`, `Shared/BookSummaries.cs` and `EventPadModule.cs`.

## To remove

1. Delete this folder and `api/EventPad/Features/CheckoutLog/`.
2. Delete `tests/gwt/checkout-log.test.mjs`, `tests/checkout-log.test.js`, `tests/mcp-checkout-log.test.js`, `tests/feature-checkout-log-boundary.test.js`,
   `api/EventPad.Tests/CheckoutLogTests.cs` and `api/EventPad.Tests/Specs/CheckoutLogSpecs.cs`.
3. Delete every marked line in `src/` and `tools/` (the boundary test removes them in a copy and checks the app still draws). On the server, take the
   `Who? By` / `Label` parameters and the marked lines out by hand (the records keep working without them), and the endpoint line in `EventPadModule.cs`
   (then `HostStartupTests` counts one endpoint fewer). Old stored events keep their `who`; nothing reads it.
4. Release the module (a tag) for the server side to go.
