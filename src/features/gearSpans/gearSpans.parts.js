// GEAR SPANS - what the Board's lane component draws for a spanning lane: where the cell sits in the grid (the column before it too)
// and a mark the browser test finds it by. A lane with no span draws as ever (the part returns '').

export const gearSpanGrid = (lane, ui = {}) => lane.spans && ui.col
  ? `style="grid-column: ${ui.col - lane.spans + 1} / span ${lane.spans}; grid-row: ${lane.lane + 3}" data-gear-span="${lane.spans}"`
  : '';
