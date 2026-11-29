// ===========================================
// COMPONENT SNAPSHOTS - Parts, each drawn from its own view alone
// Screen components (view: Screen Components): small renderings of each component drawn on a screen, newest edition; tappable in a
//   sheet (ui.tappable), where a tap opens the large one.
// Component look (view: Component Look): one rendering large, with its view's name, its screen and its edition.
// A rendering is a sandboxed frame (no scripts, no same-origin, a CSP that lets nothing load but styles and data images), so what was
// drawn at build time can never run here. The app's own styles come along for Event Book's own book. Nothing here reads the book.
// A root carries data-component and data-key.
// ===========================================

import { sanitizeHtml } from './componentSnapshots.rules.js';

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STYLES = 'styles.css';
const CSP = "default-src 'none'; style-src * 'unsafe-inline'; img-src data:; font-src *; script-src 'none'";

// The page a rendering is shown in: the sanitised markup again (belt and braces), on a plain ground
export function snapshotDoc(row) {
  const sheet = row.app === 'eventpad' ? `<link rel="stylesheet" href="${STYLES}">` : '';
  return `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CSP}">${sheet}<style>html{background:transparent}body{margin:8px;font:14px system-ui,sans-serif;pointer-events:none}</style><body>${sanitizeHtml(row.html)}`;
}

const frame = (row, cls) => `<iframe class="${cls}" sandbox="" referrerpolicy="no-referrer" loading="lazy" tabindex="-1" title="${escapeHtml(row.component)}" srcdoc="${escapeHtml(snapshotDoc(row))}"></iframe>`;

// One small rendering: a button in a sheet (tap for the large one), a plain tile on a sticky
const thumb = (row, tappable) => {
  const tile = `<span class="snap-frame">${frame(row, 'snap-iframe')}</span><span class="snap-name">${escapeHtml(row.component)}</span>`;
  return tappable
    ? `<button type="button" class="snap-thumb" data-snapshot-open="${escapeHtml(row.key)}" aria-label="See ${escapeHtml(row.component)} large">${tile}</button>`
    : `<span class="snap-thumb">${tile}</span>`;
};

// What is drawn on a screen, small (view: Screen Components); none when nothing was recorded
export function screenComponentsStrip(view, ui = {}) {
  if (!view?.rows?.length) return '';
  return `
    <div class="snap-strip" data-component="Screen components" data-key="${escapeHtml(view.key)}">
      ${ui.heading ? `<div class="bd-sheet-label">${escapeHtml(ui.heading)}</div>` : ''}
      <div class="snap-row">${view.rows.map(r => thumb(r, !!ui.tappable)).join('\n')}</div>
    </div>`;
}

// One rendering large, with the view that feeds it (view: Component Look)
export function componentLookLarge(view) {
  if (!view) return '';
  return `
    <div class="snap-look" data-component="Component look" data-key="${escapeHtml(view.key)}">
      <div class="sheet-title">${escapeHtml(view.component)}</div>
      <p class="snap-meta">View: <strong>${escapeHtml(view.view || '—')}</strong> · on ${escapeHtml(view.screen)}${view.edition != null ? ` · edition ${escapeHtml(view.edition)}` : ''}</p>
      ${frame(view, 'snap-large')}
    </div>`;
}
