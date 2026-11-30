# Update banner

Never run half-updated. Every deploy stamps a build id into `index.html` (`<meta name="eventbook-build">`) and into `version.json` (served no-cache, never precached; the service worker lets it straight through).

- After the app is up (idle callback, off the first-paint path), when a tab hidden for 10+ minutes comes back, and when the service worker finds an update, the page fetches `version.json` (`cache: 'no-store'`). If its id differs from the running one, a bar at the top says "Event Book was updated · Reload".
- Reload: wake a waiting service worker (`SKIP_WAITING`), wait for `controllerchange` (3 s at most), delete the caches of other builds, `location.reload()`.
- It never reloads while you might be typing. If the page goes hidden with the bar showing, no sheet is open and no field has focus, it reloads by itself (writes are immediate, so nothing is lost, and nobody sees it).
- Unbundled (local dev) there is no stamp: the feature is off.

Files: `updateBanner.js`. Hooks, each marked `feature: update-banner`: `src/main.js` (start), `scripts/build.mjs` (stamp, version.json), `sw.js` (version.json passes through, SKIP_WAITING message).

## To remove

1. Delete this folder and `tests/update-banner.test.js`, `tests/dist-update.test.js`, `tests/feature-update-banner-boundary.test.js`.
2. Delete every line marked `feature: update-banner` in `src/main.js`, `scripts/build.mjs` and `sw.js`.
