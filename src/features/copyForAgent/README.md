# Copy for an agent

Jocelyn, 2026-12-05 (desktop Outline, a scenario card): "i need the board id here or board link so i can quickly refer to an agent".

A small 🔗 ("Copy for an agent", its aria-label and title) copies one line an agent can act on:

    Event Book "shopPing · merged plan" https://eventbook.itsybit.se/?book=m_mxapsu3m90495 · S5 Who's in the household (#3x66g) · scenario "Anna, Olle with pings, Kim gone"

- **The book**: its name and its `?book=` link (the library id the agents' `open_model` takes). A book only on this device says
  `(on this device only: <its local id>)` instead of a link.
- **The slice**: its S-number (the numbers the agents' outline prints; left out when the slice has none) and title, and its stable ref
  `#xxxxx` (`sliceShortRef` in `core/projections.js`, the same function the MCP server prints).
- **The scenario**: its name. No slice or scenario deep link exists in the app's URL, so none is written.

Where it shows: each scenario card's header and each slice's row in the desktop Outline; each slice row and each scenario row in the phone
Outline; the slice's ⋮ menu (board and Outline) and the book's ⋮ menu ("Copy for an agent": the book line only). A tap copies and toasts
"Copied for an agent". The board's scenario sheet has no header row to hold it, so it has none.

## What is here

Views `copyForAgentLine.read.js` (the line, the button's view) and `copyForAgentMenuOption.read.js` (a menu row); components in `copyForAgent.parts.js` (`copyForAgentButton`, `copyForAgentOption`); `copyForAgent.wire.js` (the
tap, and the button's CSS); `copyForAgent.where.js` (the open book's id and whether it is in the library).

## Hooks outside this folder

Every one is a line marked `feature: copy-for-agent` (`grep -rn "feature: copy-for-agent" src tools tests`): `main.js` (4: start the tap, the book
menu's row), `board/sheets/sliceMenu.js` (3), `outline/outlineSliceRow.read.js` (1: each scenario's line), `outline/view.js` (2: each row's line),
`outline/outline.parts.js` (3), and the desktop Outline's parts (2: the `agent` slots) and screen (5).
`sliceShortRef` in `core/projections.js` and the MCP server's use of it are not feature code: they stay.

## To remove

1. Delete this folder.
2. Delete `tests/gwt/copy-for-agent.test.mjs`, `tests/copy-for-agent.test.js` and `tests/feature-copy-for-agent-boundary.test.js`.
3. Delete every line marked `feature: copy-for-agent`.
