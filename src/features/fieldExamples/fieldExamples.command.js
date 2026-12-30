// ===========================================
// FIELD EXAMPLES - Commands
// SC: Draft Happy Case — a live change (a person's or an agent tool's, never an import) that gives a slice's fields examples writes
//     its happy case in the same undo step, while the slice has no scenario of anyone's. The draft follows the examples until it is
//     confirmed or edited. A deleted draft does not come back.
// SC: Confirm Draft — "Looks right": the drafted scenario is the person's from now on.
// ===========================================

import { appendEvent, EventTypes } from '../../core/eventStore.js';
import { projectState, getScenariosForSlice, getDraftScenarios } from '../../core/projections.js';
import { isLiterature } from '../literature/rules.js';
import { draftOf, draftSource, DRAFT_NAME } from './fieldExamples.rules.js';

const newScenarioId = () => 'scn_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
const sources = state => new Map(Object.keys(state.slices).map(id => [id, draftSource(state, id)]));
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

// Run a live change; the slices whose examples it changed get their draft written or brought up to date. `made` (a list) takes
// the ids of the slices that got a new draft. -> what the change returned
export function withExampleDrafts(change, made = []) {
  const before = sources(projectState());
  const result = change();
  const state = projectState();
  if (isLiterature(state)) return result;
  for (const [sliceId, source] of sources(state)) {
    if (source === (before.get(sliceId) ?? '')) continue;
    if (writeDraft(sliceId)) made.push(sliceId);
  }
  return result;
}

// The slice's draft written, updated or withdrawn. -> true when a new one was made
function writeDraft(sliceId) {
  const state = projectState();
  const slice = state.slices[sliceId];
  if (!slice || slice.waived || getScenariosForSlice(sliceId, state).length) return false;
  const draft = getDraftScenarios(sliceId, state)[0];
  const want = draftOf(state, sliceId);
  if (!want) {
    if (draft) appendEvent(EventTypes.ScenarioDeleted, { scenarioId: draft.id, sliceId, withdrawn: true });
    return false;
  }
  if (!draft && slice.draftDeclined) return false;
  const scenarioId = draft?.id || newScenarioId();
  if (!draft && !appendEvent(EventTypes.ScenarioAdded, { sliceId, scenarioId, name: DRAFT_NAME, scenarioType: want.type, draft: true })) return false;
  if (!same(draft?.given || [], want.given)) appendEvent(EventTypes.GivenSet, { scenarioId, events: want.given, draft: true });
  if (want.when && !same(draft?.when, want.when)) appendEvent(EventTypes.WhenSet, { scenarioId, ...want.when, draft: true });
  const { type, ...then } = want.then;
  if (!same(draft?.then, want.then)) appendEvent(type === 'event' ? EventTypes.ThenEventSet : EventTypes.ThenReadModelSet, { scenarioId, ...then, draft: true });
  return !draft;
}

// Returns why it was refused, or null
export function confirmDraft(scenarioId) {
  if (!projectState().scenarios[scenarioId]?.draft) return 'No such draft';
  return appendEvent(EventTypes.ScenarioDraftConfirmed, { scenarioId }) ? null : 'Read only';
}
