// ===========================================
// APPEARANCE - the ☰ menu's Appearance control: it only composes (feature: appearance, see README.md)
// renderAppearance(): the view, drawn into #appearanceSlot. mountAppearance(): put the saved look on the page, draw, take the taps,
// follow the device's own setting while "System".
// ===========================================

import { getTheme, getAccent, getNotes, setTheme, setAccent, setNotes, isDark, applyAppearance } from './appearance.state.js';
import { appearanceChoices } from './appearanceChoices.read.js';
import { appearanceControlPart } from './appearance.parts.js';
import { ensureAppearanceStyles } from './appearance.styles.js';

export function renderAppearance() {
  const slot = document.getElementById('appearanceSlot');
  if (!slot) return;
  ensureAppearanceStyles();
  slot.innerHTML = appearanceControlPart(appearanceChoices({ theme: getTheme(), accent: getAccent(), dark: isDark(), notes: getNotes() }));
}

export function mountAppearance() {
  applyAppearance();
  renderAppearance();
  document.getElementById('appearanceSlot')?.addEventListener('click', e => {
    const t = e.target.closest('[data-appearance-theme]'), a = e.target.closest('[data-appearance-accent]'), n = e.target.closest('[data-appearance-notes]');
    if (!t && !a && !n) return;
    e.stopPropagation();   // the menu stays open: you see the page change
    if (t) setTheme(t.dataset.appearanceTheme); else if (a) setAccent(a.dataset.appearanceAccent); else setNotes(n.dataset.appearanceNotes);
    applyAppearance();
    renderAppearance();
  });
  try {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyAppearance(); renderAppearance(); });
  } catch (e) { /* no media query support: the saved look stays */ }
}
