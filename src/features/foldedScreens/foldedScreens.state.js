// FOLDED SCREENS - the one device preference: show every screen in full ("Unfold all screens"). Kept on the device
// (localStorage, like the other view preferences), never in a book. Off by default: a screen sticky is folded.

const KEY = 'eventpad_screens_unfolded';
const read = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
let unfolded = read();

export const screensUnfolded = () => unfolded;

export function setScreensUnfolded(on) {
  unfolded = !!on;
  try { localStorage.setItem(KEY, unfolded ? '1' : '0'); } catch (e) { /* storage blocked: just this time */ }
}
