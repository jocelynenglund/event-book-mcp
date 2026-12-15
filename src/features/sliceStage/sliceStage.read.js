// ===========================================
// SLICE STAGE - Slice Stage (feature: slice-stage): the one word on a slice's tab. Derived from what the book already says, no events of
// its own, and in step with the stage filter (filter/stage.js): To refine = SKETCH + TO REFINE, Ready = REFINED + BUILDING, Done = BUILT + VERIFIED.
//   NEEDS A LOOK  while verifying an edition, a scenario of the slice has an open ✗ verdict
//   VERIFIED      while verifying an edition, every scenario was tried and works
//   BUILT         confirmed built from the tests (the plan's Done), or a slice of a published edition not tried yet
//   BUILDING      refined, in the plan's press set, and the plan is at the press or being built
//   REFINED       the owner ticked Refined
//   TO REFINE     has scenarios (or paragraphs), or needs none (waived), but no tick yet
//   SKETCH        nothing written yet
// Secondary marks: waived ("no scenario needed") and changed (it was built, then edited).
// ===========================================

import { getScenariosForSlice } from '../../core/projections.js';
import { verifyingEdition } from '../verify/command.js';
import { sliceVerdict } from '../verify/sliceVerdict.read.js';
import { isBuildState, builtState } from '../buildVersions/rules.js';
import { externalSlice } from '../chapterContext/chapterContext.rules.js'; // feature: chapter-context

export const STAGES = {
  sketch: 'Sketch', toRefine: 'To refine', refined: 'Refined', building: 'Building', built: 'Built', partlyBuilt: 'Partly built', notBuilt: 'Not built yet', verified: 'Verified', needsLook: 'Needs a look'
};

const hasContent = (state, slice) => !!slice.waived || getScenariosForSlice(slice.id, state).length > 0
  || Object.values(state.paragraphs || {}).some(p => p.sliceId === slice.id);

const inPress = (state, id) => !!state.press && state.press.stage !== 'built' && (state.press.slices || []).includes(id);

// In a build book, "built" depends on the slice's scenarios (buildVersions builtState): built, partlyBuilt (the word says "· 3 of 4 passing"), notBuilt.
const builtStage = (state, slice) => {
  if (!isBuildState(state)) return { stage: 'built', word: STAGES.built };
  const b = builtState(getScenariosForSlice(slice.id, state));
  return { stage: b.state, word: b.label };
};

// -> null for a slice that is gone, else { sliceId, stage, word, waived, changed }
export function sliceStage(state, sliceId) {
  const slice = state.slices?.[sliceId];
  if (!slice) return null;
  if (externalSlice(state, slice)) return null; // feature: chapter-context
  const edition = verifyingEdition(state);
  const verdict = edition == null ? null : sliceVerdict(state, edition, sliceId).overall;
  const stage = verdict === 'fails' ? 'needsLook'
    : verdict === 'works' ? 'verified'
    : slice.built || edition != null ? 'built*'
    : slice.refined ? (inPress(state, sliceId) ? 'building' : 'refined')
    : hasContent(state, slice) ? 'toRefine' : 'sketch';
  const shown = stage === 'built*' ? builtStage(state, slice) : { stage, word: STAGES[stage] };
  return { sliceId, stage: shown.stage, word: shown.word, waived: !!slice.waived, changed: !slice.built && !!slice.changedSinceBuilt };
}

// The same view as an "extra" of a slice's header on the board and of its Outline row: (state, slice) -> { kind, view } or null
export const sliceStageExtra = (state, slice) => { const view = sliceStage(state, slice.id); return view ? { kind: 'sliceStage', view } : null; };
