// ===========================================
// CHAPTER CONTEXT - Parts, each drawn from its own view alone (nothing here reads the book)
// Chapter context tag (view: Chapter Context Tag): the small tag in a chapter's pinned title; a tap opens the sheet.
// Chapter external backdrop (view: Chapter External Backdrop): the light hatching under an external chapter's columns on the board.
// Context menu option (view: Context Menu Option): the "Context…" row of a chapter's ⋮ menu.
// Context sheet (view: Context Sheet): one field, the book's contexts as chips, Clear and the external switch.
// Outline context heading (view: Outline Context Heading): the heading over a group of chapters in the grouped Outline.
// Group by context option (view: Group By Context Option): the Outline's switch.
// A root carries data-component and data-key.
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const chapterContextTagChip = v => v ? `<button class="cc-tag${v.external ? ' external' : ''}" data-component="Chapter context tag" data-key="${escapeHtml(v.key)}" data-cc-open="${escapeHtml(v.chapterId)}"${v.external ? ' data-cc-external="true"' : ''} aria-haspopup="dialog" title="${escapeHtml(v.title)}">${escapeHtml(v.text)}</button>` : '';

// col, span: where the chapter's columns are on the board's grid (all rows, under the cells' text, never in the way of a tap)
export const chapterExternalBackdropBand = (v, { col = 0, span = 1 } = {}) => v
  ? `<div class="cc-backdrop" data-component="Chapter external backdrop" data-key="${escapeHtml(v.key)}" aria-hidden="true" style="grid-column: ${col} / span ${span}; grid-row: 1 / span 6"></div>` : '';

export const contextMenuOptionRow = v => v ? `
      <div class="sheet-option" data-component="Context menu option" data-key="${escapeHtml(v.chapterId)}" data-cc-open="${escapeHtml(v.chapterId)}" role="button" tabindex="0">
        <div class="sheet-option-icon" style="background: var(--surface-hover);">◧</div>
        <div class="sheet-option-text">
          <div class="sheet-option-title">${escapeHtml(v.title)}</div>
          <div class="sheet-option-desc">${escapeHtml(v.desc)}</div>
        </div>
      </div>` : '';

// One field for the context; the book's own contexts to pick; once there is one, the switch for it
export function contextSheetBox(v) {
  if (!v) return '';
  return `
    <div class="cc-sheet" data-component="Context sheet" data-key="${escapeHtml(v.key)}" data-cc-chapter="${escapeHtml(v.chapterId)}">
      <div class="sheet-title">Context <span class="bd-sheet-sub">${escapeHtml(v.title)}</span></div>
      <p class="cc-line">The system or module this chapter belongs to.</p>
      <input type="text" class="sheet-input" id="ccInput" value="${escapeHtml(v.context)}" placeholder="e.g. Orders, Horizon" autocomplete="off" autocapitalize="words" spellcheck="false" aria-label="Context"${v.error ? ' aria-invalid="true" aria-describedby="ccError"' : ''}>
      ${v.error ? `<p class="cc-error" id="ccError" role="alert">${escapeHtml(v.error)}</p>` : ''}
      ${v.chips.length ? `<div class="cc-chips" role="group" aria-label="Contexts in this book">${v.chips.map(c => `<button class="cc-chip${c.picked ? ' picked' : ''}${c.external ? ' external' : ''}" data-cc-pick="${escapeHtml(c.name)}" aria-pressed="${c.picked}">${escapeHtml(c.name)}${c.external ? ' · external' : ''} <span class="cc-count">${c.count}</span></button>`).join('')}</div>` : ''}
      ${v.toggle ? `
      <button class="cc-switch${v.toggle.external ? ' on' : ''}" role="switch" aria-checked="${v.toggle.external}" data-cc-external="${escapeHtml(v.toggle.context)}">
        <span class="cc-switch-track" aria-hidden="true"><span class="cc-switch-knob"></span></span>
        <span class="cc-switch-text">External system (we do not build it)<span class="cc-applies">${escapeHtml(v.toggle.applies)}</span></span>
      </button>` : ''}
      <button class="sheet-btn" data-cc-save>Save</button>
      ${v.canClear ? '<button class="sheet-btn secondary" data-cc-clear>Clear</button>' : ''}
      <button class="sheet-btn secondary" data-cc-close>Done</button>
    </div>`;
}

export const outlineContextHeadingBand = v => v
  ? `<div class="cc-group${v.external ? ' external' : ''}" data-component="Outline context heading" data-key="${escapeHtml(v.key || 'none')}"><span class="cc-group-name">${escapeHtml(v.text)}</span><span class="cc-group-count">${v.count} ${v.count === 1 ? 'chapter' : 'chapters'}</span></div>` : '';

export const groupByContextToggle = v => v
  ? `<button class="ol-select cc-group-toggle${v.on ? ' on' : ''}" data-component="Group by context option" data-key="${escapeHtml(v.key)}" data-cc-group aria-pressed="${v.on}">${escapeHtml(v.label)}</button>` : '';
