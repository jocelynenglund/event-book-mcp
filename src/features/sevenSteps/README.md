# Seven steps (where a chapter stands in Event Modeling)

Jocelyn, 2026-12-15: show where each chapter stands in Event Modeling's seven steps (Adam Dymitruk's order, as in the linux.com intro).
Nothing is stored: the strip is read from the book each time, so it moves as the chapter does.

## The rule (`sevenSteps.rules.js`, pure: `chapterSteps(chapter, state)`)

Each step asks only about itself; `next` is the first step not done, with a short hint.

| Step | Done when |
| --- | --- |
| 1 Brainstorm | the chapter holds at least one event (on a slice, or a draft event of the Outline's brief) |
| 2 Plot | two or more events, or one event that sits on a slice (a lone draft is not on the timeline yet) |
| 3 Storyboard | it has slices and every slice a user drives (not an automation) has a screen; a view slice whose read model is read only by automations (an automation's to-do list) needs none |
| 4 Do | a slice of it holds a command |
| 5 See | a slice of it holds a view (read model) or an automation (a processor) |
| 6 Own | the chapter has a context (who owns it), or it holds events and every one is marked external |
| 7 Specify | it has slices and every command and view slice has a scenario or is waived ("No scenario needed") |

The Outline's ladder (`reached: scenarios …`, the Outline-goals feature) is a different thing (described, criteria, events … refined, built) and stays as it is, MCP included.

## Where it shows

| View (file) | Component (`sevenSteps.parts.js`) |
| --- | --- |
| Chapter Steps Strip (`chapterStepsStrip.read.js`) | `chapterStepsStripButton`: seven small segments (filled = done, the next one outlined) and the next step's name, in the board's chapter header and the Outline's chapter row; a button, `aria-label` "Event Modeling steps: 4 of 7 — next: Own" |
| Chapter Steps Popover (`chapterStepsPopover.read.js`) | `chapterStepsPopoverBox`: the seven steps with ✓ and the hint for the next ("Next: plot the events in order"); Escape or a tap outside closes it |

`sevenSteps.sheet.js` is the taps, `sevenSteps.styles.js` the look (neutral tokens and the accent; not the Event Modeling sticky colours). On a narrow chapter and on phones the name is hidden and the segments stay.

## Where it hooks in (lines marked `// feature: seven-steps`)

`main.js`, the board's view and parts, the Outline's view and parts, and the desktop Outline's screen file. The rule also reads two optional corners of the book, marked on their own lines (the Outline's draft events and the chapter contexts); without those features it still works from slices and external events.

## To remove

Delete this folder, `tests/gwt/seven-steps.test.mjs`, `tests/seven-steps.browser.test.js` and `tests/feature-seven-steps-boundary.test.js`, then every line marked `feature: seven-steps`
(`grep -rn "feature: seven-steps" src tests`). Nothing is stored, so books are untouched.
