// ===========================================
// EVENTBOOK FILE - the file that moves or backs up a book: "‹Book name›.eventbook" (JSON inside, mime application/json)
// The whole book, Pad and all metadata: with its history by default; "without history" is the snapshot (one ModelSnapshot event that keeps
// everything the model means: field sources, set-by-system notes, flows, tags, screen field marks, where events are kept, the Pad, goals…
// and drops only the past changes). Pure. Old .json exports (full or snapshot) read the same: a book is found by its content, not its name.
// ===========================================

import { projectState } from '../../core/projections.js';
import { snapshotEvents } from '../snapshot/command.js';

export const EVENTBOOK_EXTENSION = '.eventbook';
export const EVENTBOOK_MIME = 'application/json';

const UNSAFE = /[\\/:*?"<>|\u0000-\u001f]+/g;

// "‹Book name›.eventbook" (the name as the person gave it, less the characters a file name can't hold)
export function eventbookFileName(events) {
  const name = String(projectState(events).modelName || '').replace(UNSAFE, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+/, '');
  return `${name || 'Untitled model'}${EVENTBOOK_EXTENSION}`;
}

// The text of the file: the book's events, or (history: false) its snapshot
export function eventbookText(events, { history = true } = {}) {
  return JSON.stringify(history ? events : snapshotEvents(events), null, history ? 2 : 0);
}

// Is this file name a book to move? (An import also reads a .json by its content.)
export const isEventbookName = name => /\.eventbook$/i.test(String(name || ''));
