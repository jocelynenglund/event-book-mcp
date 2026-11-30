// ===========================================
// SCREEN PICTURES - Slice Page Screen Picture (SV): the picture of a screen sticky on the Slice page.
// -> { key, name, src, width, height } or null (not a screen, or no picture). The page's sticky carries it as `picture`.
// ===========================================

export function slicePageScreenPicture(state, el) {
  const p = el.type === 'screen' && state.screenshots?.[el.id];
  return p ? { key: el.id, name: el.name, src: p.dataUrl, width: p.width, height: p.height } : null;
}
