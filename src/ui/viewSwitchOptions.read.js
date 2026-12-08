// ===========================================
// VIEW SWITCH - Options: what the phone's view pill and its menu show, from the tabs of the top switch (the views the open book has, the
// lit one marked): the current view (its icon and name) and every view to pick, the current one marked.
// ===========================================

// tabs: [{ id, label, icon (inline svg or ''), on }], in the switch's order
export function viewSwitchOptions(tabs) {
  const options = tabs.map(t => ({ id: t.id, label: t.label, icon: t.icon || '', current: !!t.on }));
  const now = options.find(o => o.current) || options[0];
  return { current: { id: now.id, label: now.label, icon: now.icon }, options };
}
