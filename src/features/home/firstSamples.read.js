// ===========================================
// HOME - First Samples (SV): the two samples the public library offers a new person, by their own titles and blurbs,
// under the Public library bookcase of an empty library. Nothing when the public library has none.
// samples: the public library's books ({ id, shareId, title, blurb, size }) -> { shown, rows: [{ id, shareId, title, blurb }] }
// The line under a title is the blurb the librarian wrote, else the book's size.
// (feature: home, see README.md)
// ===========================================

export function firstSamples(samples = [], { limit = 2 } = {}) {
  const rows = samples.slice(0, limit).map(s => ({ id: s.id, shareId: s.shareId, title: s.title, blurb: s.blurb || s.size || '' }));
  return { shown: rows.length > 0, rows };
}
