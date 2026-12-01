// STICKY DESCRIPTIONS - Sticky Description Field (SV): the description box on a sticky's ⋮ menu: what it says now and how much room is left.
// null for a sticky that is gone or of a kind that takes none.
import { DESCRIBABLE, MAX_LENGTH } from './stickyDescriptions.rules.js';

export function stickyDescriptionField(book, elementId) {
  const el = book.elements[elementId];
  if (!el || !DESCRIBABLE.includes(el.type)) return null;
  const text = el.description || '';
  return { elementId, text, max: MAX_LENGTH, count: `${text.length} of ${MAX_LENGTH}` };
}
