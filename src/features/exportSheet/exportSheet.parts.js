// ===========================================
// EXPORT SHEET - Parts: the sheet ☰ → Export… opens
// Draws from the one view it is handed and nothing else (no book, no store). The root carries data-component and data-key.
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const line = (action, key, title, desc) => `
      <button type="button" class="xs-line" data-export-action="${action}" data-key="${escapeHtml(key)}">
        <span class="xs-line-title">${escapeHtml(title)}</span><span class="xs-line-desc">${escapeHtml(desc)}</span>
      </button>`;

export function exportSheetPart(v) {
  const m = v.model;
  return `
    <div class="xs" data-component="Export sheet" data-key="export">
      <div class="sheet-title">Export</div>
      ${v.post ? `<div class="xs-sec"><div class="xs-h">${escapeHtml(v.post.title)}</div>${line('post', 'post', v.post.label, v.post.desc)}</div>` : ''}
      <div class="xs-sec">
        <div class="xs-h">${escapeHtml(m.title)}</div>
        <div class="xs-seg" role="radiogroup" aria-label="Format">${m.formats.map(f =>
          `<button type="button" role="radio" aria-checked="${f.on}" class="xs-seg-btn${f.on ? ' on' : ''}" data-export-action="choose" data-key="${escapeHtml(f.key)}">${escapeHtml(f.label)}</button>`).join('')}</div>
        <p class="xs-desc">${escapeHtml(m.desc)}</p>
        ${m.option ? `<label class="xs-opt"><input type="checkbox" data-export-action="option" data-key="${escapeHtml(m.option.key)}"${m.option.on ? ' checked' : ''}> <span>${escapeHtml(m.option.label)}</span> <span class="xs-hint">${escapeHtml(m.option.hint)}</span></label>` : ''}
        <button type="button" class="sheet-btn" data-export-action="export">${escapeHtml(m.button)}</button>
      </div>
      <div class="xs-sec"><div class="xs-h">${escapeHtml(v.backup.title)}</div>
        <label class="xs-opt"><input type="checkbox" data-export-action="nohistory" data-key="${escapeHtml(v.backup.option.key)}"${v.backup.option.on ? ' checked' : ''}> <span>${escapeHtml(v.backup.option.label)}</span> <span class="xs-hint">${escapeHtml(v.backup.option.hint)}</span></label>
        ${line('history', 'history', v.backup.label, v.backup.desc)}</div>
      <div class="xs-sec"><div class="xs-h">${escapeHtml(v.tools.title)}</div>${v.tools.items.map(i => line('tool', i.key, i.label, i.desc)).join('')}</div>
    </div>`;
}
