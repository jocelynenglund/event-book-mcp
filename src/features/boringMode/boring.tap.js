// ===========================================
// BORING MODE - the switch in ☰ and the pieces of the page that draw again by themselves (feature: boring-mode, see README.md)
// boringTap(t, a, { render }) -> true when the tap was the switch. syncBoringItem() puts the switch's words and the page's look class right.
// redrawQuietTodo(tray): the To do list again, once a plan's check against its app's newer build has finished.
// ===========================================

import { boringOn, setBoring } from './boring.state.js';
import { quietTodo } from './quietTodo.read.js';
import { quietTodoPart } from './quiet.parts.js';

export function syncBoringItem() {
  const on = boringOn();
  document.body.classList.toggle('boring-mode', on);
  const item = document.getElementById('boringItem');
  if (!item) return;
  item.setAttribute('aria-pressed', String(on));
  item.textContent = `◐ Boring mode: ${on ? 'on' : 'off'}`;
}

export function boringTap(t, a, { render }) {
  if (a !== 'boring-toggle') return false;
  setBoring(!boringOn());
  syncBoringItem();
  render();
  return true;
}

export function redrawQuietTodo(tray) {
  const slot = document.getElementById('quietTodoSlot');
  if (slot) slot.innerHTML = quietTodoPart(quietTodo(tray));
}
