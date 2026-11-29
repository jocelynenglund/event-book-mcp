// ===========================================
// SYNC - Missing Book Filter: the bar above the books not on this device: a name search and a chip for each tag the
// library's books wear (with how many), the ones picked marked on. Pure: the rows come from GET /library.
// ===========================================

// rows: [{ tags }]; filter: { q, tags: [] }
// -> { available, query, tags: [{ tag, count, on }], picked, clear }
// available: the server sends tags at all (an older one doesn't: the bar is left out)
export function missingBookFilter(rows = [], filter = {}) {
  const available = rows.some(r => Array.isArray(r.tags));
  const n = new Map();
  rows.forEach(r => (r.tags || []).forEach(t => n.set(t, (n.get(t) || 0) + 1)));
  const picked = (filter.tags || []).filter(t => n.has(t));
  const tags = [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag, count]) => ({ tag, count, on: picked.includes(tag) }));
  const query = String(filter.q || '');
  return { available, query, tags, picked, clear: !!(query.trim() || picked.length) };
}
