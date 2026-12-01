// ===========================================
// SYNC - Parts of the bookshelves' library line, drawn from Library Sign In alone.
// A root carries data-component and data-key.
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The pill just left of the ☰ menu: ☁ Sign in (a phone shows only the cloud), or the account chip (☁ and its initial). Inside a book it
// also shows how saving goes as a ring round the chip (green saved, amber saving, red not saved) and a ✎ when the book is checked out to you.
export function librarySignInPill(v) {
  const words = v.signedIn ? ` <span class="sy-pill-initial">${escapeHtml(v.initial)}</span>` : ' <span class="sy-pill-text">Sign in</span>';
  const holds = v.holds ? '<span class="sy-pill-holds" aria-hidden="true">✎</span>' : '';
  return `<button class="sy-pill${v.signedIn ? ' on' : ''}" id="syAccount" data-component="Library sign-in pill" data-key="${v.action}${v.ring && v.ring !== 'none' ? ` ${v.ring}` : ''}${v.holds ? ' holds' : ''}" data-sync-action="${v.action}" data-ring="${v.ring || 'none'}" title="${escapeHtml(v.title)}" aria-label="${escapeHtml(v.title)}"><span class="sy-pill-icon" aria-hidden="true">☁</span>${words}${holds}</button>`;
}

// The chip beside an open book's title: who has it. The words are the icon and label; a phone shows the icon
// (the full words stay in aria-label). An agent's icon is the itsyBIT mark.
export function checkoutChipButton(v, { mark = '' } = {}) {
  const icon = v.agent && mark ? mark : `<span class="sy-chip-icon">${escapeHtml(v.icon)}</span>`;
  return `<button class="sy-chip" id="syCheckout" data-component="Checkout chip button" data-key="${v.state}" data-state="${v.state}" data-sync-action="${v.action}" title="${escapeHtml(v.title)}" aria-label="${escapeHtml(v.title)}">${icon}<span class="sy-chip-text"> ${escapeHtml(v.label)}</span></button>`;
}

// The chip in an open book's top bar: ☁ Save to library, ✓ Saved, ↻ Saving…, ⚠ Not saved (nothing when hidden)
export function saveChipButton(v) {
  if (v.state === 'hidden') return '';
  return `<button class="sy-chip sy-save" id="sySave" data-component="Save chip button" data-key="${v.state}" data-state="${v.state}" data-sync-action="chip-${v.action}" title="${escapeHtml(v.title)}" aria-label="${escapeHtml(`${v.label}: ${v.title}`)}"><span class="sy-save-icon" aria-hidden="true">${v.icon}</span> <span class="sy-save-text">${escapeHtml(v.label)}</span></button>`;
}

// The bar above the books not on this device: a name search and a chip for each tag (with how many); tap a chip to
// filter by it (several: all of them). Nothing when the server sends no tags.
export function missingBookFilterBar(v) {
  if (!v.available) return '';
  const chips = v.tags.map(t => `<button class="sy-tagchip${t.on ? ' on' : ''}" data-sync-action="missing-tag" data-tag="${escapeHtml(t.tag)}" aria-pressed="${t.on}">${escapeHtml(t.tag)} <span>${t.count}</span></button>`).join('');
  return `<div class="sy-filter" id="syMissingFilter" data-component="Missing book filter bar" data-key="${v.picked.length}">
    <input class="sy-search" id="syMissingSearch" type="search" data-sync-input="missing-q" value="${escapeHtml(v.query)}" placeholder="Search these books" aria-label="Search the books not on this device" autocomplete="off" autocapitalize="none">
    ${chips ? `<div class="sy-tagchips">${chips}</div>` : ''}
    ${v.clear ? '<button class="sy-clear" data-sync-action="missing-clear">Clear filter</button>' : ''}</div>`;
}

// The books not on this device: the downloads on top, then the books (in groups by what they are, when there are several)
export function missingBookList(v) {
  const row = b => `<button class="sy-missing" data-sync-action="download" data-model="${escapeHtml(b.modelId)}"${b.build ? ` data-build="${escapeHtml(b.build)}"` : ''} title="${escapeHtml(b.detail)}"><span class="sy-missing-main"><span class="sy-missing-name">⬇ ${escapeHtml(b.title)}${b.used ? ' <span class="sy-used" title="Has usage data">📈</span>' : ''}</span>${b.changed ? `<span class="sy-changed">${escapeHtml(b.changed)}</span>` : ''}</span>${b.tags.length ? `<span class="sy-tags">${b.tags.map(t => `<span class="sy-tag">${escapeHtml(t)}</span>`).join('')}</span>` : ''}</button>`;
  const group = g => `${v.grouped ? `<div class="sy-group" data-group="${g.kind}">${escapeHtml(g.label)} <span>${g.count}</span></div>` : ''}${g.books.map(row).join('')}`;
  return `<div id="syMissingList" data-component="Missing book list" data-key="${v.shown}">
    ${v.downloadAll ? `<button class="sy-download-all" data-sync-action="download-all">${v.downloadAll.label}</button>` : ''}
    ${v.downloadBuilds ? `<button class="sy-download-all sy-download-builds" data-sync-action="download-builds">${v.downloadBuilds.label}</button>` : ''}
    ${v.empty ? `<p class="sy-none">${escapeHtml(v.empty)}</p>` : v.groups.map(group).join('')}</div>`;
}

// The home page's row for the books not on this device: one dashed line that opens their list
export function missingBooksRowPart(v) {
  if (!v.shown) return '';
  return `<button class="sy-elsewhere" data-component="Missing books row" data-key="${v.count}" data-library-action="missing-open">
    <span class="sy-elsewhere-icon" aria-hidden="true">☁</span>
    <span class="sy-elsewhere-text"><b>${escapeHtml(v.title)}</b><span>${escapeHtml(v.hint)}</span></span>
    <span class="sy-elsewhere-go" aria-hidden="true">→</span></button>`;
}

// The sheet that holds the list of those books: its title, then the filter and the list (drawn into the two slots)
export function missingBooksSheetPart(v) {
  return `<div class="sy-elsewhere-sheet" data-component="Missing books sheet" data-key="${v.count}">
    <div class="sheet-title">${escapeHtml(v.title)} <span class="bd-sheet-sub">${v.count}</span></div>
    <div id="syMissingFilterSlot"></div><div id="syMissingListSlot"></div>
    <div class="bd-move-row"><button class="sheet-btn" data-library-action="close">Close</button></div>
  </div>`;
}
