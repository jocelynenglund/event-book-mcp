// SCENARIO SCRUBBER - Flow Scrub Offer (SV): whether a read model's sticky on the Board offers ⏱, to scrub it along a flow: a read model
// (not a to-do list) in a view slice. -> { elementId, sliceId, name } as the card's extra (board/boardLaneStickies.read.js), or null.
export function flowScrubOffer(book, el, slice) {
  return el?.type === 'readModel' && !el.todo && slice?.type === 'SV' ? { elementId: el.id, sliceId: slice.id, name: el.name } : null;
}

export const flowScrubOfferExtra = (book, el, slice) => {
  const view = flowScrubOffer(book, el, slice);
  return view ? { kind: 'flowScrub', view } : null;
};
