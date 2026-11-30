// ===========================================
// HOME - what this device remembers of the home page (feature: home, see README.md)
// The segment of shelves shown, the project they are narrowed to and whether the tag chips are open last for this visit;
// whether "This week" is open on a phone is kept on the device (collapsed at first).
// ===========================================

const WEEK_KEY = 'eventbook:home-week-open';

const now = { pick: 'all', project: null, projectName: null, tagsOpen: false, deskAll: false };

export const homeFilter = () => ({ ...now });
export const setHomeFilter = patch => { Object.assign(now, patch); };

export function weekOpen() {
  try { return globalThis.localStorage?.getItem(WEEK_KEY) === '1'; } catch (e) { return false; }
}
export function setWeekOpen(open) {
  try { globalThis.localStorage?.setItem(WEEK_KEY, open ? '1' : '0'); } catch (e) { /* this time only */ }
}
