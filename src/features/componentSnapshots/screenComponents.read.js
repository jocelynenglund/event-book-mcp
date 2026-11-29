// ===========================================
// COMPONENT SNAPSHOTS - Screen Components (SV)
// What is drawn on a screen, as the newest edition of the build book recorded it: one row per component.
// screenComponents(state, name): the rows of the snapshots whose screen or component is `name` (a screen sticky is named
// for its component, a chapter for its screen); onScreen: all the components on the screens that sticky's component is on.
// -> { key, rows: [{ key, screen, component, view, html, edition, app }] }, rows by screen then component; none for a plan.
// ===========================================

import { projectState } from '../../core/projections.js';

export function screenComponents(state, name, { onScreen = false } = {}) {
  const all = Object.entries(state.componentSnapshots || {}).map(([key, s]) => ({ key, ...s }));
  const screens = new Set(all.filter(s => s.component === name).map(s => s.screen));
  const mine = onScreen
    ? all.filter(s => s.screen === name || screens.has(s.screen))
    : all.filter(s => s.screen === name || s.component === name);
  const rows = mine.sort((a, b) => a.screen.localeCompare(b.screen) || a.component.localeCompare(b.component))
    .map(({ key, screen, component, view, html, edition, app }) => ({ key, screen, component, view, html, edition, app }));
  return { key: String(name), rows };
}

// The same for a sticky of the open book (its sheet): all the components on its screens
export function stickyLooks(elementId) {
  const state = projectState();
  const el = state.elements[elementId];
  return screenComponents(state, el?.name ?? '', { onScreen: true });
}

// As a board sticky's extra (board/boardLaneStickies.read.js): only a sticky some snapshot is of
export function screenComponentsExtra(state, el) {
  if (el.type !== 'screen' || !state.componentSnapshots) return null;
  const view = screenComponents(state, el.name);
  return view.rows.length ? { kind: 'screenComponents', view } : null;
}
