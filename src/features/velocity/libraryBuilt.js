// ===========================================
// VELOCITY - What the library says was built (kept on this device)
// GET /library lists, for each build shelf, `built`: the editions that added slices, counted by the server over every build
// book in the library (the same on every device, books not downloaded here included). The sync client hands each answer to
// rememberLibrary; the velocity line reads libraryEntries. Kept in localStorage so a reload (or offline) still has it.
// Only the build shelves that said `built` are kept: a server from before it says nothing, and the line then counts the
// books on this device as it always did.
// ===========================================

const KEY = 'eventpad_library_built';
let entries = (() => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } })();
const listeners = new Set();

export const libraryEntries = () => entries;
export const onLibraryBuilt = fn => { listeners.add(fn); return () => listeners.delete(fn); };

export function rememberLibrary(rows) {
  if (!Array.isArray(rows)) return;
  const next = rows.filter(r => r && r.modelId && Array.isArray(r.built)).map(r => ({ modelId: r.modelId, app: r.app || null, built: r.built }));
  if (JSON.stringify(next) === JSON.stringify(entries)) return;
  entries = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) { /* full: asked again next sync */ }
  listeners.forEach(fn => fn());
}
