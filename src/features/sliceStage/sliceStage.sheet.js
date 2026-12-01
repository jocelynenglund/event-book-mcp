// ===========================================
// SLICE STAGE - The tap (feature: slice-stage): a stage tab opens its popover; the popover's action runs the command that already exists
// (Tick Refined is Mark Slice Refined, the ✗ verdicts are the stage filter's "✗ Doesn't", the build book is opened from the shelf).
// One listener on the document, so the tab works wherever it is drawn: the board, both Outlines, the slice page.
// ===========================================

import { projectState, sliceTitle } from '../../core/projections.js';
import { openModel } from '../../core/eventStore.js';
import { hideAllSheets } from '../../ui/sheets.js';
import { openBoardSheet } from '../board/sheets/shared.js';
import { showToast } from '../../ui/toast.js';
import { render } from '../../ui/feed.js';
import { isReadOnly } from '../readOnly/sheet.js';
import { markSliceRefined } from '../sliceRefined/command.js';
import { toastWithUndo } from '../undo/command.js';
import { filterFor, showStage } from '../filter/stage.js';
import { sliceStagePopover } from './sliceStagePopover.read.js';
import { sliceStagePopover as popover } from './sliceStage.parts.js';
import { ensureSliceStageStyles } from './sliceStage.styles.js';

export function openStagePopover(sliceId) {
  const view = sliceStagePopover(projectState(), sliceId, { readOnly: isReadOnly() });
  if (!view) { showToast('That slice is gone'); return; }
  openBoardSheet(popover(view));
}

function run(kind, t) {
  if (kind === 'close') { hideAllSheets(); return; }
  if (kind === 'refine') {
    const state = projectState();
    const title = sliceTitle(state.slices[t.dataset.slice], state) || 'The slice';
    const refused = markSliceRefined(t.dataset.slice);
    hideAllSheets();
    if (refused) { showToast(refused); return; }
    render();
    toastWithUndo(`${title} is refined`);
  } else if (kind === 'verdicts') {
    hideAllSheets();
    filterFor(projectState());
    showStage('fails');
    render();
  } else if (kind === 'build-book') {
    hideAllSheets();
    if (openModel(t.dataset.book)) render();
  }
}

export const initSliceStage = ensureSliceStageStyles;

// The document's click listener (added in main.js, capture): a tap on a tab opens its popover, a tap in the popover runs its action.
// Capture, so a tap on the tab never also opens the row or the page it sits on.
export function onStageTap(e) {
  const tab = e.target.closest?.('[data-stage-tab]');
  if (tab) { e.preventDefault(); e.stopPropagation(); openStagePopover(tab.dataset.stageTab); return; }
  const act = e.target.closest?.('[data-stage-action]');
  if (act) { e.preventDefault(); e.stopPropagation(); run(act.dataset.stageAction, act); }
}
