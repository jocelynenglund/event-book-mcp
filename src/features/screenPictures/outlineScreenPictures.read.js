// ===========================================
// SCREEN PICTURES - Outline Screen Pictures (SV): the small pictures of the screens a slice shows, on its Outline row.
// -> { kind: 'screenPictures', view: { key: the slice, pictures: [{ elementId, name, src, width, height }] } } as the row's extra
// (outline/outlineSliceRow.read.js), or null when none of its screens has one.
// ===========================================

import { shownStickies } from '../board/processorReads.js';

export function outlineScreenPictures(state, slice) {
  const pictures = shownStickies(state, slice)
    .filter(el => el.type === 'screen' && state.screenshots?.[el.id])
    .map(el => ({ elementId: el.id, name: el.name, src: state.screenshots[el.id].dataUrl, width: state.screenshots[el.id].width, height: state.screenshots[el.id].height }));
  return pictures.length ? { kind: 'screenPictures', view: { key: slice.id, pictures } } : null;
}
