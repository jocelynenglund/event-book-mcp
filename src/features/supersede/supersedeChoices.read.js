// ===========================================
// SUPERSEDE - SV: Supersede Choices — the build books that can replace this one: every other build book that is not
// superseded itself, A–Z. { bookId, choices: [name] }. books: [{ id, events, state? }].
// ===========================================

import { projectState } from '../../core/projections.js';
import { isBuildBook } from '../buildVersions/rules.js';
import { supersededOf } from './supersede.rules.js';

export function supersedeChoices(books, id) {
  const choices = books.filter(b => b.id !== id && isBuildBook(b.events) && !supersededOf(b.events))
    .map(b => (b.state || projectState(b.events)).modelName || '').filter(Boolean)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
  return { bookId: id, choices };
}
