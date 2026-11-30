// ===========================================
// BORING MODE - Quiet Shelves (SV): the shelves as plain tables, one group each (Published, Drafts, On loan, Shared with me, the
// Public library): title, project, kind, when edited and a status, newest edit first. A group shows its first few rows and says
// how many there are in all ("Show all 13 →"). A row opens its book; a book's row also has the menu a spine's ⋯ has.
// screen: the Library Screen's answer; books: the books ([{ id, summary… }], read through their summaries only);
// pick: the segment shown (all | published | drafts | reference); pub: the public library's rows ({ rows } or null).
// -> { groups: [{ key, title, count, more: "Show all 13 →" | null, rows: [{ id, title, project, kind, edited, status, extra, open }] }] }
// open: { model } for a book on this device; { publicId, shareId } for a public book.
// (feature: boring-mode, see README.md)
// ===========================================

import { agoText, projectOf } from '../home/home.rules.js';
import { summaryOf } from '../home/bookSummary.js';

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

export function quietShelves(screen, books, { pick = 'all', pub = null, now = new Date() } = {}) {
  const stageOf = Object.fromEntries(books.map(b => [b.id, summaryOf(b).stage]));
  const shows = key => pick === 'all' || pick === key;
  const shelfOf = s => {
    const rows = [...s.propped, ...s.recent, ...s.standing]
      .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
      .map((b, i) => ({
        id: b.id, title: b.title, project: b.title.includes(' · ') ? projectOf(b.title) : '', kind: kindOf(b),
        edited: b.updatedAt ? agoText(b.updatedAt, now) : '', status: statusOf(b, stageOf[b.id], s.key),
        extra: i >= FEW, open: { model: b.id }, details: true
      }));
    return { key: s.key, title: s.title, count: rows.length, more: rows.length > FEW ? `Show all ${rows.length} →` : null, rows };
  };
  const groups = screen.sections.filter(s => shows(s.key === 'drafts' || s.key === 'published' ? s.key : 'all')).map(shelfOf);
  if (pick === 'all' && pub?.rows?.length) {
    const rows = pub.rows.map((b, i) => ({
      id: b.id, title: b.title, project: '', kind: 'Plan', edited: b.published, status: 'Public',
      extra: i >= FEW, open: { publicId: b.id, shareId: b.shareId }, details: false
    }));
    groups.push({ key: 'public', title: 'Public library', count: rows.length, more: rows.length > FEW ? `Show all ${rows.length} →` : null, rows });
  }
  return { groups };
}
