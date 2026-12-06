// ===========================================
// SYNCED IDS - which of a kept book's events the server already has
// A kept book used to carry every synced event id in the localStorage key `eventpad_kept`: with hundreds of
// books that grows toward the ~5 MB cap, and a write that failed was swallowed (positions froze, books were
// pushed again). The ids live in their own IndexedDB database now ("eventpad-sync", one record per book, kept
// in memory too), and `eventpad_kept` holds only the small facts: position, holder, and `syncedN`, the count.
// A kept entry that still has an inline `synced` array (older versions; a device without IndexedDB) keeps working:
// the inline array wins while it is there, and the start-up sweep moves it across (client.js, moveSyncedOut).
// ===========================================

const DB_NAME = 'eventpad-sync', STORE = 'synced';
const sets = new Map();          // book id → Set of event ids the server has
const saved = new Set();         // books whose ids were stored this session: memory is then the truth, whatever an old inline array says
let db = null;
let ready = false;
let loading = null;

const request = r => new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
const completed = tx => new Promise((resolve, reject) => {
  tx.oncomplete = () => resolve();
  tx.onerror = () => reject(tx.error);
  tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
});

function open() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined' || !indexedDB) return reject(new Error('No IndexedDB'));
    const timer = setTimeout(() => reject(new Error('IndexedDB took too long')), 4000);
    let r;
    try { r = indexedDB.open(DB_NAME, 1); } catch (e) { clearTimeout(timer); return reject(e); }
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE); };
    r.onsuccess = () => { clearTimeout(timer); resolve(r.result); };
    r.onerror = () => { clearTimeout(timer); reject(r.error); };
    r.onblocked = () => { clearTimeout(timer); reject(new Error('IndexedDB blocked')); };
  });
}

// Open the database and load every book's ids into memory. Await it before anything reads a synced set.
export function loadSynced() {
  return loading ||= (async () => {
    try {
      const opened = await open();
      const tx = opened.transaction(STORE, 'readonly');
      const store = tx.objectStore(STORE);
      const [keys, values] = await Promise.all([request(store.getAllKeys()), request(store.getAll())]);
      keys.forEach((id, i) => { if (Array.isArray(values[i]) && !sets.has(id)) sets.set(id, new Set(values[i])); });
      db = opened;
    } catch (e) { db = null; /* inline in localStorage, as before */ }
    ready = true;
  })();
}
export const syncedDbUsable = () => !!db;
export const syncedReady = () => ready;

// The ids the server has for a book, or null when they aren't loaded yet (so: don't guess). An inline array on the
// entry (older versions, or no IndexedDB) wins while it is there.
export function syncedSet(id, entry) {
  if (!saved.has(id) && Array.isArray(entry?.synced)) return new Set(entry.synced);
  if (sets.has(id)) return sets.get(id);
  return ready ? new Set() : null;
}
// How many events of the book the server has (cheap: no ids read)
export const syncedCount = (id, entry) => entry?.syncedN ?? entry?.synced?.length ?? sets.get(id)?.size ?? 0;

// Remember the ids now (in memory, at once) and store them. Resolves true once stored in IndexedDB; false when
// there is none or the write failed (the caller then keeps the ids inline, where a full storage is reported).
export async function saveSynced(id, ids) { return saveManySynced([[id, ids]]); }
export async function saveManySynced(pairs) {
  pairs.forEach(([id, ids]) => { sets.set(id, new Set(ids)); saved.add(id); });
  if (!db) return false;
  try {
    const tx = db.transaction(STORE, 'readwrite');
    pairs.forEach(([id, ids]) => tx.objectStore(STORE).put([...new Set(ids)], id));
    await completed(tx);
    return true;
  } catch (e) { console.warn('Event Book: could not store sync bookkeeping', e); return false; }
}
export async function dropSynced(id) {
  sets.delete(id); saved.delete(id);
  if (!db) return;
  try { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).delete(id); await completed(tx); } catch (e) { /* an orphan record: harmless */ }
}
