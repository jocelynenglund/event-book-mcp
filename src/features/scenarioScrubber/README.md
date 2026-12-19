# Scenario scrubber (step through a view scenario's Given events and watch the read model fill in)

Jocelyn, 2026-12-19 ("just build it"; plan: Event Book `m_mxu7thj2r37bo`). A view scenario is Given events and a Then read model, but the
page only shows the end. The scrubber shows it as a recording: ‹ › and a slider move from step 0 (nothing yet) to the last Given event, the
event at that step is marked, and the read model beside it shows what the events so far give it. **Looking only: it records no events.**

- **Where a field comes from is the book's own notion** (`fieldMapping/mappings.js`, shared with the completeness check and the field trace):
  the sources it is mapped from (a field of an event, a whole event, a list's item fields), else a field of the same name on an event. A list
  field (array) gains a row for each event that feeds it; a later event overwrites a plain field.
- **Not yet / no event gives it**: before the last step a field no event has given yet waits (greyed); at the last step it reads
  "status (no event gives it)". A list view (the Then holds example rows) is read as the rows the events make.
- **Differs** (last step only): where the Then's value is not what the events give: "total: the Then says 15, the events give 12" (⚠ on the sheet).
- **On the sheet**: a slice's scenarios drawer, under a scenario's Comment / Edit: "⏱ Scrub" (folded, so the drawer does not grow; offered
  read only too). It opens at step 1. The slider is keyboard accessible, labelled "Step N of M"; on a phone the events sit above the read model.
- **For agents**: `scrub_scenario { slice, scenario }` (`scenarioScrubber.mcp.js`) answers every step as text, ending with what the Then
  disagrees on and the fields no event gives. A scenario the slice does not have is refused with the ones it has.

| File | What |
| --- | --- |
| `scenarioScrub.rules.js` | what the events give the read model, step by step (shared by both views) |
| `scenarioScrub.read.js` | view **Scenario Scrub**: a scenario at step N |
| `scenarioScrubOffer.read.js` | view **Scenario Scrub Offer**: whether a scenario offers "⏱ Scrub" |
| `scenarioScrubReply.read.js` | view **Scenario Scrub Reply**: what `scrub_scenario` answers |
| `scenarioScrubber.parts.js` | components **Scrub toggle**, **Scenario scrubber** |
| `scenarioScrubber.sheet.js` | the taps (‹ ›, ⏱ Scrub) and the slider; changes only the part that moves |
| `scenarioScrubber.styles.js` | the CSS (`scrub-` prefix) |
| `scenarioScrubber.mcp.js` | the `scrub_scenario` tool |

## Hooks outside this folder

Every one is a line marked `feature: scenario-scrubber` (`grep -rn "feature: scenario-scrubber" src tools tests`): `board/sheets/sliceScenariosDrawer.read.js` (2),
`board/sheets/scenarios.parts.js` (2: the scenario's button), `board/sheets.js` (2: the taps), `tools/eventpad-mcp/server.mjs` (2),
`tools/eventpad-mcp/README.md` (1).

## To remove

1. Delete this folder.
2. Delete `tests/gwt/scenario-scrubber.test.mjs`, `tests/scenario-scrubber.test.js`, `tests/mcp-scenario-scrubber.test.js` and `tests/feature-scenario-scrubber-boundary.test.js`.
3. Delete every line marked `feature: scenario-scrubber` (the lists they sit in stay; the boundary test removes them in a copy and checks every file still parses and the drawer still opens).
