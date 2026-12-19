// ===========================================
// FOLDED SCREENS - Parts, each drawn from its own view alone (nothing here reads the book)
// Folded screen bar (view: Folded Screen Bar): the bar over a screen open as a floating card on the Board.
// Folded screens setting (view: Folded Screens Setting): the Folded / In full chips in ☰ → Settings….
// A root carries data-component and data-key.
// ===========================================

import { ensureFoldedScreenStyles } from './foldedScreens.styles.js';

ensureFoldedScreenStyles();

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The folded sticky (the Board card's shell, drawn from the card's own parts): a div, so nothing interactive sits inside a button. Its face (the
// kind and the title) is the one button that opens it (aria-expanded); the ⋮ and 🔗 are beside it, and the screen (.bd-card-body) is in the div
export function foldedCardShell(c) {
  const real = html => html.replace(/^<span /, '<button ').replace(/<\/span>$/, '</button>').replace(' role="button"', '');
  return `
    <div class="bd-card" ${c.mark} style="--tilt: ${c.tilt}deg" ${c.attrs} data-el="${c.el}" data-slice="${c.slice}">
      <button class="fsc-face" data-fsc-face aria-expanded="false" aria-label="${escapeHtml(c.name)}: show the screen">${c.step}<span class="bd-card-kind">${c.kind}</span>
        <span class="bd-card-name">${escapeHtml(c.name)}</span>${c.to}</button>
      <span class="fsc-tools">${real(c.places)}${real(c.more)}</span>
      ${c.body}
    </div>`;
}

// Buttons: the bar is in the sticky's div, not in a button
export function foldedScreenBar(view) {
  if (!view) return '';
  return `<span class="fsc-bar" data-component="Folded screen bar" data-key="${escapeHtml(view.key)}">
    <span class="fsc-title">${escapeHtml(view.name)}</span>
    <button class="fsc-read" data-action="element-read" data-el="${escapeHtml(view.key)}" data-slice="${escapeHtml(view.sliceId)}" aria-label="Open ${escapeHtml(view.name)}">Open</button>
    <button class="fsc-close" data-fsc-close aria-label="Fold ${escapeHtml(view.name)}">✕</button>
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
