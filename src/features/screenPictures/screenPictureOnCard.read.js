// ===========================================
// SCREEN PICTURES - Screen Picture On Card (SV): the small picture on a screen sticky of the Board.
// -> { kind: 'screenPicture', view: { key, name, src, width, height } } as the card's extra (board/boardLaneStickies.read.js), or null for a
// sticky that is not a screen or has no picture. Nothing else of the book (the Board card draws the rest).
// ===========================================

export function screenPictureOnCard(state, el) {
  const p = el.type === 'screen' && state.screenshots?.[el.id];
  return p ? { kind: 'screenPicture', view: { key: el.id, name: el.name, src: p.dataUrl, width: p.width, height: p.height } } : null;
}
