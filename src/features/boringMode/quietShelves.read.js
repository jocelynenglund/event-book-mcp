// ===========================================
// BORING MODE - Quiet Shelves (SV): the shelves as plain tables, one group each (Published, Drafts, On loan, Shared with me, the
// Public library): title, project, kind, when edited and a status, newest edit first. A group shows its first few rows and says
// how many there are in all ("Show all 13 →"). A row opens its book; a book's row also has the menu a spine's ⋯ has.
// screen: the Library Screen's answer; books: the books ([{ id, summary… }], read through their summaries only);
// pick: the segment shown (all | published | drafts | reference); pub: the public library's rows ({ rows } or null).
// where: where each kept book lives, as the sync gives it (client.js whereFacts: { [id]: { holder: { you, deviceName } | null, status, parked, backoffMs } }); a book not in it is only on this device.
// -> { groups: [{ key, title, count, more: "Show all 13 →" | null, rows: [{ id, title, project, kind, edited, status, where, extra, open }] }] }
// where: { key: device | library | here | loan | unsaved | public, icon, text, tone: '' | pending | error } (the same states the cloud chip's ring uses)
// open: { model } for a book on this device; { publicId, shareId } for a public book.
// (feature: boring-mode, see README.md)
// ===========================================

import { agoText, projectOf } from '../home/home.rules.js';
import { summaryOf } from '../home/bookSummary.js';
import { saveChip } from '../sync/saveChip.read.js';

const FEW = 5;

const kindOf = b => b.story ? 'Story' : b.kind === 'built' ? 'Build book' : b.kind === 'published' ? 'Edition' : 'Plan';

function statusOf(b, stage, section) {
  if (b.rejected?.status) return 'Rejected';
  if (stage === 'building' || b.loan === 'agent') return 'Typesetting';
  if (stage === 'press') return 'At the press';
  if (b.published) return 'Published';
  if (b.status === 'on-loan') return 'On loan';
  if (section === 'shared') return 'Shared with me';
  if (b.status === 'checked-in') return 'Read only';
  return 'Draft';
}

const PLACES = {
  device: { icon: '▭', text: 'This device' },
  library: { icon: '☁', text: 'Library' },
  here: { icon: '✎', text: 'Checked out' },
  public: { icon: '◌', text: 'Public' }
};
const placed = (key, text, tone = '') => ({ key, icon: PLACES[key]?.icon ?? (key === 'loan' ? '⇄' : '⚠'), text: text || PLACES[key].text, tone });

// Where one book lives: on this device only, in the library (checked in), checked out to this device, on loan to someone else, or kept but not saved
export function whereOf(fact) {
  if (!fact) return placed('device');
  const chip = saveChip({ signedIn: true, kept: true, status: fact.status, unsent: 0, parked: fact.parked, backoffMs: fact.backoffMs });
  if (chip.state === 'error') return placed('unsaved', 'Not saved', 'error');
  if (chip.state === 'saving') return placed('unsaved', 'Not saved', 'pending');
  if (!fact.holder) return placed('library');
  if (fact.holder.you) return placed('here');
  return placed('loan', `On loan to ${fact.holder.deviceName || 'another device'}`);
}

export function quietShelves(screen, books, { pick = 'all', pub = null, where = {}, now = new Date() } = {}) {
  const stageOf = Object.fromEntries(books.map(b => [b.id, summaryOf(b).stage]));
  const shows = key => pick === 'all' || pick === key;
  const shelfOf = s => {
    const rows = [...s.propped, ...s.recent, ...s.standing]
      .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
      .map((b, i) => ({
        id: b.id, title: b.title, project: b.title.includes(' · ') ? projectOf(b.title) : '', kind: kindOf(b),
        edited: b.updatedAt ? agoText(b.updatedAt, now) : '', status: statusOf(b, stageOf[b.id], s.key), where: whereOf(where[b.id]),
        extra: i >= FEW, open: { model: b.id }, details: true
      }));
    return { key: s.key, title: s.title, count: rows.length, more: rows.length > FEW ? `Show all ${rows.length} →` : null, rows };
  };
  const groups = screen.sections.filter(s => shows(s.key === 'drafts' || s.key === 'published' ? s.key : 'all')).map(shelfOf);
  if (pick === 'all' && pub?.rows?.length) {
    const rows = pub.rows.map((b, i) => ({
      id: b.id, title: b.title, project: '', kind: 'Plan', edited: b.published, status: 'Public', where: placed('public'),
      extra: i >= FEW, open: { publicId: b.id, shareId: b.shareId }, details: false
    }));
    groups.push({ key: 'public', title: 'Public library', count: rows.length, more: rows.length > FEW ? `Show all ${rows.length} →` : null, rows });
  }
  return { groups };
}
