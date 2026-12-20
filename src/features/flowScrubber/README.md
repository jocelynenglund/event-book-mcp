# Flow scrubber (scrub a read model along a flow: the events a flow records, and the read model filling in)

Jocelyn, 2026-12-20 ("just build it"; plan: Event Book `m_mxv8x7jsezvvw`). A read model on the Board has a **⏱** (a read model in a view slice; a span with
role button, so Tab and Enter reach it, 44 px on touch). It opens a sheet that scrubs it along a **flow**: the flow chips, ‹ › and the slider ("Step N of M"),
the flow's events (the one at this step marked, later ones greyed) and the read model as the story up to that step gives it. **Looking only: it records no events.**
Builds on the scenario scrubber (`../scenarioScrubber/scenarioScrub.rules.js`: the fold of events into a read model through the book's field mappings).

- **A flow** is a name, across the book: **main** is the main line (slices on no flow; alternates with no flow are left out); another flow is the main line with the
  slices its alternates replace swapped for the flow's own slices (the same name in two chapters is the same way through).
- **Its story**: for each Do / Auto slice in order, its **main scenario** (first ★ must-have) gives its Then event with that scenario's values. A refusal or "nothing"
  records no event (skipped); a slice with no ★ scenario is **left out** and named ("Mark it baked (no ★ scenario yet)"). **Disagree**: a field whose example differs
  between steps ("orderId: o1 in Add to basket, o2 in Place the order: outside the delivery area").
- **The read model along it**: an event feeds it only if the read model's own slice holds that event (by sticky, else by name), so a refusal event feeds nothing.
  **Step 0** is after the **setup**: the events the read model's own main scenario starts from that no Do / Auto slice records (a menu's pizzas), listed "(setup)".
  A field no event in this flow gives says so: "driver (no event in this flow gives it)".
- **Decided**: opens at step 1; the whole flow counts, not only the slices before the view; the ⏱ is always shown (touch and keyboard), not only on hover.
- **For agents**: `scrub_flow { readModel, flow? }` (`flowScrubber.mcp.js`). Unknown flow: `No flow "by bike" passes My order. Its flows: main`.

| File | What |
| --- | --- |
| `flowScrub.rules.js` | flows, a flow's slices and events, setup, disagreements, the read model along a flow |
| `flowStory.read.js` | view **A flow's story** |
| `flowsToScrub.read.js` | view **Flows to scrub** (the chips) |
| `flowScrub.read.js` | view **Flow Scrub**: the read model at step N |
| `flowScrubOffer.read.js` | view **Flow Scrub Offer**: whether a sticky offers ⏱ |
| `flowScrubReply.read.js` | view **Flow Scrub Reply**: what `scrub_flow` answers |
| `flowScrub.parts.js` | components **Flow scrub button**, **Flow chips**, **Flow scrubber**, **Flow story** |
| `flowScrub.sheet.js` | the sheet and its taps (chips, ‹ ›, the slider) |
| `flowScrubber.styles.js` | the CSS (`flowsc-` prefix) |
| `flowScrubber.mcp.js` | the `scrub_flow` tool |

## Hooks outside this folder

Every one is a line marked `feature: flow-scrubber` (`grep -rn "feature: flow-scrubber" src tools tests`): `board/boardLaneStickies.read.js` (2), `board/board.parts.js` (2: the ⏱ on a
read model's sticky), `board/sheets.js` (6: the taps, the Enter key, the sheet), `tools/eventpad-mcp/server.mjs` (2), `tools/eventpad-mcp/README.md` (1).
It depends on the scenario scrubber (the fold) and on Clone slice (`alternateOf`): removing Clone slice removes this too (its boundary test lists it).

## To remove

1. Delete this folder.
2. Delete `tests/gwt/flow-scrubber.test.mjs`, `tests/flow-scrubber.test.js`, `tests/mcp-flow-scrubber.test.js` and `tests/feature-flow-scrubber-boundary.test.js`.
3. Delete every line marked `feature: flow-scrubber`. In `tests/gwt/view-queries.test.mjs` the Board card text loses its "⏱ ".
