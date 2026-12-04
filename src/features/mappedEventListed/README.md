# Mapped event listed (a view lists the events its fields are mapped from)

A view's field mapped from an event (Map Field, Add Field Source) means the view reads that event, so its See slice lists it: the board's
"N events it reads" counts it.

- **Prevention:** Map Field and Add Field Source on a read model also draw the event into the view's slice (the same sticky, at the end,
  `SliceElementAdded`), in the same action: one undo. Already listed, or an event that wakes the slice's automation: nothing added. A command's or
  an event's field: nothing added. Clearing a mapping leaves the event where it is.
- **The hint** (a completeness gap, `kind: 'mapped-event'`, in the fix list, the Outline's count and `fix_gaps`) for books where it wasn't done:
  "Reads ‹field› from ‹Event› but doesn't list it", fix "Add it" (`draw|<slice>|<event>`, one undo).

## What is here

`mappedEventListed.rules.js` (which slices should list it, the gap), `mappedEventListed.command.js` (List Mapped Event). No event of its own.

## Hooks outside this folder

Each a single line marked `feature: mapped-event-listed`: `fieldMapping/command.js` (3), `fieldSources/rules.js` (2), `tests/gwt/gwt.mjs` (1).

## To remove

1. Delete this folder.
2. Delete `tests/gwt/mapped-event-listed.test.mjs`, `tests/feature-mapped-event-listed-boundary.test.js` and `tests/mapped-event-listed.browser.test.js`.
3. Delete every line marked `feature: mapped-event-listed`.
