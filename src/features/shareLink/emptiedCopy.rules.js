// A copy of a shared link that holds no book any more (an old Undo took the book's first batch away and saved the empty
// book): opening the link again fetches the shared book instead of reopening the empty copy.
import { EventTypes } from '../../core/constants.js';
import { projectState } from '../../core/projections.js';

export function copyIsEmptied(events) {
  if (!events.length) return true;
  if (events.some(e => e.type === EventTypes.ModelSnapshot)) return false;
  const s = projectState(events);
  return !Object.keys(s.chapters || {}).length && !Object.keys(s.slices || {}).length && !Object.keys(s.elements || {}).length;
}
