// ===========================================
// OPEN QUESTIONS - Open Questions Switch (SV)
// What the switch beside the stage chips says: "Open questions" with the book's count while on, "Open questions: off" while off.
// { on, label, count (the book's open questions; null while off) }
// ===========================================

import { fieldSources } from '../fieldSources/rules.js';
import { openQuestionsOn } from './openQuestions.js';

export function openQuestionsSwitch(state) {
  const on = openQuestionsOn();
  const count = on && state ? fieldSources(state).gaps.length : null;
  return { on, count, label: on ? 'Open questions' : 'Open questions: off' };
}
