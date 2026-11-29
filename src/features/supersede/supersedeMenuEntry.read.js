// ===========================================
// SUPERSEDE - SV: Supersede Menu Entry — whether a book's details offer "Superseded by…": a build book that isn't
// superseded yet. -> null | { bookId }
// ===========================================

import { isBuildBook } from '../buildVersions/rules.js';
import { supersededOf } from './supersede.rules.js';

export const supersedeMenuEntry = (events, id) => isBuildBook(events) && !supersededOf(events) ? { bookId: id } : null;
