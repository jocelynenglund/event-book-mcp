# Reject a plan

Turn a plan down without deleting it: the book and its reasoning stay on the shelf, read only, and it can be reopened later.
(Ghost events was rejected 2026-10-31; its reasoning is worth keeping.)

- **Reject**: a plan's details sheet (This book) has **Reject this plan…**: an optional reason, then Reject. `PlanRejected { reason, rejectedBy, wasAtPress }`.
  A plan waiting at the press leaves it (`wasAtPress` true); one a builder has is refused ("Being built by …: it has to come back first").
- **Rejected**: the sheet says "Rejected · ‹reason›" with **Reopen** (`PlanReopened { reopenedBy }`). On the Bookshelves the spine stays with the
  drafts, set aside (faded, dotted) with a quiet "Rejected" mark; its hover is the reason.
- **Read only while rejected**: edits are refused ("Rejected plans are read only: reopen it to change it"); comments still go on it. It can't be sent to
  press or taken by a builder (`start_building`), and `press_queue` leaves it out.
- **Agent tools** (MCP 0.22.0): `reject_plan {model, reason?}`, `reopen_plan {model}`.
- No server change: the press and checkout state live in the book's own events.

## Where it hooks in (lines marked `// feature: reject-plan`)

`core/constants.js` (the two events), `core/projections.js` (`state.rejected`, a rejected plan leaves the press), `core/eventStore.js` (read only
while rejected), `features/press/command.js` (send and start refused), `features/snapshot/keys.js`, `features/library/{screen,rowView,view}.js`
(the spine mark, the sheet section and its two actions), `styles.css` (`.rj-*`), `tools/eventpad-mcp/server.mjs` (the two tools, the press queue).

## To remove

Delete this folder and every line marked `feature: reject-plan` (tests/gwt/reject-plan.test.mjs and tests/feature-reject-plan-boundary.test.js too);
the two events then read as unknown and are ignored, so books that were rejected become plain plans again.
