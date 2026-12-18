// ===========================================
// FOLDED SCREENS - Parts, each drawn from its own view alone (nothing here reads the book)
// Folded screen bar (view: Folded Screen Bar): the bar over a screen open as a floating card on the Board.
// Folded screens setting (view: Folded Screens Setting): the Folded / In full chips in ☰ → Settings….
// A root carries data-component and data-key.
// ===========================================

import { ensureFoldedScreenStyles } from './foldedScreens.styles.js';

ensureFoldedScreenStyles();

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Spans, not buttons: the sticky it sits in is itself a button
export function foldedScreenBar(view) {
  if (!view) return '';
  return `<span class="fsc-bar" data-component="Folded screen bar" data-key="${escapeHtml(view.key)}">
    <span class="fsc-title">${escapeHtml(view.name)}</span>
    <span class="fsc-read" role="button" tabindex="0" data-action="element-read" data-el="${escapeHtml(view.key)}" data-slice="${escapeHtml(view.sliceId)}" aria-label="Open ${escapeHtml(view.name)}">Open</span>
    <span class="fsc-close" role="button" tabindex="0" data-fsc-close aria-label="Fold ${escapeHtml(view.name)}">✕</span>
  </span>`;
}

export function foldedScreensSettingPart(view) {
  const v = view || { unfolded: false };
  const chip = (on, label, desc) => `<button class="cm-chip ${v.unfolded === on ? 'on' : ''}" data-fsc-setting="${on ? 1 : 0}" aria-pressed="${v.unfolded === on}" title="${desc}">${label}</button>`;
  return `
    <div data-component="Folded screens setting" data-key="screens-on-the-board">
      <div class="bd-sheet-label">Screens on the Board</div>
      <div class="cm-parts">${chip(false, 'Folded', 'A screen shows its title; hover or tap to see it')}${chip(true, 'In full', 'Every screen drawn in full, as before')}</div>
      <p class="cm-note">${v.unfolded ? 'In full: every screen is drawn in full on the Board, so a tall screen makes its row tall.' : 'Folded: a screen shows its title, and opens as a floating card when you hover it or tap it. The rows stay in line.'}</p>
    </div>`;
}
