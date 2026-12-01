// STICKY DESCRIPTIONS - Sticky Description On Card (SV): the ¶ on a Board sticky that has a description, and its words as the tooltip.
// -> { kind: 'stickyDescription', view: { key, text } } as the card's extra (board/boardLaneStickies.read.js), or null for a sticky without one.
export function stickyDescriptionOnCard(state, el) {
  return el.description ? { kind: 'stickyDescription', view: { key: el.id, text: el.description } } : null;
}
