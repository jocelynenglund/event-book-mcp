// ===========================================
// HOME - On Your Desk (SV): the five books changed most recently on this device, each as a manuscript cover:
// its name, its app, when it was edited, and where it stands (a ribbon or a paperclip).
//   typesetting: an agent has it (checked out to Claude, or a builder took the plan to build)
//   press:       sent to the press, waiting for a builder
//   desk:        checked out here, or only on this device: yours to edit
//   readonly:    checked in, on loan to another device, an edition, a build book, a rejected plan
// books: [{ id, updatedAt, events, state? }]. loans: { id: { status, device } } as the Library Screen has them.
// expanded: "All recent" is open (15 covers instead of 5; the link is there only when there are more than 5).
// -> { shown, covers: [{ id, title, app, kind, edited, stand: { key, label }, tilt }], more }
// (feature: home, see README.md)
// ===========================================

import { projectState } from '../../core/projections.js';
import { isBuildBook } from '../buildVersions/rules.js';
import { agoText, projectOf, rejectedPlan } from './home.rules.js';
import { deskCoverImprint } from '../imprint/deskCoverImprint.read.js'; // feature: imprint

const STANDS = {
  typesetting: { key: 'typesetting', label: 'typesetting' },
  press: { key: 'press', label: 'at the press' },
  desk: { key: 'desk', label: 'on your desk' },
  readonly: { key: 'readonly', label: 'read only' }
};

function standOf(state, loan, build) {
  const status = loan?.status || 'private';
  if (status === 'on-loan-agent' || state.press?.stage === 'building') return STANDS.typesetting;
  if (state.press?.stage === 'press') return STANDS.press;
  if (build || state.edition?.published || rejectedPlan(state) || status === 'checked-in' || status === 'on-loan') return STANDS.readonly;
  return STANDS.desk;
}

const FEW = 5, MANY = 15;

export function onYourDesk(books, { loans = {}, now = new Date(), expanded = false } = {}) {
  const recent = books
    .filter(b => b.updatedAt && (b.events || []).length)
    .map(b => ({ b, state: b.state || projectState(b.events) }))
    .filter(({ state }) => !state.retired)
    .sort((x, y) => String(y.b.updatedAt).localeCompare(String(x.b.updatedAt)));
  const covers = recent
    .slice(0, expanded ? MANY : FEW)
    .map(({ b, state }, i) => {
      const title = state.modelName || 'Untitled model';
      const named = title.includes(' · ');
      return {
        id: b.id, title: named ? title.split(' · ').slice(1).join(' · ') : title, app: named ? projectOf(title) : '',
        kind: isBuildBook(b.events) ? 'built' : state.edition?.published ? 'published' : 'draft',
        edited: `edited ${agoText(b.updatedAt, now)}`,
        imprint: deskCoverImprint(b.events), // feature: imprint
        stand: standOf(state, loans[b.id], isBuildBook(b.events)),
        tilt: [-1.6, 1.2, -0.6, 1.8, -1.1][i % 5]
      };
    });
  return { shown: covers.length > 0, covers, more: recent.length > FEW ? (expanded ? 'Fewer ←' : 'All recent →') : null };
}
