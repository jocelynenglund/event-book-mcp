// FOLDED SCREENS - the rule: which Board stickies are folded. A screen is, unless this device unfolds them all.
// -> the attributes a folded card wears (the CSS and the hover / tap code look for them), or '' when it stays in full.

export const foldedAttrs = (type, { unfolded = false } = {}) =>
  type === 'screen' && !unfolded ? ' data-screen-folded="true" aria-expanded="false"' : '';
