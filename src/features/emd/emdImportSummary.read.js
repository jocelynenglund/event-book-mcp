// ===========================================
// EMD - EMD Import Summary (SV): what the import brought in, shown right after it (and the agent's reply)
//   emdImportSummary(result) → { name, chapters: '1 chapter', slices: '2 slices', skipped: '1 line not read: SLC1.2 \'XYZ Something\'' | 'none',
//                                lines: [{ where, line, why }], chapterNames: [], sliceNames: ['Place Order (change)'] }
//   result: what Import EMD File gave back ({ name, counts, skippedLines, chapters, slices })
// ===========================================

const n = (count, one, many) => `${count} ${count === 1 ? one : many}`;
const KIND = { change: 'change', view: 'view', automation: 'automation', time: 'time' };
const where = k => (k.slice && k.line && k.slice !== k.line ? `${k.slice} '${k.line}'` : k.slice || k.chapter || k.line || '');

export function emdImportSummary(result) {
  const lines = (result.skippedLines || []).map(k => ({ where: where(k), why: String(k.kept ?? '') }));
  return {
    name: result.name || 'EMD model',
    chapters: n(result.counts?.chapters ?? 0, 'chapter', 'chapters'),
    slices: n(result.counts?.slices ?? 0, 'slice', 'slices'),
    skipped: lines.length ? `${n(lines.length, 'line', 'lines')} not read: ${lines.map(l => l.where).join('; ')}` : 'none',
    lines,
    chapterNames: result.chapters || [],
    sliceNames: (result.slices || []).map(s => `${s.name} (${KIND[s.kind] || s.kind})`)
  };
}
