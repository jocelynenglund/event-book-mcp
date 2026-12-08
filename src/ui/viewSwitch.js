// The phone's view pill (styles.css shows it only on a phone; a wider screen keeps the row of tabs): draws it from the tabs of the top switch
// and runs its menu: tap opens/closes, arrows move, Escape or a tap outside close, a pick clicks the real tab (so the app switches as ever).
import { viewSwitchOptions } from './viewSwitchOptions.read.js';
import { viewSwitchPill } from './viewSwitch.parts.js';

const slot = () => document.getElementById('viewPill');
const menu = () => document.getElementById('viewPillMenu');
const btn = () => document.getElementById('viewPillBtn');

export function closeViewPill(focusBtn) {
  const m = menu(); if (!m || m.hidden) return;
  m.hidden = true; btn().setAttribute('aria-expanded', 'false');
  if (focusBtn) btn().focus();
}
function openViewPill() {
  const m = menu(); m.hidden = false; btn().setAttribute('aria-expanded', 'true');
  (m.querySelector('[aria-checked=true]') || m.querySelector('.vp-item'))?.focus();
}

// tabs: [{ id, label, icon, on }]; called on every draw of the screen
export function drawViewPill(tabs) {
  const open = menu() && !menu().hidden;
  if (!slot()) return;
  slot().innerHTML = tabs.length ? viewSwitchPill(viewSwitchOptions(tabs)) : '';
  if (open && menu()) { menu().hidden = false; btn().setAttribute('aria-expanded', 'true'); }
}

export function initViewPill() {
  const root = slot();
  root.addEventListener('click', e => {
    const pick = e.target.closest('[data-view-pick]');
    if (pick) { const id = pick.dataset.viewPick; closeViewPill(true); document.querySelector(`[data-view-switch="${id}"]`)?.click(); return; }
    if (e.target.closest('#viewPillBtn')) menu().hidden ? openViewPill() : closeViewPill(true);
  });
  root.addEventListener('keydown', e => {
    if (menu()?.hidden) { if (e.target.closest('#viewPillBtn') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); openViewPill(); } return; }
    const items = [...menu().querySelectorAll('.vp-item')], i = items.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeViewPill(true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
    else if (e.key === 'Tab') closeViewPill(false);
  });
  document.addEventListener('click', e => { if (!e.target.closest('#viewPill')) closeViewPill(false); }, true);
}
