// ===========================================
// VELOCITY - View
// SV: Velocity Line — under the bookshelves' header: "🚀 0.9 slices/day · last 7 days" with a bar per
// day. Tap for the last 30 days and each app's share. Hidden until a build book has a second edition.
// ===========================================

import { listModels, readModelEvents, bookStamps } from '../../core/eventStore.js';
import { buildSummary, summariesFrom } from './rules.js';
import { account, kept } from '../sync/client.js';
import { libraryEntries, onLibraryBuilt } from './libraryBuilt.js';
import { velocityOf } from '../library/screen.js';
import { libraryVelocity } from '../library/rowView.js';

// Which window is showing: 7 days, or 30 after a tap (a per-device convenience, not kept)
let open = false;
export const toggleVelocity = () => { open = !open; };

// A book's summary costs a projection per edition, so it's kept, on this device too, while the
// book's events are the same (its stamp: the library index's updatedAt and the stored size, which change
// with its events, so asking replays nothing). Missing ones are worked out after the
// shelves are shown, a book at a time, then the line fills in: the shelves never wait for it.
const CACHE_KEY = 'eventpad_velocity';
const memo = new Map(Object.entries((() => { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}'); } catch (e) { return {}; } })()));
function cached(id, stamp) {
  const hit = memo.get(id);
  return hit && hit.stamp === stamp ? hit.summary : undefined;   // a book with a write on its way has no stamp (null): worked out for now, not kept
}
function work(id, stamp) {
  const summary = buildSummary(readModelEvents(id));
  memo.set(id, { stamp, summary });
  return summary;
}
function save(ids) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(ids.filter(id => memo.get(id)?.stamp).map(id => [id, memo.get(id)])))); } catch (e) { /* full: worked out again next visit */ }
}
const later = fn => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 200 }) : setTimeout(fn, 0));
let filling = false;

// The build shelves the library says `built` of (signed in): counted by the server, so this device's copies of them aren't worked out
const serverIdOf = id => kept()[id]?.serverId || id;
const fromServer = () => account() ? libraryEntries() : [];
const counted = () => new Set(fromServer().map(e => e.modelId));
function fillIn() {
  if (filling) return;
  filling = true;
  const step = () => {
    const ids = listModels().map(m => m.id), stamps = bookStamps(), told = counted();
    const next = ids.find(id => !told.has(serverIdOf(id)) && cached(id, stamps.get(id)) === undefined);
    if (next) { work(next, stamps.get(next)); return later(step); }
    filling = false;
    save(ids);
    const slot = document.querySelector('[data-velocity]');
    if (slot) slot.outerHTML = velocitySection();
  };
  later(step);
}

// The books' summaries, or undefined while some are still being worked out (they fill in, then the line is drawn again)
export function velocitySummaries() {
  const stamps = bookStamps();
  const told = counted();
  const local = listModels().map(m => ({ serverId: serverIdOf(m.id), summary: told.has(serverIdOf(m.id)) ? null : cached(m.id, stamps.get(m.id)) }));
  if (local.some(l => l.summary === undefined)) { fillIn(); return undefined; }
  return summariesFrom(local, fromServer());
}
export const velocityOpen = () => open;

// The line ('' when hidden): drawn by the Library velocity component from the Library screen's part
export const velocitySection = () => libraryVelocity(velocityOf(velocitySummaries(), { open }));

// A library answer that changed what was built: the line is drawn again where it is
onLibraryBuilt(() => { const slot = document.querySelector('[data-velocity]'); if (slot) slot.outerHTML = velocitySection(); });
