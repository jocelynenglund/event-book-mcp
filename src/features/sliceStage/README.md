# Slice stage (a small tab on every slice: Sketch to Verified)

Every slice shows its stage as one word on a small folder tab on its top edge, to the right: on the board's slice headers, the Outline's rows (phone and desktop), the slice page's header and the share pictures (a **Stages** switch in the share sheet, on by default; not for Slides). Tap the tab: a sheet says what the stage means and the next step, with its action where one exists (To refine: **Tick Refined**; Needs a look: **Show the ✗ verdicts**; Built: **Open the build book** when it is on this device).

Nothing is stored: the stage is derived from what the book already says, and agrees with the stage filter (Sketch + To refine = "To refine", Refined + Building = "Ready", Built + Verified = "Done").

| Word | When |
| --- | --- |
| SKETCH | nothing written yet |
| TO REFINE | scenarios (or paragraphs) written, or waived, no Refined tick |
| REFINED | ticked Refined |
| BUILDING | refined, in the press set of a plan at the press or being built |
| BUILT | confirmed built (Done), or a slice of a published edition not tried yet |
| PARTLY BUILT · n of m passing | in a build book: some scenarios are "not passing yet" (amber) |
| NOT BUILT YET | in a build book: every scenario is "not passing yet" (grey, dashed) |
| VERIFIED | while verifying an edition, every scenario tried and works |
| NEEDS A LOOK | while verifying an edition, a scenario has an open ✗ |

Secondary marks on the tab: ∅ (scenarios waived: "no scenario needed") and △ (changed since it was built: a SliceBuiltCleared after SliceMarkedBuilt; the projection keeps `changedSinceBuilt` on the slice until it is built again).

| View (file) | Component (`sliceStage.parts.js`) |
| --- | --- |
| Slice Stage (`sliceStage.read.js`) | `sliceStageTab` (and `sliceStage.canvas.js`, the same tab on a share picture) |
| Slice Stage Popover (`sliceStagePopover.read.js`) | `sliceStagePopover` |

Tests: `tests/gwt/slice-stage.test.mjs` (views, component tests), `tests/slice-stage.test.js` (browser: board, Outlines, slice page, popover, Tick Refined, share), `tests/feature-slice-stage-boundary.test.js`.

## Hooks outside this folder

Lines marked `feature: slice-stage` (`grep -rn "feature: slice-stage" src`): the projection's `changedSinceBuilt` (core/projections.js), the header and row extras (board, Outline), the desk row and slice page head, the share shot, chip and renderers, and the start-up and tap listener in `main.js`.

## To remove

1. Delete this folder, `tests/gwt/slice-stage.test.mjs`, `tests/slice-stage.test.js` and `tests/feature-slice-stage-boundary.test.js`.
2. Delete every line marked `feature: slice-stage` (each a whole line).
