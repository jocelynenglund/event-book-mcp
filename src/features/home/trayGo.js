// ===========================================
// HOME - where a tap on the editor's tray lands: the action in one plan (feature: home, see README.md)
//   refine:    the plan's Outline, showing only the slices waiting for a Refined tick, scrolled to the first
//   questions: the plan's Outline with the open questions on, scrolled to the first slice with one
//   (retire anyway is the library's own sheet: its tap is that action, no code here)
// ===========================================

import { openModel } from '../../core/eventStore.js';
import { projectState } from '../../core/projections.js';
import { hideAllSheets } from '../../ui/sheets.js';
import { showStage } from '../filter/stage.js';
import { setOpenQuestions } from '../openQuestions/openQuestions.js';
import { firstWaiting } from './tray.rules.js';

export function goToWork(slip, id) {
  hideAllSheets();
  if (!openModel(id)) return;
  if (slip === 'questions') { setOpenQuestions(id, true); showStage('all'); } else showStage('tick');
  window.EventPad.showOutline();
  const first = firstWaiting(projectState(), slip);
  // Drawn by now: bring the first one into view (the open question itself when its field is shown)
  setTimeout(() => {
    const row = first && document.querySelector(`.ol-item[data-key="${first}"]`);
    (slip === 'questions' && row?.querySelector('.has-gap') || row)?.scrollIntoView({ block: 'center', behavior: 'auto' });
  }, 60);
}
