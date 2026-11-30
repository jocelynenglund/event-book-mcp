// ===========================================
// HOME - On Your Desk (SV): the five books changed most recently on this device, each as a manuscript cover:
// its name, its app, when it was edited, and where it stands (a ribbon or a paperclip).
//   typesetting: an agent has it (checked out to Claude, or a builder took the plan to build)
//   press:       sent to the press, waiting for a builder
//   desk:        checked out here, or only on this device: yours to edit
//   readonly:    checked in, on loan to another device, an edition, a build book, a rejected plan
// books: [{ id, updatedAt, events, state?, summary? }] (read through the book's summary). loans: { id: { status, device } } as the Library Screen has them.
// expanded: "All recent" is open (15 covers instead of 5; the link is there only when there are more than 5).
// -> { shown, covers: [{ id, title, app, kind, edited, stand: { key, label }, tilt }], more }
// (feature: home, see README.md)
// ===========================================

import { agoText, projectOf } from './home.rules.js';
import { summaryOf } from './bookSummary.js';

const STANDS = {
  typesetting: { key: 'typesetting', label: 'typesetting' },
  press: { key: 'press', label: 'at the press' },
  desk: { key: 'desk', label: 'on your desk' },
  readonly: { key: 'readonly', label: 'read only' }
};

function standOf(sum, loan) {
  const status = loan?.status || 'private';
  if (status === 'on-loan-agent' || sum.stage === 'building') return STANDS.typesetting;
  if (sum.stage === 'press') return STANDS.press;
  if (sum.build || sum.published || sum.rejected || status === 'checked-in' || status === 'on-loan') return STANDS.readonly;
  return STANDS.desk;
}

const FEW = 5, MANY = 15;

export function onYourDesk(books, { loans = {}, now = new Date(), expanded = false } = {}) {
  const recent = books
    .map(b => ({ b, sum: summaryOf(b) }))
    .filter(({ b, sum }) => b.updatedAt && sum.has && !sum.retired)
    .sort((x, y) => String(y.b.updatedAt).localeCompare(String(x.b.updatedAt)));
  const covers = recent
    .slice(0, expanded ? MANY : FEW)
    .map(({ b, sum }, i) => {
      const title = sum.name;
      const named = title.includes(' · ');
      return {
        id: b.id, title: named ? title.split(' · ').slice(1).join(' · ') : title, app: named ? projectOf(title) : '',
        kind: sum.kind,
        edited: `edited ${agoText(b.updatedAt, now)}`,
        imprint: sum.imprint, // feature: imprint
        stand: standOf(sum, loans[b.id]),
        tilt: [-1.6, 1.2, -0.6, 1.8, -1.1][i % 5]
      };
    });
  return { shown: covers.length > 0, covers, more: recent.length > FEW ? (expanded ? 'Fewer ←' : 'All recent →') : null };
}
