// ===========================================
// SLICE STAGE - Parts, each drawn from its own view alone (feature: slice-stage; a root carries data-component and data-key)
//   Slice stage tab (Slice Stage), Slice stage popover (Slice Stage Popover)
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The small folder tab on a slice's top edge: the stage in one word, ∅ when its scenarios were waived, △ when it changed since it was built
export const sliceStageTab = v => `<button class="ss-tab" data-component="Slice stage tab" data-key="${escapeHtml(v.sliceId)}" data-stage="${v.stage}" data-stage-tab="${escapeHtml(v.sliceId)}" aria-haspopup="dialog" title="Stage: ${escapeHtml(v.word)}. Tap for what it means">${escapeHtml(v.word)}${v.waived ? '<span class="ss-mark" aria-label="no scenario needed">∅</span>' : ''}${v.changed ? '<span class="ss-mark" aria-label="changed since built">△</span>' : ''}</button>`;

// What the tab means and the next step: the sheet a tap on the tab opens
export const sliceStagePopover = v => `
    <div class="ss-pop" data-component="Slice stage popover" data-key="${escapeHtml(v.sliceId)}" data-stage="${v.stage}">
      <div class="sheet-title"><span class="ss-pop-word" data-stage="${v.stage}">${escapeHtml(v.word)}</span> <span class="bd-sheet-sub">${v.ref ? `${escapeHtml(v.ref)} · ` : ''}${escapeHtml(v.title)}</span></div>
      <p class="sy-p">${escapeHtml(v.means)}</p>
      ${v.notes.map(n => `<p class="sy-p ss-note">${escapeHtml(n)}</p>`).join('')}
      <p class="sy-p ss-next"><b>Next:</b> ${escapeHtml(v.next)}</p>
      ${v.action ? `<button class="sheet-btn" data-stage-action="${v.action.kind}" data-slice="${escapeHtml(v.sliceId)}"${v.action.bookId ? ` data-book="${escapeHtml(v.action.bookId)}"` : ''}>${escapeHtml(v.action.label)}</button>` : ''}
      <button class="sheet-btn secondary" data-stage-action="close">Close</button>
    </div>`;
