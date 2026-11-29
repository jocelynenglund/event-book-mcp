// ===========================================
// HOME - Start First Book (SV): what a library with no book of its own says in place of "On your desk": start one,
// or open a sample from the public library (left out while the public library has none, or could not be reached).
// samples: the public library's books ({ id, shareId, title }) -> { title, blurb, sample: { id, shareId, label } | null }
// (feature: home, see README.md)
// ===========================================

export function startFirstBook(samples = []) {
  const first = samples[0];
  return {
    title: 'Start your first book',
    blurb: 'Sketch what your app does as events, one slice at a time.',
    sample: first ? { id: first.id, shareId: first.shareId, label: 'Open a sample from the public library' } : null
  };
}
