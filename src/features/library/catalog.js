// ===========================================
// LIBRARY - The card catalog: look a book up by what it's called, what it's about, or a chapter
// Pure. books: [{ id, name, description, tags: [], chapters: [name], shelf, slices, remote?, updatedAt?, worked? }] → the ones
// every word of the query is found in, best first: the name starting with it, then the name
// holding it, then a tag, then a chapter, then the description. Ties go by recency (byRecency): the books on this
// device first, then the latest worked on here (or, for a book never opened here, its last change), then alphabetical.
// An empty query lists the books by recency (recentBooks).
// ===========================================

const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const queryWords = q => fold(q).split(/[^a-z0-9]+/).filter(Boolean);

// When a book was last worked on here (worked: the device's { at }, from workedOn()), else its last change (updatedAt).
// 0 when neither is known.
export const recentAt = b => Date.parse(b.worked?.at || b.updatedAt || '') || 0;
// A library book not on this device (remote) has no worked time: it sorts after the books here.
export const byRecency = (a, b) => (!!a.remote - !!b.remote) || (recentAt(b) - recentAt(a))
  || String(a.name).localeCompare(String(b.name), undefined, { numeric: true, sensitivity: 'base' });

// Every book, most recent first, up to limit (the empty query's list)
export function recentBooks(books, { limit = 30 } = {}) {
  return [...books].sort(byRecency).slice(0, limit);
}

export function searchBooks(books, query, { limit = 30 } = {}) {
  const words = queryWords(query);
  if (!words.length) return [];
  const scored = [];
  for (const b of books) {
    const name = fold(b.name), chapters = (b.chapters || []).map(fold), desc = fold(b.description), tags = (b.tags || []).map(fold);
    let score = 0, ok = true;
    for (const w of words) {
      const s = name.split(/[^a-z0-9]+/).some(t => t.startsWith(w)) ? (name.startsWith(w) ? 4 : 3)
        : name.includes(w) ? 2 : tags.some(t => t.includes(w)) ? 1.5 : chapters.some(c => c.includes(w)) ? 1 : desc.includes(w) ? 0.5 : 0;
      if (!s) { ok = false; break; }
      score += s;
    }
    if (ok) scored.push({ ...b, score, why: chapters.length && !words.every(w => name.includes(w)) ? (b.chapters || []).find(c => words.some(w => fold(c).includes(w))) || null : null });
  }
  return scored.sort((a, b) => b.score - a.score || byRecency(a, b)).slice(0, limit);
}
