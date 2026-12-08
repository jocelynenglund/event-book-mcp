// ===========================================
// VIEW SWITCH - Parts: the phone's view pill, drawn from View Switch Options alone. A root carries data-component and data-key.
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// One pill (the current view's icon and name, ▾) that opens a menu of every view; the current one is checked.
// The menu starts closed: ui/viewSwitch.js opens it (aria-expanded) and picks.
export function viewSwitchPill(v) {
  const icon = v.current.icon ? `<span class="vp-icon" aria-hidden="true">${v.current.icon}</span>` : '';
  const items = v.options.map(o => `<button class="vp-item" role="menuitemradio" aria-checked="${o.current}" tabindex="-1" data-view-pick="${escapeHtml(o.id)}">${o.icon ? `<span class="vp-icon" aria-hidden="true">${o.icon}</span>` : ''}<span class="vp-label">${escapeHtml(o.label)}</span><span class="vp-check" aria-hidden="true">${o.current ? '✓' : ''}</span></button>`).join('');
  return `<div class="vp" data-component="View switch pill" data-key="${escapeHtml(v.current.id)}"><button class="vp-btn" id="viewPillBtn" aria-haspopup="menu" aria-expanded="false" aria-controls="viewPillMenu" title="Switch view">${icon}<span class="vp-label">${escapeHtml(v.current.label)}</span><span class="vp-caret" aria-hidden="true">▾</span></button><div class="vp-menu" id="viewPillMenu" role="menu" aria-label="View" hidden>${items}</div></div>`;
}
