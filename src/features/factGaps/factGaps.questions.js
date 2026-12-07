// FACT GAPS - The open gaps as open questions (called by fieldSources' rules once per book, after its own checks)
// An open gap is one more entry in the completeness list: it counts in the slice's, chapter's and book's open questions, shows as a ⚠ on its
// field (a field gap) and as a row of the fix list, whose one fix is "Fill it…". Filled gaps are not there.

import { sliceTitle } from '../../core/projections.js';
import { openFactGaps, gapLabel, isFactBook, WHOLE_SLICE } from './factGaps.rules.js';

export function addFactGapQuestions(state, out) {
  if (!isFactBook(state)) return;
  openFactGaps(state).forEach(g => {
    const slice = state.slices[g.sliceId];
    const el = g.elementId ? state.elements[g.elementId] : state.elements[slice.elements[0]];
    const title = sliceTitle(slice, state);
    const row = { sliceId: slice.id, slice: title, elementId: el?.id || '', sticky: g.elementId && el ? el.name : title, field: g.field || WHOLE_SLICE, why: `${gapLabel(g)}: ${g.question}`,
      fix: 'fill it in, or mark it done', kind: 'factGap', gapId: g.id, from: [], holder: null, fixes: [{ id: `gapfill|${g.id}`, kind: 'gapfill', gapId: g.id, label: 'Fill it…' }] };
    out.gaps.push(row);
    if (g.elementId && g.field && el) {
      out.at.set(`${slice.id}|${el.id}|${g.field}`, row);
      (out.checked[slice.id] ||= {})[el.id] ||= 'factGap';
    }
  });
}
