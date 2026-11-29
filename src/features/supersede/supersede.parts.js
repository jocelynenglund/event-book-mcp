// ===========================================
// SUPERSEDE - Parts, each drawn from its own view alone (Superseded Note, Supersede Menu Entry, Supersede Choices).
// A root carries data-component and data-key.
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// "Superseded by a, b" under a book on the Retired shelf; each successor opens its book (by name: one build book per app).
export function supersededNoteLine(v) {
  if (!v) return '';
  return `<span class="sup-note" data-component="Superseded note" data-key="${escapeHtml(v.bookId)}">Superseded by ${v.successors.map(n =>
    `<button class="bv-btn sup-successor" data-library-action="open-by-name" data-book-name="${escapeHtml(n)}">${escapeHtml(n)}</button>`).join(', ')}</span>`;
}

// In a build book's details: Superseded by… . v: a Supersede Menu Entry view; nothing when null.
export function supersedeButton(v) {
  if (!v) return '';
  return `<button class="ed-btn quiet" data-component="Supersede button" data-key="${escapeHtml(v.bookId)}" data-library-action="supersede" data-model="${escapeHtml(v.bookId)}">Superseded by…</button>`;
}

// The sheet that picks the build books that replaced it. v: a Supersede Choices view.
export function supersedeSheet(v) {
  const k = escapeHtml(v.bookId);
  return `<div class="ed-sheet-card sup-sheet" data-component="Supersede sheet" data-key="${k}">
      <div class="ed-sheet-title">Superseded by…</div>
      ${v.choices.length ? `<ul class="sup-picks">${v.choices.map(n => `<li><label><input type="checkbox" data-supersede-pick="${escapeHtml(n)}"> ${escapeHtml(n)}</label></li>`).join('')}</ul>`
        : '<p class="ed-why">There is no other build book to point to.</p>'}
      <input class="sup-reason" type="text" maxlength="300" placeholder="Why? (optional)" aria-label="Why it was superseded (optional)" data-supersede-reason="${k}">
      <div class="ed-actions">
        <button class="ed-btn primary" data-library-action="supersede-go" data-model="${k}" ${v.choices.length ? '' : 'disabled'}>Supersede</button>
        <button class="ed-btn" data-library-action="close">Cancel</button>
      </div>
    </div>`;
}
