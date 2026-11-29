// ===========================================
// COMPONENT SNAPSHOTS - What the book's events say about how components look (called by core/projections.js once per event)
// state.componentSnapshots: { "<screen>::<component>": { app, component, view, screen, html, edition, commit } }, the newest edition of each.
// A build's model snapshot starts the edition over (what it draws is that edition's own). A build without this feature ignores the events.
// ===========================================

import { RECORDED } from './componentSnapshots.rules.js';

export const snapshotKey = (screen, component) => `${screen}::${component}`;

export function projectComponentSnapshots(state, event) {
  switch (event.type) {
    case 'ModelSnapshot':
      if (state.componentSnapshots) delete state.componentSnapshots;
      break;
    case RECORDED: {
      const d = event.data || {};
      if (!d.component || !d.screen) break;
      const all = state.componentSnapshots || (state.componentSnapshots = {});
      const key = snapshotKey(d.screen, d.component), had = all[key];
      if (!had || Number(d.edition ?? 0) >= Number(had.edition ?? 0)) all[key] = { app: d.app || null, component: d.component, view: d.view || null, screen: d.screen, html: d.html || '', edition: d.edition ?? null, commit: d.commit || null };
      break;
    }
    default:
  }
}
