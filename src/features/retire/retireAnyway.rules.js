// ===========================================
// RETIRE - SC: Retire Plan Anyway — the owner retires a plan on her word, whether some or none of its slices are
// marked built. PlanRetired { modelId, app, edition, retiredAt, byOwner: true, unconfirmed: [slice names] } (the same
// event the shelf, readyToRetire and the library already read). A plan waiting at the press leaves it first
// (PressStopped); one being built is refused. Pure over the plan's history: { events } or { refused }.
// ===========================================

import { projectState } from '../../core/projections.js';
import { readyToRetire } from './readyToRetire.read.js';
import { retireAnywayConfirm } from './retireAnywayConfirm.read.js';

export function retirePlanAnyway(history, { modelId = null, now = new Date().toISOString() } = {}) {
  const state = projectState(history);
  if (state.retired) return { refused: 'Already retired' };
  if (state.press?.stage === 'building') return { refused: `Being built by ${state.press.builder}: it can't be retired now` };
  const v = readyToRetire(history, modelId);
  const { unconfirmed } = retireAnywayConfirm(history, modelId);
  const events = [];
  if (state.press) events.push({ type: 'PressStopped', data: {} });
  events.push({ type: 'PlanRetired', data: { modelId, app: v.app, edition: v.edition, retiredAt: now, byOwner: true, unconfirmed } });
  return { events };
}

// SC: Retire Plan on her word, by an agent — when she has said so in chat, quoted exactly. `refusal` is what retiring against
// the build books said (retireAcross: { refused, unmatched, marks }): the matched slices are marked built at the build's
// commit as ever, the unmatched ones are marked built "by owner's word" (SliceMarkedBuilt byOwnersWord), and PlanRetired
// is the one her in-app Retire anyway writes (byOwner, unconfirmed) plus byOwnersWord { herWords, when, agent }.
// Evidence an agent noted stays on the plan. { events, confirmed } or { refused }.
export function retireOnHerWord(history, refusal, { modelId = null, now = new Date().toISOString(), herWords = '', when = null, agent = null, against = [] } = {}) {
  const words = String(herWords ?? '').trim();
  if (!words) return { refused: 'Retire anyway needs her words, verbatim' };
  const marks = refusal.marks || [];
  const unmatched = refusal.unmatched || [];
  const state = projectState(history);
  if (state.retired) return { already: true };
  const at = String(when ?? '').trim();
  const parsed = at && !isNaN(Date.parse(at)) ? new Date(at).toISOString() : null;
  const byWord = unmatched.map(u => ({ type: 'SliceMarkedBuilt', data: { sliceId: u.sliceId, commit: null, byOwnersWord: true } }));
  const v = readyToRetire([...history, ...marks], modelId);
  const events = [...marks, ...byWord, { type: 'PlanRetired', data: { modelId, app: v.app, edition: v.edition, retiredAt: now, byOwner: true,
    unconfirmed: unmatched.map(u => u.title), ...(against.length ? { against } : {}), matched: marks.length,
    byOwnersWord: { herWords: words, when: parsed || at || now, agent: agent || null } } }];
  return { events, confirmed: marks.length, byWord: unmatched.length };
}
