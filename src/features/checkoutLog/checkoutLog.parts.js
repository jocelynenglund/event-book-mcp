// CHECKOUT LOG - Parts, each drawn from its own view alone (feature: checkout-log)
//   Checkout log stints: the lines of the log (one button per stint), from Checkout Log Stints
//   Checkout log note: the line that says what the log can't show yet, from Checkout Log Note
// A root carries data-component and data-key.

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ICONS = { out: '●', in: '○', taken: '⇄', own: '✎' };

function stintLine(row) {
  const tap = row.at != null ? ` data-checkout-log-at="${row.at}"` : ' disabled';
  return `<button class="cl-line ${row.state}" data-key="${escapeHtml(row.key)}"${tap}
      title="${row.at != null ? 'Open the history at this stint' : 'This device does not have these changes'}">
      <span class="cl-dot" aria-hidden="true">${ICONS[row.state] || '•'}</span>
      <span class="cl-text">
        <span class="cl-who">${escapeHtml(row.who)}</span>
        ${row.model ? `<span class="cl-model">${escapeHtml(row.model)}</span>` : ''}
        <span class="cl-when">${escapeHtml(row.when)}</span>
        <span class="cl-changes">${escapeHtml(row.changes)}</span>
        ${row.note ? `<span class="cl-note">${escapeHtml(row.note)}</span>` : ''}
      </span>
    </button>`;
}

export const checkoutLogStintList = view => `
    <div class="cl-list" data-component="Checkout log stints" data-key="log">
      ${view.empty ? '<div class="cl-empty">Nothing recorded yet</div>' : view.rows.map(stintLine).join('')}
    </div>`;

export const checkoutLogNoteLine = view => view.state === 'none' ? '' : `
    <p class="cl-hint" data-component="Checkout log note" data-key="note" data-state="${view.state}">${escapeHtml(view.text)}</p>`;
