# The Pad

A free canvas of coloured notes and frames, sketched before the model exists. Its events are `PadNote*` and `PadFrame*` in the book.

## The colour strip

Each colour has its one-word name under it (Command, Event, View, Hotspot, Note, Scenario, Screen, Automation, Arrow); on a phone they sit five to a row.

- **Tap a swatch**: arms that colour for the next note. The swatch shows pressed (`aria-pressed`). A tap never changes a note that is already on the Pad, selected or being typed.
- **The next tap on empty canvas** puts a note of the armed colour there (the same note you get by double-clicking) and puts the colour down. Tap the same swatch again, or press Escape, to disarm without placing. `＋ Note` uses the armed colour too.
- **Drag a swatch** onto the canvas: a ghost note follows the pointer (mouse or finger); let go over the Pad for a note of that colour where you let go (zoom and pan respected), let go anywhere else for nothing. It is the same one `PadNoteAdded` event as any new note, so one undo takes it away.
- **Recolour a note** that is already there: select it (or several) and use **Colour** in the toolbar (`recolourNotes`, one `PadNoteRecoloured` each).
- **Delete / Backspace** removes the selected notes and frames (the toolbar's Remove: `removeSelected`), with the Undo toast. It does nothing while focus is in a text box, so editing a note's text never deletes the note.

## Plot the events, read the story (Event Modeling step 2, "formulate the plot")

- **Plot** (toolbar, Selection group; aria-label "Plot the events in a row") lines the orange event notes up in one row, left to right in the order they stand now (by x, ties by y), one note plus the usual gap apart, from the leftmost x at the topmost y. It takes the selected events, or every event on the Pad when nothing is selected; with fewer than two it is greyed and its title says why. One undo step of `PadNoteMoved` events (`moveNotes`; no new event). The rule is `padPlot.rules.js` (`plotEvents`: notes to places).
- **Frames:** events inside a frame are plotted in a row of their own inside that frame (events of no frame in another row), so Plot never takes a note out of a slice. Frames are not resized: a long row can reach past its frame's edge.
- **Obstructions:** notes that are not plotted are never moved; a plotted note may land on one and just overlaps it (the Pad has no collisions anywhere else either).
- **Read the story** (aria-label "Read the events as a story") opens a sheet of the same events (same order and selection rule) as "1. Order placed", "2. then Payment taken": each note's first line as typed, an external event ("(external)" in its name) marked "(external)" (a note carries no system name). Tap a line: the sheet closes and that note is selected, brought into view and flashed. Escape or ✕ Close closes it. No events: "No events yet: add orange notes for what happens". View `padStory.read.js`, component `padStory` in `pad.parts.js`, sheet wiring in `padSheets.js`.
- Plot is for books that can be changed; Read the story also shows in a read-only book (it changes nothing, and a tap still selects, pans to and flashes the note). On a phone both sit behind ⋯ with the rest of the Selection group (Make chapter… has a group of its own and stays in sight).

## Where things are

- `padSwatches.read.js` (view of the strip: which swatch is armed) and `padToolbar.read.js` (view of the buttons, including the Colour choices); `pad.parts.js` draws them.
- `noteEditing.js` (`onSwatchDown`: tap arms, drag spawns), `gestures.js` (an armed tap on empty canvas), `keyboard.js` (Escape, Delete), `padActions.js` (`recolour`).
- The armed colour is device state (`S.armed` in `padScreenState.js`), not an event.
