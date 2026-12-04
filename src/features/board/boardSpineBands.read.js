// ===========================================
// BOARD - Spine (SV: Board Spine Bands)
// A folded chapter as a book spine: its name, a band per slice (by kind), how many slices, and its meter.
// ===========================================

import { sliceActor } from './command.js';
import { chapterMeter } from '../usage/view.js';

// From this many slices a spine draws its slices as small squares instead of bars: a long chapter's bars would run off the spine
export const SPINE_SQUARES_FROM = 25;

export function boardSpineBands(state, ch) {
  const chapter = state.chapters[ch.id];
  return { id: ch.id, name: chapter?.name || '', slices: ch.slices.length,
    layout: ch.slices.length >= SPINE_SQUARES_FROM ? 'squares' : 'bars',
    bands: ch.slices.map(s => sliceActor(s, state) === 'processor' ? 'AU' : s.type), meter: chapterMeter(chapter, state) };
}
