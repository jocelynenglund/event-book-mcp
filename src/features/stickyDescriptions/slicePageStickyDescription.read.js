// STICKY DESCRIPTIONS - Slice Page Sticky Description (SV): a sticky's description on the Slice page, under its name.
// -> { key, text } or null (none). The page's sticky carries it as `description`.
export function slicePageStickyDescription(state, el) {
  return el.description ? { key: el.id, text: el.description } : null;
}
