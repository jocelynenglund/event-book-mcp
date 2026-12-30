// BOARD SHEETS - Slice Scenarios Drawer (SV): a slice's scenarios, each folded to its name and opened to its Given / When / Then
// lines (Scenario Lines), with how many open comments each has and whether any of them carries ids to hide. readOnly: not
// checked out here, so no Edit and no + Scenario. null when the slice is gone.
import { sliceTitle, getScenariosShown } from '../../../core/projections.js'; // feature: field-examples
import { draftCheck } from '../../fieldExamples/draftCheck.read.js'; // feature: field-examples
import { idsHidden, scenarioHasIds } from '../../scenarios/ids.js';
import { scenarioLines } from '../../scenarios/scenarioLines.read.js';
import { commentsOn } from '../../comments/read.js';
import { scenarioOwnEndingExtra } from '../../cloneSlice/scenarioOwnEnding.read.js'; // feature: clone-slice

// What other features add to a scenario in the drawer: (book, scenarioId) → { kind, view } or null (the drawer draws each, by its kind: scenarios.parts.js)
const scenarioExtraViews = [
  scenarioOwnEndingExtra, // feature: clone-slice
];
// The same for what only looks (offered when the drawer is read only too)
const scenarioLookingExtraViews = [
];

export function sliceScenariosDrawer(book, sliceId, { readOnly = false } = {}) {
  const slice = book.slices[sliceId];
  if (!slice) return null;
  const openOn = scenarioId => commentsOn(book, sliceId, scenarioId).filter(c => !c.resolved).length;
  const scenarios = getScenariosShown(sliceId, book); // feature: field-examples
  const onSlice = openOn(null);
  return {
    sliceId, sub: sliceTitle(slice, book), readOnly,
    hasIds: scenarios.some(s => scenarioHasIds(s, book)), idsHidden: idsHidden(),
    sliceComment: onSlice ? `${onSlice} open on the slice` : 'Comment on the slice',
    scenarios: scenarios.map(scn => {
      const open = openOn(scn.id);
      return { id: scn.id, sliceId, readOnly, name: scn.name || 'Scenario', mustHave: !!scn.mustHave, openComments: open, commentLabel: open ? `${open} open` : 'Comment', lines: scenarioLines(book, scn), ...(scn.draft && !readOnly ? { draft: draftCheck(book, scn.id) } : {}), // feature: field-examples
        ...((extras => extras.length ? { extras } : {})([...(readOnly ? [] : scenarioExtraViews), ...scenarioLookingExtraViews].map(extra => extra(book, scn.id)).filter(Boolean))) };
    })
  };
}
