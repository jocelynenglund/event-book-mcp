// ===========================================
// WORK ITEM LINKS - Parts, each drawn from its own view alone (nothing here reads the book)
// Slice work links chip (view: Slice Work Links), Chapter work link chip (view: Chapter Work Link), Book work link line (view: Book Work Link):
// one quiet chip each, "↗ SHOP-142 +1"; a tap opens the list.
// Work links popover (view: Work Links Popover): the list, each link opens in a new tab; Remove and Link another…
// Work link sheet (view: Work Link Sheet): one field for the link.
// Work link menu option (view: Work Link Menu Option): the row in a ⋮ menu.
// A root carries data-component and data-key.
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const at = v => `${v.target}${v.targetId ? `:${escapeHtml(v.targetId)}` : ''}`;
const chip = (v, component) => `<button class="wl-chip"${component ? ` data-component="${component}" data-key="${escapeHtml(v.key)}"` : ''} data-wl-open="${at(v)}" aria-haspopup="dialog" title="Work items: ${escapeHtml(v.title)}">↗ ${escapeHtml(v.text)}</button>`;

export const sliceWorkLinksChip = v => v ? chip(v, 'Slice work links') : '';
export const chapterWorkLinkChip = v => v ? chip(v, 'Chapter work link') : '';

// "Book: #5500" on the slice page; the book's own menu passes its label ("Work items")
export const bookWorkLinkLine = (v, label = 'Book') => v ? `<span class="wl-book" data-component="Book work link" data-key="book"><span class="wl-book-label">${label}</span>${chip(v)}</span>` : '';

// The links of one thing, each opening in a new tab
export function workLinksPopoverBox(v) {
  if (!v) return '';
  return `
    <div class="wl-pop" data-component="Work links popover" data-key="${escapeHtml(v.key)}">
      <div class="sheet-title">Work items <span class="bd-sheet-sub">${escapeHtml(v.title)}</span></div>
      <ul class="wl-list">${v.links.map((l, i) => `
        <li class="wl-item">
          ${l.safe ? `<a class="wl-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer"><span class="wl-label">${escapeHtml(l.label)}</span> <span class="wl-host">${escapeHtml(l.host)}</span></a>`
            : `<span class="wl-link"><span class="wl-label">${escapeHtml(l.label)}</span></span>`}
          ${v.editable ? `<button class="wl-remove" data-wl-remove="${i}" aria-label="Remove ${escapeHtml(l.label)}">Remove</button>` : ''}
        </li>`).join('')}
      </ul>
      ${v.editable ? `<button class="sheet-btn secondary" data-wl-link="${at(v)}">Link another…</button>` : ''}
      <button class="sheet-btn secondary" data-wl-close>Close</button>
    </div>`;
}

// One field for the item's link; a refusal shows under it
export function workLinkSheetBox(v) {
  if (!v) return '';
  return `
    <div class="wl-sheet" data-component="Work link sheet" data-key="${escapeHtml(v.key)}" data-wl-target="${at(v)}">
      <div class="sheet-title">Link work item <span class="bd-sheet-sub">${escapeHtml(v.title)}</span></div>
      <p class="wl-line">${escapeHtml(v.what)}: paste its link from Jira, Azure DevOps or anywhere.</p>
      <input type="url" class="sheet-input" id="wlUrl" placeholder="https://…" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="The item's link"${v.error ? ' aria-invalid="true" aria-describedby="wlError"' : ''}>
      ${v.error ? `<p class="wl-error" id="wlError" role="alert">${escapeHtml(v.error)}</p>` : ''}
      <button class="sheet-btn" data-wl-submit>Link</button>
      <button class="sheet-btn secondary" data-wl-close>Cancel</button>
    </div>`;
}

// The row in a slice's, chapter's or the book's menu
export const workLinkMenuOptionRow = v => v ? `
      <div class="sheet-option" data-component="Work link menu option" data-key="${escapeHtml(v.targetId || 'book')}" data-wl-link="${at(v)}" role="button" tabindex="0">
        <div class="sheet-option-icon" style="background: var(--surface-hover);">↗</div>
        <div class="sheet-option-text">
          <div class="sheet-option-title">${escapeHtml(v.title)}</div>
          <div class="sheet-option-desc">${escapeHtml(v.desc)}</div>
        </div>
      </div>` : '';
