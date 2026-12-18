// FOLDED SCREENS - Folded Screen Bar (SV): the bar over a screen that is open as a floating card: its title, Open (the sticky's read sheet) and
// the way to fold it again. -> { key, sliceId, name }, from the sticky the card is drawn on (its ids and its title).

export function foldedScreenBar({ elementId, sliceId, name }) {
  return { key: elementId, sliceId, name: String(name ?? '').trim() || 'Screen' };
}
