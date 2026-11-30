// ===========================================
// BORING MODE - what this device remembers (feature: boring-mode, see README.md)
// Whether the home page shows its quiet, professional look. Off at first; kept per device in localStorage.
// ===========================================

const KEY = 'eventbook:boring-mode';

export function boringOn() {
  try { return globalThis.localStorage?.getItem(KEY) === '1'; } catch (e) { return false; }
}

export function setBoring(on) {
  try { globalThis.localStorage?.setItem(KEY, on ? '1' : '0'); } catch (e) { /* this visit only */ }
}
