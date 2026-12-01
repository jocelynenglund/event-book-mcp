# Slice connections (with Focus on, hover a slice: the connected ones stay, the rest fades)

The fade is opt-in: a **◎ Focus** chip (the board's bar next to Find / Replay / Chat; the desktop Outline's left rail under Show) is off by default and remembered per device (`localStorage` `eventpad.sliceFocus`). Only while it is on, on a pointer device, hovering a slice on the board (or a row in the Outline) keeps that slice and the ones it is connected to as they are and fades every other slice to about 35%. The keyboard does the same on a slice's title. On touch, the slice's ⋮ menu has **Show connections**: the focus is held, a chip at the top says whose (`Showing connections of ‹slice› ✕`), and a tap on empty space, Esc or ✕ lets go. That held focus works whether or not Focus is on. Only opacity changes (120 ms in, 200 ms out), so nothing moves.

**Who is connected** (`sliceConnections.read.js`, one function, two-way): a change (or an automation's change) produces the events on it; a view reads the events on it (and the events feeding its read model); an automation is woken by its trigger events. A producer is connected to every slice that reads or is woken by one of its events, by the event's name across chapters (so Translate and external events link too). An automation is also connected to the view slice it reads and to the slice of the command it sends. The map is read once per draw (`noteConnectionsDraw`), never on hover.

| View (file) | Component (`sliceConnections.parts.js`) |
| --- | --- |
| Slice Connections (`sliceConnections.read.js`) | the focus itself (`sliceConnections.focus.js`: a class on the board's or Outline's root, `data-conn` on each slice's parts) |
| Connections Focus Chip (`connectionsFocusChip.read.js`) | `connectionsChip` |
| Focus Toggle (`focusToggle.read.js`) | `focusToggleButton` |
| Connections Menu Option (`connectionsMenuOption.read.js`) | `showConnectionsOption` |

Tests: `tests/gwt/slice-connections.test.mjs` (views, component tests), `tests/slice-connections.test.js` (browser: desktop hover, keyboard, touch chip, Outline), `tests/feature-slice-connections-boundary.test.js`.

## Hooks outside this folder

Lines marked `feature: slice-connections` (`grep -rn "feature: slice-connections" src`): the draw notes in `board/view.js` and `outline/view.js`, the Focus chip in the board's bar (`board/view.js`) and the desktop Outline's left rail, the menu option in `board/sheets/sliceMenu.js`, its tap in `board/sheets.js`, and the start-up in `main.js`.

## To remove

1. Delete this folder, `tests/gwt/slice-connections.test.mjs`, `tests/slice-connections.test.js` and `tests/feature-slice-connections-boundary.test.js`.
2. Delete every line marked `feature: slice-connections` (each a whole line).

Nothing is stored in a book by this feature.
