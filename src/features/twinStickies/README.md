# Twin stickies (merge two stickies that are one)

A book never keeps two stickies of one type and one name. A twin looked like this: an event woke an automation as its trigger, and a
scenario's Given named the same event with its marker ("Gateway Charge Settled (external)"), which the lookup did not know for the
event with the marker taken off, so it made a second sticky; the slice then drew both.

- **Prevention** (core, not removable: `src/core/stickyNames.js`): whatever makes a sticky by name looks for the book's own first
  (`findSticky`: type and name, ignoring case and spaces, and for an event a trailing "(external)"). `outline/command.js` `findByName` (plan
  steps, scenarios, the outline forms, Pad notes, Make chapter, the plain-text import), `board/command.js` `addToSlice` with a name, `planFile/build.js`
  `elementByName` (an event written with its marker that the book lacks is made once, unmarked, and external) and the MCP's `rename_sticky`
  (refused when another sticky has the name) all use it.
- **The hint** (a completeness gap, `kind: 'twin'`, in the fix list, the Outline's count and `fix_gaps`): "Two stickies are both called ‹Name›",
  once per twin, on the first slice that draws either of the two. The keeper is the one that wakes an automation, else the most used
  (slices, links, scenarios), else the first made.
- **The fix, "Merge them"** (`merge|<keeper>|<twin>`): the keeper takes the twin's place in every slice, link, scenario Given / When / Then,
  field source and update role; gains the fields and marks it lacked (external, stored elsewhere, published, to-do, list, flow); the twin is
  removed. One action, one undo. Refused for another type, itself, a sticky that is gone, and (for an agent) a ☑ Refined slice it changes.
- **Meanwhile** `board/processorReads.js` `shownStickies` shows a sticky drawn twice on a slice once, in every view (the trigger wins).
- **Agent tools**: `fix_gaps` lists the gap and its fix; `apply_fix "merge|<keeper>|<twin>"` does it.

## What is here

`twinStickies.rules.js` (which are twins, which is kept, the gap), `twinStickies.command.js` (Merge Twin Stickies). No event of its own: it records
the book's existing events.

## Hooks outside this folder

Each a single line marked `feature: twin-stickies` (`grep -rn "feature: twin-stickies" src tools tests`): `fieldSources/rules.js` (2),
`fieldSources/fixes.command.js` (2), `tests/gwt/gwt.mjs` (1). The prevention and `shownStickies` stay when the feature is removed.

## To remove

1. Delete this folder.
2. Delete `tests/gwt/twin-stickies.test.mjs`, `tests/mcp-twin-stickies.test.js` and `tests/feature-twin-stickies-boundary.test.js`.
3. Delete every line marked `feature: twin-stickies`.
