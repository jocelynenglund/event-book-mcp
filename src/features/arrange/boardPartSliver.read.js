// ===========================================
// ARRANGE - Board Part Sliver (SV: Board Part Sliver)
// What a folded part's slipcase shows: its name and how many chapters and slices it holds ("3 ch · 27").
// null when the part is gone.
// ===========================================

import { chapterParts } from './chapterParts.read.js';

export function boardPartSliver(state, partId) {
  const group = chapterParts(state).find(g => g.partId === partId);
  if (!group) return null;
  const { chapterIds, slices, part: name } = group;
  return { partId, name, chapters: chapterIds.length, slices, counts: `${chapterIds.length} ch · ${slices}` };
}
