// ===========================================
// SEVEN STEPS - Parts, each drawn from its own view alone (nothing here reads the book)
// Chapter steps strip (view: Chapter Steps Strip): the seven segments and the next step's name, one button; a tap opens the popover.
// Chapter steps popover (view: Chapter Steps Popover): the seven steps with ✓ and the hint for the next one.
// A root carries data-component and data-key.
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const chapterStepsStripButton = v => v
  ? `<button class="s7-strip" data-component="Chapter steps strip" data-key="${escapeHtml(v.key)}" data-s7-open="${escapeHtml(v.chapterId)}" aria-haspopup="dialog" aria-label="${escapeHtml(v.label)}" title="${escapeHtml(v.label)}"><span class="s7-segs" aria-hidden="true">${v.segments.map(s => `<span class="s7-seg${s.done ? ' done' : ''}${s.next ? ' next' : ''}"></span>`).join('')}</span>${v.nextName ? `<span class="s7-next" aria-hidden="true">${escapeHtml(v.nextName)}</span>` : ''}</button>`
  : '';

export const chapterStepsPopoverBox = v => v
  ? `<div class="s7-pop" role="dialog" aria-label="${escapeHtml(v.title)}" data-component="Chapter steps popover" data-key="${escapeHtml(v.key)}">
      <div class="s7-pop-title">${escapeHtml(v.title)}</div>
      <ol class="s7-list">${v.rows.map(r => `<li class="s7-row${r.done ? ' done' : ''}${r.next ? ' next' : ''}"><span class="s7-tick" aria-hidden="true">${r.done ? '✓' : r.number}</span> <span class="s7-name">${escapeHtml(r.name)}</span> <span class="s7-state">${r.done ? 'done' : r.next ? 'next' : 'not yet'}</span></li>
        `).join('')}</ol>
      <p class="s7-hint">${escapeHtml(v.hint)}</p>
    </div>`
  : '';
