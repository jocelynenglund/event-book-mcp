// ===========================================
// SYNC - Missing Books Row (SV): the one dashed row on the home page for the books in the library that aren't on this
// device: "Library · 50 more books not on this device →". Nothing when there are none. Its list opens on its own sheet.
// rows: what GET /library answered, minus the books here -> { shown, count, title, hint }
// ===========================================

export function missingBooksRow(rows = []) {
  const n = rows.length;
  return {
    shown: n > 0, count: n,
    title: `Library · ${n} more ${n === 1 ? 'book' : 'books'} not on this device`,
    hint: 'Download them here, or search'
  };
}
