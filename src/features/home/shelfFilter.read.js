// ===========================================
// HOME - Shelf Filter (SV): the quiet segmented filter above the shelves (All / Published / Drafts / Reference), the Filter
// button that opens the tag chips, and the project the shelves are narrowed to (from a print run), if any.
// chips: the Library Screen's chips ({ section, count }); pick: the segment chosen; project: its name or null;
// tags: the tag chips ({ tag, on }); tagsOpen: are the tag chips showing.
// -> { segments: [{ key, label, count, on }], filter: { shown, open, active }, project: { name } | null }
// A segment with nothing behind it is left out (Published appears with its first edition), All and Drafts always stay.
// (feature: home, see README.md)
// ===========================================

export function shelfFilter(chips, { pick = 'all', project = null, tags = [], tagsOpen = false } = {}) {
  const n = key => chips.find(c => c.section === key)?.count || 0;
  const all = n('published') + n('drafts') + n('onloan') + n('shared');
  const segments = [
    { key: 'all', label: 'All', count: all },
    ...(n('published') ? [{ key: 'published', label: 'Published', count: n('published') }] : []),
    { key: 'drafts', label: 'Drafts', count: n('drafts') },
    ...(n('reference') ? [{ key: 'reference', label: 'Reference', count: n('reference') }] : [])
  ];
  const on = segments.some(s => s.key === pick) ? pick : 'all';
  return {
    segments: segments.map(s => ({ ...s, on: s.key === on })),
    filter: { shown: tags.length > 0, open: !!tagsOpen, active: tags.some(t => t.on) },
    project: project ? { name: project } : null
  };
}
