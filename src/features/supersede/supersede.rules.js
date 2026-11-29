// ===========================================
// SUPERSEDE - Rules (pure: the build book's history in, the refusal or the event out)
// SC: Mark Superseded — a build book replaced by newer ones (an app split in two, say) is marked: BuildBookSuperseded
//     { bookId, successors: [build book names], reason, by }. It is the one write a build book takes besides its
//     builds (see the store's ON_PUBLISHED). Refused when a successor isn't a build book ("‹x› isn't a build book")
//     or when it is superseded already.
// SC: The nightly round supersedes a retired app folder — a folder with no latest build, only a retired one, and a
//     superseded.json saying which apps replaced it, marks that app's book (supersedeFromFolder).
// ===========================================

import { buildBookApp, buildBookName } from '../buildVersions/rules.js';

const SUPERSEDED = 'BuildBookSuperseded', PUBLISHED = 'EditionPublished';

// { bookId, successors: [names], reason, by, at } while the build book is superseded, else null.
// A newer edition after the mark means the app is building again: then it is no longer superseded.
export function supersededOf(events) {
  for (let i = events.length - 1; i >= 0; i--) {
    const ev = events[i];
    if (ev.type === PUBLISHED) return null;
    if (ev.type === SUPERSEDED) {
      const d = ev.data || {};
      return { bookId: d.bookId ?? null, successors: (d.successors || []).map(String), reason: d.reason || '', by: d.by || null, at: ev.timestamp || null };
    }
  }
  return null;
}

export function markSuperseded(history, { bookId = null, successors = [], reason = '', by = null } = {}) {
  const names = [...new Set((successors || []).map(s => String(s).trim()).filter(Boolean))];
  if (!names.length) return { refused: 'Say which build books replaced it' };
  const bad = names.find(n => !buildBookApp(n));
  if (bad) return { refused: `${bad} isn't a build book` };
  if (supersededOf(history)) return { refused: 'Already superseded' };
  return { event: { type: SUPERSEDED, data: { bookId, successors: names, reason: String(reason || '').trim(), by } } };
}

// The nightly round: folder = { app, hasBuild (a latest-built.json is there), supersededBy: [apps] | null }
export function supersedeFromFolder(history, folder = {}, { bookId = null } = {}) {
  if (folder.hasBuild) return { refused: 'The app folder still has a latest build' };
  const by = (folder.supersededBy || []).filter(Boolean);
  if (!by.length) return { refused: 'No superseded.json says what replaced it' };
  return markSuperseded(history, { bookId: bookId ?? buildBookName(folder.app), successors: by.map(buildBookName), reason: 'The app folder was retired', by: 'nightly round' });
}
