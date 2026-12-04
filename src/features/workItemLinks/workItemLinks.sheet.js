// ===========================================
// WORK ITEM LINKS - The taps (feature: work-item-links): a chip opens its list, "Link work item…" (a ⋮ menu's row, or "Link another…") opens the
// one-field sheet, a pasted link goes in straight away, Remove takes one off. One listener on the document (capture), so a chip works wherever
// it is drawn: the board, both Outlines, the slice page, the book's details. It draws from Work Links Popover and Work Link Sheet and reads
// nothing of the book itself; the commands are in workItemLinks.command.js.
// ===========================================

import { projectState } from '../../core/projections.js';
import { hideAllSheets } from '../../ui/sheets.js';
import { showToast } from '../../ui/toast.js';
import { render } from '../../ui/feed.js';
import { toastWithUndo } from '../undo/command.js';
import { openBoardSheet } from '../board/sheets/shared.js';
import { isReadOnly } from '../readOnly/sheet.js';
import { workLinksPopover } from './workLinksPopover.read.js';
import { workLinkSheet } from './workLinkSheet.read.js';
import { workLinksPopoverBox, workLinkSheetBox } from './workItemLinks.parts.js';
import { linkWorkItem, unlinkWorkItem } from './workItemLinks.command.js';
import { linksFor } from './workItemLinks.rules.js';
import { ensureWorkItemLinksStyles } from './workItemLinks.styles.js';

export const initWorkItemLinks = ensureWorkItemLinksStyles;

let open = null;   // { target, targetId } the open list or sheet is about

const parse = text => { const [target, ...rest] = String(text || '').split(':'); return { target, targetId: rest.length ? rest.join(':') : null }; };

export function openWorkLinks(target, targetId = null) {
  const view = workLinksPopover(projectState(), target, targetId, { editable: !isReadOnly() });
  if (!view) { openWorkLinkSheet(target, targetId); return; }
  open = { target, targetId };
  openBoardSheet(workLinksPopoverBox(view));
}

export function openWorkLinkSheet(target, targetId = null, error = null) {
  if (isReadOnly()) { showToast('Read only: check the book out to change links'); return; }
  const view = workLinkSheet(projectState(), target, targetId, { error });
  if (!view) { showToast('That is gone'); return; }
  open = { target, targetId };
  openBoardSheet(workLinkSheetBox(view), 'wlUrl');
}

function submit() {
  const input = document.getElementById('wlUrl');
  if (!input || !open) return;
  const { target, targetId } = open;
  const url = input.value.trim();
  const refused = linkWorkItem(target, targetId, url);
  if (refused) { openWorkLinkSheet(target, targetId, refused); const again = document.getElementById('wlUrl'); if (again) again.value = url; return; }
  const label = linksFor(projectState(), target, targetId).at(-1)?.label || 'Work item';
  hideAllSheets();
  render();
  toastWithUndo(`Linked ${label}`);
}

function remove(index) {
  if (!open) return;
  const { target, targetId } = open;
  const link = linksFor(projectState(), target, targetId)[index];
  if (!link) return;
  const refused = unlinkWorkItem(target, targetId, link.url);
  if (refused) { showToast(refused); return; }
  render();
  if (workLinksPopover(projectState(), target, targetId)) openWorkLinks(target, targetId); else hideAllSheets();
  toastWithUndo(`Unlinked ${link.label}`);
}

// The document's click listener (added in main.js, capture): a tap on a chip never also opens the row or the page it sits on.
export function onWorkLinkTap(e) {
  const chip = e.target.closest?.('[data-wl-open]');
  if (chip) { e.preventDefault(); e.stopPropagation(); const t = parse(chip.dataset.wlOpen); openWorkLinks(t.target, t.targetId); return; }
  const link = e.target.closest?.('[data-wl-link]');
  if (link) { e.preventDefault(); e.stopPropagation(); const t = parse(link.dataset.wlLink); hideAllSheets(); setTimeout(() => openWorkLinkSheet(t.target, t.targetId), 150); return; }
  const rm = e.target.closest?.('[data-wl-remove]');
  if (rm) { e.preventDefault(); e.stopPropagation(); remove(Number(rm.dataset.wlRemove)); return; }
  if (e.target.closest?.('[data-wl-submit]')) { e.preventDefault(); e.stopPropagation(); submit(); return; }
  if (e.target.closest?.('[data-wl-close]')) { e.preventDefault(); e.stopPropagation(); hideAllSheets(); }
}

document.addEventListener('keydown', e => {
  if (e.target?.id === 'wlUrl' && e.key === 'Enter') { e.preventDefault(); submit(); return; }
  const row = e.target?.closest?.('[data-wl-link]');
  if (row && e.target === row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const t = parse(row.dataset.wlLink); hideAllSheets(); setTimeout(() => openWorkLinkSheet(t.target, t.targetId), 150); }
}, true);

// A link pasted into the field goes in straight away
document.addEventListener('paste', e => {
  if (e.target?.id !== 'wlUrl') return;
  const text = (e.clipboardData?.getData('text') || '').trim();
  if (!/^https?:\/\/\S+$/i.test(text)) return;
  e.preventDefault();
  e.target.value = text;
  submit();
}, true);
