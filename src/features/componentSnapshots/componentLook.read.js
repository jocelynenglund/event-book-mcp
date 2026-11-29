// ===========================================
// COMPONENT SNAPSHOTS - Component Look (SV)
// One recorded component, to see large: its name, the view that feeds it, the screen it is on and the edition.
// -> { key, component, view, screen, edition, app, html } or null when it isn't recorded.
// ===========================================

export function componentLook(state, key) {
  const s = state.componentSnapshots?.[key];
  return s ? { key, component: s.component, view: s.view, screen: s.screen, edition: s.edition, app: s.app, html: s.html } : null;
}
