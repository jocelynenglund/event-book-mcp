// ===========================================
// UPDATE BANNER - never run half-updated.
// The deployed build stamps its id into index.html (<meta name="eventbook-build">) and into version.json (served no-cache).
// After boot, when the tab comes back after 10+ minutes, and when the service worker finds an update, the page asks
// version.json for the newest id. If it differs from the one running, a small bar says "Event Book was updated · Reload".
// Unbundled (local dev) there is no stamp: all of this is off. See README.md.
// ===========================================

export const AWAY_MS = 10 * 60 * 1000;   // a tab hidden this long checks again when it comes back
const META = 'meta[name="eventbook-build"]';

// The rule: show the bar only when we know both ids and they differ. No stamp (dev) or no answer: nothing.
export function updateState({ running, latest }) {
  if (!running || !latest) return { show: false };
  return { show: running !== latest };
}

// Busy: an open sheet (may hold a draft) or a field being typed in. An idle, hidden page may reload by itself.
export function isBusy(doc = document) {
  if (doc.querySelector('.sheet-overlay.active')) return true;
  const a = doc.activeElement;
  return !!(a && a.matches?.('input, textarea, select, [contenteditable]'));
}

export const runningBuild = (doc = document) => doc.querySelector(META)?.content || '';

export async function latestBuild(fetchFn = fetch) {
  try {
    const res = await fetchFn('version.json', { cache: 'no-store' });
    return res.ok ? String((await res.json()).build || '') : '';
  } catch (e) { return ''; }
}

// Take over cleanly: wake a waiting worker, wait (briefly) for it to be in charge, drop the caches of other builds, reload
export async function reloadClean(latest, nav = navigator, cacheStore = globalThis.caches, reload = () => location.reload()) {
  try {
    const reg = await nav.serviceWorker?.getRegistration();
    if (reg) {
      const changed = new Promise(r => { nav.serviceWorker.addEventListener('controllerchange', r, { once: true }); setTimeout(r, 3000); });
      await reg.update().catch(() => {});
      reg.waiting?.postMessage('SKIP_WAITING');
      if (reg.waiting || reg.installing) await changed;
    }
    if (cacheStore) for (const k of await cacheStore.keys()) if (k.startsWith('eventpad-') && k !== 'eventpad-' + latest) await cacheStore.delete(k);
  } catch (e) { /* reload anyway */ }
  reload();
}

function bar(onReload) {
  if (!document.getElementById('updateBannerStyle')) {
    const s = document.createElement('style');
    s.id = 'updateBannerStyle';
    s.textContent = '.update-banner{position:fixed;top:0;left:0;right:0;z-index:9999;display:flex;gap:12px;align-items:center;justify-content:center;padding:8px 12px;background:#1f2937;color:#fff;font:600 14px/1.3 system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.25)}.update-banner button{font:inherit;border:0;border-radius:999px;padding:6px 14px;background:#fff;color:#1f2937;cursor:pointer}';
    document.head.appendChild(s);
  }
  const el = document.createElement('div');
  el.className = 'update-banner';
  el.setAttribute('role', 'status');
  el.innerHTML = '<span>Event Book was updated ·</span><button type="button" data-update-reload>Reload</button>';
  el.querySelector('button').onclick = onReload;
  document.body.appendChild(el);
  return el;
}

export function startUpdateBanner() {
  const running = runningBuild();
  if (!running) return;   // dev: unbundled
  let shown = null, latest = '', hiddenAt = 0;
  const reload = () => reloadClean(latest);
  const check = async () => {
    if (shown) return;
    latest = await latestBuild();
    if (updateState({ running, latest }).show) shown = bar(reload);
  };
  // after the app is up, off the first-paint path
  (window.requestIdleCallback || (f => setTimeout(f, 2000)))(() => check(), { timeout: 5000 });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      hiddenAt = Date.now();
      if (shown && !isBusy()) reload();   // nobody is looking and nothing is half-typed: update quietly
    } else if (hiddenAt && Date.now() - hiddenAt >= AWAY_MS) check();
  });
  navigator.serviceWorker?.getRegistration().then(reg => reg?.addEventListener('updatefound', () => check()));
  window.__updateBannerCheck = check;   // for tests
}
