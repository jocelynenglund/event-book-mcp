# The Pad

A free canvas of coloured notes and frames, sketched before the model exists. Its events are `PadNote*` and `PadFrame*` in the book.

## The colour strip

- **Tap a swatch**: arms that colour for the next note. The swatch shows pressed (`aria-pressed`). A tap never changes a note that is already on the Pad, selected or being typed.
- **The next tap on empty canvas** puts a note of the armed colour there (the same note you get by double-clicking) and puts the colour down. Tap the same swatch again, or press Escape, to disarm without placing. `＋ Note` uses the armed colour too.
- **Drag a swatch** onto the canvas: a ghost note follows the pointer (mouse or finger); let go over the Pad for a note of that colour where you let go (zoom and pan respected), let go anywhere else for nothing. It is the same one `PadNoteAdded` event as any new note, so one undo takes it away.
- **Recolour a note** that is already there: select it (or several) and use **Colour** in the toolbar (`recolourNotes`, one `PadNoteRecoloured` each).
- **Delete / Backspace** removes the selected notes and frames (the toolbar's Remove: `removeSelected`), with the Undo toast. It does nothing while focus is in a text box, so editing a note's text never deletes the note.

## Where things are

- `padSwatches.read.js` (view of the strip: which swatch is armed) and `padToolbar.read.js` (view of the buttons, including the Colour choices); `pad.parts.js` draws them.
- `noteEditing.js` (`onSwatchDown`: tap arms, drag spawns), `gestures.js` (an armed tap on empty canvas), `keyboard.js` (Escape, Delete), `padActions.js` (`recolour`).
- The armed colour is device state (`S.armed` in `padScreenState.js`), not an event.
