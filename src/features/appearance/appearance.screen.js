// ===========================================
// APPEARANCE - ☰ → Settings… → Appearance: it only composes (feature: appearance, see README.md)
// appearanceSettingsHtml(): the view drawn for the Settings sheet. mountAppearance(): put the saved look on the page and follow the
// device's own setting while "System". initAppearanceSetting(): take the taps and redraw the sheet, so the page changes behind it live.
// ===========================================

import { getTheme, getAccent, getNotes, setTheme, setAccent, setNotes, isDark, applyAppearance } from './appearance.state.js';
import { appearanceChoices } from './appearanceChoices.read.js';
import { appearanceControlPart } from './appearance.parts.js';
import { ensureAppearanceStyles } from './appearance.styles.js';

export function appearanceSettingsHtml() {
  ensureAppearanceStyles();
  return `<div class="bd-sheet-label">Appearance</div>${appearanceControlPart(appearanceChoices({ theme: getTheme(), accent: getAccent(), dark: isDark(), notes: getNotes() }))}`;
}

export function mountAppearance({ redraw } = {}) {
  applyAppearance();
  try {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyAppearance(); redraw?.(); });
  } catch (e) { /* no media query support: the saved look stays */ }
}

export function initAppearanceSetting({ openSheet, settingsHtml, render }) {
  document.addEventListener('click', e => {
    const t = e.target.closest?.('[data-appearance-theme]'), a = e.target.closest?.('[data-appearance-accent]'), n = e.target.closest?.('[data-appearance-notes]');
    if (!t && !a && !n) return;
    if (t) setTheme(t.dataset.appearanceTheme); else if (a) setAccent(a.dataset.appearanceAccent); else setNotes(n.dataset.appearanceNotes);
    applyAppearance();
    openSheet(settingsHtml());
    render();
  });
}
