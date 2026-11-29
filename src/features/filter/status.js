// ===========================================
// STATUS FILTER - the stage chips on the board and the outline, and the tap that picks one.
// The choice and the book's stages are stage.js; what the chips answer is Stage Filter Counts
// (stageFilterCounts.read.js); the chips are the Stage chips component (filter.parts.js).
// ===========================================

import { stageFilterCounts } from './stageFilterCounts.read.js';
import { stageChips } from './filter.parts.js';
import { chooseStage, bookDrawn } from './stage.js';
import { openQuestionsSwitch } from '../openQuestions/openQuestionsSwitch.read.js';   // feature: open-questions
import { openQuestionsSwitchChip } from '../openQuestions/openQuestions.parts.js';
import { toggleOpenQuestions } from '../openQuestions/openQuestions.js';

export { filterFor, stageOf, statusFilter, filtering, shows, emptyText } from './stage.js';

// The chips, with how many slices are at each stage
export const statusChips = slices => stageChips(stageFilterCounts(slices)) + (slices.length ? openQuestionsSwitchChip(openQuestionsSwitch(bookDrawn())) : '');

export function initStatusFilter(render) {
  document.addEventListener('click', e => {
    if (e.target.closest('[data-open-questions]')) { toggleOpenQuestions(); render(); return; }   // feature: open-questions
    const t = e.target.closest('[data-status-filter]');
    if (!t) return;
    chooseStage(t.dataset.statusFilter);
    render();
  });
}
