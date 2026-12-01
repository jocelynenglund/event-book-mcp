// ===========================================
// SCREEN SYNTAX HELP - The cheat sheet (components: Screen syntax toggle, Screen syntax help)
// The toggle is the ⓘ by the editor's title; the help is a panel of entries, each its syntax in monospace, what it means and the small window its
// example draws (the same Screen wireframe as the editor's preview). Taps are told apart by data-sxh-action ("toggle") and data-sxh-insert (an entry's key).
// ===========================================

import { screenWire } from '../pad/screenWire.parts.js';

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const screenSyntaxToggle = view => `<button type="button" class="sxh-toggle" data-component="Screen syntax toggle" data-key="screen-syntax" data-sxh-action="toggle"
  aria-label="${escapeHtml(view.label)}" aria-expanded="${view.open}" title="${escapeHtml(view.label)}">ⓘ</button>`;

export const screenSyntaxHelp = view => `
  <section class="sxh" data-component="Screen syntax help" data-key="screen-syntax" aria-label="Screen syntax" ${view.open ? '' : 'hidden'}>
    <p class="sxh-lead">${escapeHtml(view.lead)}</p>
    <ul class="sxh-list">${view.entries.map(e => `
      <li class="sxh-entry" role="button" tabindex="0" data-sxh-insert="${escapeHtml(e.key)}" data-key="${escapeHtml(e.key)}" title="Add ${escapeHtml(e.example)}">
        <span class="sxh-text"><code class="sxh-syntax">${escapeHtml(e.syntax)}</code><span class="sxh-meaning">${escapeHtml(e.meaning)}</span></span>
        <span class="sxh-eg">${screenWire(e.wire, { title: true })}</span>
      </li>`).join('')}
    </ul>
  </section>`;
