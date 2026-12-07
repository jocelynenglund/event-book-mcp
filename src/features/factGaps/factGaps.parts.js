// ===========================================
// FACT GAPS - Parts, each drawn from its own view alone (nothing here reads the book)
// Board fact gap marks (view: Board Fact Gap Marks), Outline fact gap lines (view: Outline Fact Gap Lines), Fact gap sheet (view: Fact Gap Sheet),
// Mark gap sheet (view: Mark Gap Sheet), Mark gap menu option (view: Mark Gap Menu Option). A root carries data-component and data-key.
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The quiet marks under a slice's header on the board: "◌ G1 pay link missing"; a tap opens the gap to fill it
export const boardFactGapMarksPart = v => v ? `<span class="fgp-marks" data-component="Board fact gap marks" data-key="${escapeHtml(v.key)}">${v.gaps.map(g =>
  `<button type="button" class="fgp-mark" data-fact-gap="${escapeHtml(g.gapId)}" title="${escapeHtml(`${g.where}: ${g.text}`)}">◌ ${escapeHtml(g.label)} ${escapeHtml(g.text)}</button>`).join('')}${v.more ? `<span class="fgp-more">+${v.more}</span>` : ''}</span>` : '';

// The lines under a slice in the Outline: "Gap G1 · Place Order · orderId: where does it come from?"
export const outlineFactGapLinesPart = v => v ? `<span class="fgp-lines" data-component="Outline fact gap lines" data-key="${escapeHtml(v.key)}">${v.lines.map(l =>
  `<button type="button" class="fgp-line" data-fact-gap="${escapeHtml(l.gapId)}"><span class="fgp-tag">Gap ${escapeHtml(l.label)}</span> <span class="fgp-where">${escapeHtml(l.where)}</span> <span class="fgp-text">${escapeHtml(l.text)}</span></button>`).join('')}</span>` : '';

// The sheet a gap opens: what is missing, and a place to write what it was (or just mark it done)
export const factGapSheetBox = v => v ? `
    <div class="fgp-sheet" data-component="Fact gap sheet" data-key="${escapeHtml(v.gapId)}" data-gap-id="${escapeHtml(v.gapId)}">
      <div class="sheet-title">Gap ${escapeHtml(v.label)} <span class="bd-sheet-sub">${escapeHtml(v.where)}</span></div>
      <p class="fgp-question">${escapeHtml(v.question)}</p>
      ${v.editable ? `<label class="bd-sheet-label" for="fgpAnswer">What was missing? (optional)</label>
      <textarea class="sheet-input" id="fgpAnswer" rows="3" placeholder="Write it here, or leave it empty to mark it done"></textarea>
      <button class="sheet-btn" data-fact-gap-fill="${escapeHtml(v.gapId)}">Fill it</button>` : ''}
      <button class="sheet-btn secondary" data-fact-gap-close>Close</button>
    </div>` : '';

// The sheet "Mark a gap…" opens: where, and a few words about what is missing
export const markGapSheetBox = v => v ? `
    <div class="fgp-sheet" data-component="Mark gap sheet" data-key="${escapeHtml(v.sliceId)}" data-gap-slice="${escapeHtml(v.sliceId)}">
      <div class="sheet-title">Mark a gap <span class="bd-sheet-sub">${escapeHtml(v.title)}</span></div>
      <label class="bd-sheet-label" for="fgpWhere">Where is it missing?</label>
      <select class="sheet-input" id="fgpWhere">${v.targets.map(t => `<option value="${escapeHtml(t.value)}">${escapeHtml(t.label)}</option>`).join('')}</select>
      <label class="bd-sheet-label" for="fgpNote">What is missing?</label>
      <input type="text" class="sheet-input" id="fgpNote" placeholder="e.g. where does the price come from?" autocomplete="off" enterkeyhint="done"${v.error ? ' aria-invalid="true" aria-describedby="fgpError"' : ''}>
      ${v.error ? `<p class="fgp-error" id="fgpError" role="alert">${escapeHtml(v.error)}</p>` : ''}
      <button class="sheet-btn" data-fact-gap-mark>Mark gap</button>
      <button class="sheet-btn secondary" data-fact-gap-close>Cancel</button>
    </div>` : '';

// The row in a slice's ⋮ menu
export const markGapMenuOptionRow = v => v ? `
      <div class="sheet-option" data-component="Mark gap menu option" data-key="${escapeHtml(v.sliceId)}" data-fact-gap-new="${escapeHtml(v.sliceId)}" role="button" tabindex="0">
        <div class="sheet-option-icon" style="background: var(--surface-hover);">◌</div>
        <div class="sheet-option-text">
          <div class="sheet-option-title">${escapeHtml(v.title)}</div>
          <div class="sheet-option-desc">${escapeHtml(v.desc)}</div>
        </div>
      </div>` : '';
