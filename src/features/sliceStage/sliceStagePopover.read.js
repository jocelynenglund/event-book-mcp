// ===========================================
// SLICE STAGE - Slice Stage Popover (feature: slice-stage): what the tapped tab says in words, and the next step with its action when
// there is one. TO REFINE -> Tick Refined; NEEDS A LOOK -> the ✗ verdicts; BUILT -> the build book's edition (when it is on this device).
// ===========================================

import { projectState, sliceTitle, sliceRef } from '../../core/projections.js';
import { readModelEvents, listModels } from '../../core/eventStore.js';
import { buildBookName, appOfPlan } from '../buildVersions/rules.js';
import { sliceStage } from './sliceStage.read.js';

const MEANS = {
  sketch: ['Nothing written yet.', 'Write its scenarios, or waive them from ⋮ if it needs none.'],
  toRefine: ['It has its scenarios (or needs none) and waits for the Refined tick.', 'Tick Refined when the slice is planned out.'],
  refined: ['Planned out and ready to build.', 'Send the plan to press.'],
  building: ['At the press, or being built right now.', 'Wait for the build: the plan is checked in with it.'],
  built: ['Confirmed built from the tests.', 'Open the build book to see what shipped.'],
  partlyBuilt: ['Some of its scenarios pass in the build, and some are written but not passing yet.', 'Finish the scenarios marked "not passing yet".'],
  notBuilt: ['Its scenarios are written, but none passes in the build yet.', 'Build the slice so its scenarios pass.'],
  verified: ['Built, and every scenario was tried in the app and works.', 'Nothing left to do.'],
  needsLook: ['A scenario was tried in the app and does not work.', 'Open the ✗ verdicts and read what happened.']
};

// The app's build book on this device, when this book is a plan that follows it
function buildBookOf(state) {
  const app = state.follow?.app || appOfPlan(state) || state.press?.app || null;
  if (!app) return null;
  const found = listModels().find(m => projectState(readModelEvents(m.id)).modelName === buildBookName(app));
  return found ? { id: found.id, name: buildBookName(app) } : null;
}

// state: the open book. The build book is looked up only for a built slice, and this runs on a tap, never on a draw.
export function sliceStagePopover(state, sliceId, { readOnly = false } = {}) {
  const s = sliceStage(state, sliceId);
  if (!s) return null;
  const slice = state.slices[sliceId];
  const [means, next] = MEANS[s.stage];
  const book = s.stage === 'built' ? buildBookOf(state) : null;
  const action = s.stage === 'toRefine' && !readOnly ? { kind: 'refine', label: 'Tick Refined' }
    : s.stage === 'needsLook' ? { kind: 'verdicts', label: 'Show the ✗ verdicts' }
    : book ? { kind: 'build-book', label: 'Open the build book', bookId: book.id }
    : null;
  return {
    sliceId, stage: s.stage, word: s.word, title: sliceTitle(slice, state), ref: sliceRef(state, sliceId), means, next, action,
    notes: [...(s.waived ? ['No scenario needed: its scenarios were waived.'] : []), ...(s.changed ? ['Changed since it was built: it needs building again.'] : [])]
  };
}
