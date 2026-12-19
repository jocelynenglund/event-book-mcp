# Folded screens (a screen on the Board shows its title; the sketch opens as a floating card)

Jocelyn, 2026-12-18: "screens take over when they're huge, can we have a minimised default mode, the title shows and on click we see the whole
thing? or hover maybe? and it floats so the command/view and event grids stay in place". On the Board a screen sticky drew its whole sketch, so a
tall screen made the whole screens row tall and pushed the commands, views and events away.

- **Folded (the default)**: a screen sticky on the Board draws only its label, its title and its badges (🔗 N). Everything under the title
  (sketch, picture, page chips, components strip, fields) is the sticky's `.bd-card-body`, hidden by CSS. The row's height no longer depends on a sketch.
- **Hover** (a mouse or trackpad; not touch): ~300 ms on a folded screen opens it as a floating card anchored at its sticky, kept inside the screen
  and above the bar under the board. The card is the sticky's own body made `position: fixed`, so nothing underneath moves. Leaving hides it
  (moving into the card does not).
- **Click or tap** on the sticky (its title or body; touch too) pins it open. Another click on the sticky, the card's ✕, Escape or a click elsewhere
  folds it. **⋮** on the title is the editor, as before; the card's bar has **Open**, the sticky's read sheet (what a tap used to open); the
  🔗 N badge still opens its places. Link chips and page chips inside the card are the Board's own taps.
- **Unfold all screens**: ☰ → Settings… → *Screens on the Board*: Folded / In full, kept on the device (`eventpad_screens_unfolded`). In full
  draws screens as before.
- **Not changed**: share pictures, print (CSS shows a folded card in full), export, the Outline, Pages, Reader, Slice page and Pad draw screens as before.

## What is here

| File | What |
| --- | --- |
| `foldedScreens.rules.js` | the rule: a screen is folded unless this device unfolds them |
| `foldedScreens.card.js` | the hook the Board's lane view calls: marks a screen's card `data-screen-folded` |
| `foldedScreens.state.js` | the device preference |
| `foldedScreenBar.read.js` | view **Folded Screen Bar**, drawn by the component **Folded screen bar** (title, Open, ✕) |
| `foldedScreensSetting.read.js` | view **Folded Screens Setting**, component **Folded screens setting** (the Settings chips) |
| `foldedScreens.parts.js` / `.styles.js` | the components, the folded sticky's shell (a div whose face is its one button, so no control nests in a button) and the CSS |
| `foldedScreens.hover.js` | hover, tap, Escape, positioning |
| `foldedScreens.setting.js` | the setting's tap |

## Hooks outside this folder

Each a line marked `feature: folded-screens` (`grep -rn "feature: folded-screens" src tests`): `board/boardLaneStickies.read.js` (2),
`board/view.js` (2), `ui/settings.js` (3). Not marked, because they are plain structure: the `.bd-card-body` box in `board/board.parts.js` and
its `display: contents` in `styles.css`.

## To remove

1. Delete this folder.
2. Delete `tests/gwt/folded-screens.test.mjs`, `tests/folded-screens.test.js` and `tests/feature-folded-screens-boundary.test.js`.
3. Delete every line marked `feature: folded-screens` (the boundary test removes them in a copy and checks every file still parses and the Board still draws).

Screens then draw in full on the Board, as before.
