// ===========================================
// REJECT PLAN - Parts, each drawn from its own view alone (Rejected On The Shelf, Reject Menu Entry).
// A root carries data-component and data-key.
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The quiet mark on a rejected plan's spine; the reason is its hover. v: a Rejected On The Shelf view. Nothing for a plan.
export function rejectedMark(v, key = '') {
  if (!v?.status) return '';
  return `<span class="rj-mark" data-component="Rejected mark" data-key="${escapeHtml(key)}" title="${escapeHtml(v.reason ? `Rejected · ${v.reason}` : 'Rejected')}">${escapeHtml(v.status)}</span>`;
}

// In a plan's details: Reject this plan… (asks why, optional), or what it was rejected for and Reopen.
// v: a Reject Menu Entry view; nothing when it is null.
export function rejectSection(v, key = '') {
  if (!v) return '';
  const k = escapeHtml(key);
  if (v.reopen) return `<div class="rj-section" data-component="Reject section" data-key="${k}">
      <p class="rj-status">Rejected${v.reason ? ` · ${escapeHtml(v.reason)}` : ''}</p>
      <button class="ed-btn" data-library-action="reopen-plan" data-model="${k}">Reopen</button>
    </div>`;
  return `<details class="rj-section" data-component="Reject section" data-key="${k}">
      <summary class="ed-btn quiet">Reject this plan…</summary>
      <input class="rj-reason" type="text" maxlength="300" placeholder="Why? (optional)" aria-label="Why reject this plan (optional)" data-reject-reason="${k}">
      <button class="ed-btn" data-library-action="reject-plan" data-model="${k}">Reject</button>
    </details>`;
}
