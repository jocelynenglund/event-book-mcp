// SLICE CONNECTIONS - the feature's components (feature: slice-connections)

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The chip at the top while a slice's connections are held: from Connections Focus Chip; its ✕ lets go
export const connectionsChip = v => v.shown ? `
  <div class="sc-chip" data-component="Connections chip" data-key="${esc(v.sliceId)}" role="status">
    <span class="sc-chip-text">${esc(v.text)}</span><button class="sc-chip-x" data-conn-action="clear" aria-label="Stop showing connections">✕</button>
  </div>` : '';

// The slice menu's option: from Connections Menu Option
export const showConnectionsOption = v => v.offered ? `
  <div class="sheet-option" data-component="Show connections option" data-key="${esc(v.sliceId)}" data-board-action="show-connections" data-slice="${esc(v.sliceId)}">
    <div class="sheet-option-icon" style="background: var(--surface-hover);">◎</div>
    <div class="sheet-option-text">
      <div class="sheet-option-title">${esc(v.label)}</div>
      <div class="sheet-option-desc">${esc(v.desc)}</div>
    </div>
  </div>` : '';

// The bar's Focus chip: from Focus Toggle; pressed while Focus is on
export const focusToggleButton = v => `<button class="bd-fold-all bd-focus" data-component="Focus toggle" data-key="focus" data-conn-action="toggle-focus" aria-pressed="${v.pressed}" title="${esc(v.title)}">${esc(v.label)}</button>`;
