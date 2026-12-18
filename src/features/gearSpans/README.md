# Gear spans (on the Board an automation's gear spans the to-do list it reads)

Jocelyn, 2026-12-18 (Board screenshot): "this view is consumed by automation.. should we be putting the automation on top here in place of the
screen? not sure how to make rendering automations which are 2 slices better... should the automation card span the two?" Classic Event
Modeling: the to-do list is its own view slice; the automation slice holds the processor (the gear, in the top lane where screens go), its
command and its event; a diagram draws the gear at the seam, view → gear → command. **Display only: the model is unchanged.**

- **When it spans** (view *Gear Spans*, `gearSpans.read.js`): a view slice with no screen (and no gear of its own, not half of an automation pair) whose
  read model is read only by automations, exactly one of them; that automation's slice is the very next column of the same chapter and flow, and its
  top lane holds just that gear. Not adjacent, several readers, a screen on the list or another slice's screen showing the same read model → drawn as before.
- **How it draws**: the gear's top-lane cell starts one column to the left and is two wide, so the card (max 236 px) is centred on the seam: left
  edge inside the list's slice, right edge inside the automation's. The list's own (empty) top lane is not drawn. The list's read model gets the
  arrow up into the gear, the gear's arrow down to the command is unchanged. The card still belongs to the automation slice: a tap, ⋮, the editor and moves work as ever.
- **Chapter steps**: Storyboard does not ask for a screen on such a view slice.
- **Phone**: the two columns scroll with the board as ever (the card is 236 px at most and the two columns are about 450 px), no sideways scroll of the page.

| File | What |
| --- | --- |
| `gearSpans.read.js` | view **Gear Spans**: which slice pairs span |
| `gearSpans.lane.js` | the hook the lane view calls: marks the spanning lane, the yielding lane and the arrow |
| `gearSpans.parts.js` | where the spanning lane sits in the grid |

## Hooks outside this folder

Lines marked `feature: gear-spans` (`grep -rn "feature: gear-spans" src`): `board/boardLaneStickies.read.js` (2), `board/board.parts.js` (3), `board/view.js` (2).
The question "is a view read only by automations" (`readersOfReadModel`, `automationOnlyReaders` in `board/processorReads.js`) is shared with the seven steps and stays.

## To remove

1. Delete this folder.
2. Delete `tests/gwt/gear-spans.test.mjs`, `tests/gear-spans.test.js` and `tests/feature-gear-spans-boundary.test.js`.
3. Delete every line marked `feature: gear-spans` (the boundary test removes them in a copy and checks every file still parses and the Board still draws the gear in its own column).
