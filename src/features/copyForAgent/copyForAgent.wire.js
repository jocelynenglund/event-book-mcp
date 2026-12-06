// COPY FOR AN AGENT - the tap: a 🔗 (or a menu row) with data-copy-agent copies its line and says so. Started once from main.js.
// Listens first (capture) and stops the tap there, so a 🔗 inside a row that opens on a tap does not also open it.
import { copyText } from '../../ui/clipboard.js';
import { showToast } from '../../ui/toast.js';

const CSS = `
.ca-btn { flex: none; border: 0; background: none; color: var(--text-muted); font-size: 14px; line-height: 1; padding: 6px 7px; min-width: 32px; min-height: 32px; border-radius: 8px; cursor: pointer; opacity: .75; }
.ca-btn:hover, .ca-btn:focus-visible { opacity: 1; background: var(--surface-hover); }
@media (max-width: 480px) { .ol-scenario-row > .ca-btn { position: absolute; top: 48px; right: 6px; } }   /* a phone's scenario card: under its star, out of the bottom row */
`;

export function initCopyForAgent() {
  if (!document.getElementById('caStyles')) {
    const style = document.createElement('style');
    style.id = 'caStyles';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  document.addEventListener('click', e => {
    const t = e.target.closest?.('[data-copy-agent]');
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    const text = t.dataset.copyAgent;
    copyText(text).then(ok => showToast(ok ? 'Copied for an agent' : 'Could not copy'));
  }, true);
}
