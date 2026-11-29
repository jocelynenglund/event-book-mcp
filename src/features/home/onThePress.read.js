// ===========================================
// HOME - On The Press (SV): what is being worked on now: books an agent has (and how far a builder's plan has got),
// and the plans sent to the press that wait for a builder. Nothing when none.
// books: [{ id, events, state? }]. loans: { id: { status, device } } as the Library Screen has them.
// -> { shown, working: [{ id, title, holder, progress: { green, total, text } | null }], waiting: { count, titles } | null }
// (feature: home, see README.md)
// ===========================================

import { projectState } from '../../core/projections.js';
import { rejectedPlan } from './home.rules.js';
import { planBuildProgress } from '../buildProgress/planBuildProgress.read.js';

export function onThePress(books, { loans = {} } = {}) {
  const working = [], waiting = [];
  for (const b of books) {
    if (!(b.events || []).length) continue;
    const state = b.state || projectState(b.events);
    if (state.retired || rejectedPlan(state)) continue;
    const title = state.modelName || 'Untitled model';
    const loan = loans[b.id];
    const progress = planBuildProgress(state, b.id);
    if (loan?.status === 'on-loan-agent' || state.press?.stage === 'building') {
      working.push({ id: b.id, title, holder: state.press?.stage === 'building' ? (state.press.builder || loan?.device || 'A builder') : (loan?.device || 'An agent'),
        progress: progress ? { green: progress.green, total: progress.total, text: progress.text } : null });
    } else if (state.press?.stage === 'press') waiting.push(title);
  }
  waiting.sort((a, b) => a.localeCompare(b));
  return { shown: working.length > 0 || waiting.length > 0, working, waiting: waiting.length ? { count: waiting.length, titles: waiting } : null };
}
