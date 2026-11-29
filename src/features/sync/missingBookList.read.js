// ===========================================
// SYNC - Missing Book List: the books in the library that aren't on this device, as the list shows them under the
// filter: grouped by what each book is (plans, build books, writing) when the server says, with how many are shown
// and what "Download" would bring. Pure: the rows come from GET /library, the filter from the bar above the list.
// ===========================================

import { byName } from '../../ui/byName.js';

// How the groups read, in this order. A book the server doesn't say a kind of (an older server) is Other.
const GROUPS = [['fact', 'Plans'], ['build', 'Build books'], ['literature', 'Writing'], ['other', 'Other']];
const groupOf = row => (GROUPS.some(([k]) => k === row.kind) ? row.kind : 'other');

// A book is shown when its name has the words typed (any case) and it wears every tag picked
export function missingBookShown(row, filter = {}) {
  const words = String(filter.q || '').toLowerCase().split(/\s+/).filter(Boolean);
  const name = String(row.name || 'Untitled model').toLowerCase();
  const tags = (row.tags || []).map(t => t.toLowerCase());
  return words.every(w => name.includes(w)) && (filter.tags || []).every(t => tags.includes(String(t).toLowerCase()));
}

// "today", "yesterday", "3d ago", "2w ago", "5mo ago", "2y ago"; nothing without a date
export function changedAgo(iso, now = Date.now()) {
  const at = Date.parse(iso || '');
  if (Number.isNaN(at)) return '';
  const days = Math.max(0, Math.floor((now - at) / 86400000));
  if (days < 1) return 'today';
  if (days < 2) return 'yesterday';
  if (days < 14) return `${days}d ago`;
  if (days < 60) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

// rows: [{ modelId, name, count, updatedAt, app, used, tags, kind }]; filter: { q, tags: [] }
// -> { total, shown, filtered, grouped, groups: [{ kind, label, count, books: [{ modelId, title, tags, changed, detail, build, used }] }],
//      downloadAll: { count, label } | null, downloadBuilds: { count, label } | null, empty: string | null }
export function missingBookList(rows = [], filter = {}, now = Date.now()) {
  const filtered = !!(String(filter.q || '').trim() || (filter.tags || []).length);
  const shown = rows.filter(r => missingBookShown(r, filter)).sort(byName);
  const book = m => {
    const title = m.name || 'Untitled model';
    const changed = changedAgo(m.updatedAt, now);
    return {
      modelId: m.modelId, title, tags: [...(m.tags || [])], changed: changed ? `changed ${changed}` : '',
      detail: `${title} · ${m.count} events${m.updatedAt ? ` · changed ${new Date(m.updatedAt).toLocaleString()}` : ''}`,
      build: m.app || null, used: !!m.used,
    };
  };
  const groups = GROUPS.map(([kind, label]) => {
    const books = shown.filter(r => groupOf(r) === kind).map(book);
    return { kind, label, count: books.length, books };
  }).filter(g => g.count);
  const builds = shown.filter(r => r.app).length;
  return {
    total: rows.length,
    shown: shown.length,
    filtered,
    // Heads only when there is more than one kind of book to tell apart
    grouped: groups.length > 1,
    groups,
    downloadAll: shown.length > 1 ? { count: shown.length, label: `⬇ ${filtered ? 'Download these' : 'Download all'} ${shown.length}` } : null,
    downloadBuilds: builds && builds < shown.length ? { count: builds, label: `⬇ Download build books ${builds}` } : null,
    empty: shown.length ? null : rows.length ? 'No book matches: clear the filter to see them all' : null,
  };
}
