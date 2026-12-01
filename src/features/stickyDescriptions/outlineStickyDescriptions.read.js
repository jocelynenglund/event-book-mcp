// STICKY DESCRIPTIONS - Outline Sticky Descriptions (SV): the descriptions of the stickies a slice shows, on its Outline row, in the
// order of its chain (the command, the events, the view…).
// -> { kind: 'stickyDescriptions', view: { key: the slice, items: [{ elementId, type, name, text }] } } as the row's extra
// (outline/outlineSliceRow.read.js), or null when none of its stickies has one.
import { shownStickies } from '../board/processorReads.js';

const laneFlow = { SC: [0, 1, 2], SV: [2, 1, 0], AU: [2, 0, 1] };
const laneOf = { screen: 0, processor: 0, command: 1, readModel: 1, event: 2 };

export function outlineStickyDescriptions(state, slice) {
  const els = shownStickies(state, slice).filter(e => e.description);
  const items = (laneFlow[slice.type] || [0, 1, 2]).flatMap(l => els.filter(e => laneOf[e.type] === l))
    .map(e => ({ elementId: e.id, type: e.type, name: e.name, text: e.description }));
  return items.length ? { kind: 'stickyDescriptions', view: { key: slice.id, items } } : null;
}
