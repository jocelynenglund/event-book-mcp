// ===========================================
// BACK NAV - Android's Back button (and the browser's) stays inside the app.
//  1. Opened by a link, the history gets the bookshelves underneath, so the first Back lands there, not out of the app.
//  2. A real screen change (shelves -> book -> slice page; ‹ goes back) is a history entry; Back returns to the previous
//     screen. Switching Board / Outline / Pad inside a book replaces the entry (tabs don't stack, as in a native app).
//  3. An open sheet is an entry too: Back closes it, and closing it any other way takes its entry away again.
// Nothing else in the app knows: it watches render() and the sheets' `active` class. See README.md.
// ===========================================

const SHELVES = 'library||';
const viewOf = key => key.split('|')[0];
const modelOf = key => key.split('|')[1];
const level = v => (v === 'library' ? 0 : v === 'slice' || v === 'preface' ? 2 : 1);

let screenNow = () => null;   // { view, model, slice, chapter }
let restore = () => {};
let cur = '';                 // the key of the screen on show
let markers = 0;              // sheet entries on top of the screen's own entry
let seeding = true;           // until the first tap, whatever renders replaces the entry (a link is still opening)
let restoring = false, busy = false, again = false;
let open = [];                // sheets on show, oldest first

const keyOf = s => (s ? [s.view, s.model || '', s.slice || s.chapter || ''].join('|') : '');
const stateOf = (s, from, sh = 0) => ({ bn: 1, key: s ? keyOf(s) : from, s, from, sh });
const here = () => (history.state?.bn ? history.state : null);
const wait = () => { busy = true; setTimeout(() => { if (busy) { busy = false; syncSheets(); } }, 1000); };   // a traversal that never came

// screen(): what is on show; restore(s): show it again; openedByLink: the app was opened by a link
export function initBackNav({ screen, restore: restoreScreen, openedByLink }) {
  screenNow = screen; restore = restoreScreen;
  // Link features tidy the address with replaceState(null, …): that must not wipe this entry's state
  const replace = history.replaceState.bind(history);
  history.replaceState = (st, title, url) => replace(st ?? history.state, title, url);
  if (openedByLink && !here()) {
    // The link's own entry becomes the bookshelves, and the link's screen is pushed on top of it
    const link = location.pathname + location.search + location.hash;
    replace({ bn: 1, key: SHELVES, s: { view: 'library' }, from: null, sh: 0 }, '', location.pathname);
    history.pushState({ bn: 1, key: '', s: null, from: SHELVES, sh: 0 }, '', link);
  }
  history.scrollRestoration = 'manual';   // a sheet's entry going away must not jump the page back to where an older entry was
  markers = here()?.sh || 0;
  document.addEventListener('pointerdown', () => { seeding = false; }, { capture: true, once: true });
  document.addEventListener('keydown', () => { seeding = false; }, { capture: true, once: true });
  window.addEventListener('popstate', onPop);
  new MutationObserver(syncSheets).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
}

// After every render: is this a new screen?
export function screenRendered() {
  const s = screenNow(); if (!s) return;
  const k = keyOf(s), st = here();
  if (restoring || busy) { cur = k; return; }   // busy: an entry of ours is on its way out; onPop writes the new screen in after it
  if (!st || seeding) {   // the entry the app opened on (or a link's, still loading): it names the screen
    history.replaceState(stateOf(s, st?.from ?? null), '', location.href);
    markers = 0; cur = k; return;
  }
  if (k === cur) return;
  const prev = cur; cur = k;
  const climbs = level(s.view) < level(viewOf(prev));
  if (markers === 0 && climbs && st.from === k) { wait(); history.back(); return; }   // ‹ / the shelves link: the entry below
  if (markers > 0) { history.replaceState(stateOf(s, st.from), '', location.href); markers = 0; return; }   // a sheet's entry becomes the screen's
  const tab = level(s.view) === level(viewOf(prev)) && s.model === modelOf(prev) && s.view !== 'compare';
  if (tab) history.replaceState(stateOf(s, st.from), '', location.href);   // Board / Outline / Pad: a tab, not a place
  else history.pushState(stateOf(s, prev), '', location.href);
}

// Sheets: each one that opens adds an entry; one that closes (any way but Back) takes it away
function syncSheets() {
  if (busy) { again = true; return; }
  const now = [...document.querySelectorAll('.sheet-overlay.active')];
  open = [...open.filter(o => now.includes(o)), ...now.filter(o => !open.includes(o))];
  if (!here()) return;
  while (markers < open.length) history.pushState({ ...history.state, sh: ++markers }, '', location.href);
  if (markers > open.length) { const back = markers - open.length; markers = open.length; wait(); history.go(-back); }
}

function onPop(e) {
  const ours = busy;   // a traversal we asked for (a sheet's entry going away, ‹): it never restores a screen
  busy = false;
  const st = e.state;
  if (!st?.bn) return;
  markers = st.sh || 0;
  const now = [...document.querySelectorAll('.sheet-overlay.active')];
  if (now.length > markers) {   // Back closes the sheet on top, as tapping outside it would
    const top = open.filter(o => now.includes(o)).pop() || now[now.length - 1];
    top.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    if (top.classList.contains('active')) history.pushState({ ...st, sh: ++markers }, '', location.href);   // it holds a draft: it stays
    else open = open.filter(o => o !== top);
  } else if (now.length < markers) {   // an entry for a sheet that is gone
    wait(); history.back(); return;
  } else if (ours) {
    const s = screenNow();   // the app moved on while the entry went: the new screen takes the next entry
    if (s && st.key && keyOf(s) !== st.key) history.pushState(stateOf(s, st.key), '', location.href);
    if (s) cur = keyOf(s);
  } else if (st.key && st.s && st.key !== cur) {
    restoring = true;
    try { restore(st.s); } finally { restoring = false; }
    cur = keyOf(screenNow());
  }
  if (again) { again = false; syncSheets(); }
}
