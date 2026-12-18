// GEAR SPANS - the hook the Board's lane view calls for every lane it makes: it marks the lane the gear sits in (it spans the column before),
// the empty top lane of the to-do list under it (not drawn), and the arrow up from the list's own lane into the gear.

export function spanLane(lane, layout, slice) {
  const span = layout?.gearSpans?.[slice.id];
  if (!span) return lane;
  if (span.role === 'gear' && lane.lane === 0 && lane.cards.length) lane.spans = 2;
  if (span.role === 'view' && lane.lane === 0) lane.yields = true;
  if (span.role === 'view' && lane.lane === 1 && lane.cards.length) lane.flow = 'up';
  return lane;
}
