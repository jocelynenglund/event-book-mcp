// ===========================================
// CHAPTER CONTEXT - The taps (feature: chapter-context): a tag or the menu's "Context…" opens the one-field sheet; Enter or Save puts the chapter
// in what is typed; a chip picks one of the book's contexts; Clear takes it out; the switch marks the context external or ours (every chapter in it);
// "Group by context" regroups the Outline (a device's own choice). One listener on the document (capture), so a tag works wherever it is drawn.
// It draws from Context Sheet and reads nothing of the book itself; the commands are in chapterContext.command.js.
// ===========================================

import { projectState } from '../../core/projections.js';
import { hideAllSheets } from '../../ui/sheets.js';
import { showToast } from '../../ui/toast.js';
import { render } from '../../ui/feed.js';
import { toastWithUndo } from '../undo/command.js';
import { openBoardSheet } from '../board/sheets/shared.js';
import { isReadOnly } from '../readOnly/sheet.js';
import { contextSheet } from './contextSheet.read.js';
import { contextSheetBox } from './chapterContext.parts.js';
import { setChapterContext, markContextExternal, markContextInternal } from './chapterContext.command.js';
import { ensureChapterContextStyles } from './chapterContext.styles.js';

export const initChapterContext = ensureChapterContextStyles;

const GROUP_KEY = 'eventpad_outline_group_context';
let open = null;   // the chapter whose sheet is open

// Is the Outline grouped by context on this device?
export const groupedByContext = () => { try { return localStorage.getItem(GROUP_KEY) === '1'; } catch (e) { return false; } };
const setGrouped = on => { try { localStorage.setItem(GROUP_KEY, on ? '1' : '0'); } catch (e) { /* just this time */ } };

export function openContextSheet(chapterId, { error = null, typed = null, focus = true } = {}) {
  if (isReadOnly()) { showToast('Read only: check the book out to change contexts'); return; }
  const view = contextSheet(projectState(), chapterId, { error });
  if (!view) { showToast('That chapter is gone'); return; }
  open = chapterId;
  openBoardSheet(contextSheetBox(view), focus ? 'ccInput' : null);
  const input = document.getElementById('ccInput');
  if (input && typed !== null) input.value = typed;
}

function save(text) {
  if (!open) return;
  const field = document.getElementById('ccInput');
  const value = (text ?? field?.value ?? '').trim();
  const refused = setChapterContext(open, value);
  if (refused) { openContextSheet(open, { error: refused, typed: value }); return; }
  render();
  openContextSheet(open);
  toastWithUndo(value ? `In ${value}` : 'Context cleared');
}

function toggleExternal(context) {
  const now = contextSheet(projectState(), open)?.toggle;
  if (!now) return;
  const refused = now.external ? markContextInternal(context) : markContextExternal(context);
  if (refused) { openContextSheet(open, { error: refused }); return; }
  render();
  openContextSheet(open, { focus: false });
  toastWithUndo(now.external ? `${context} is ours` : `${context} is external`);
}

// The document's click listener (added in main.js, capture): a tap on a tag never also opens the page it sits on.
export function onChapterContextTap(e) {
  const group = e.target.closest?.('[data-cc-group]');
  if (group) { e.preventDefault(); e.stopPropagation(); setGrouped(!groupedByContext()); render(); return; }
  const opener = e.target.closest?.('[data-cc-open]');
  if (opener) { e.preventDefault(); e.stopPropagation(); const id = opener.dataset.ccOpen; hideAllSheets(); setTimeout(() => openContextSheet(id), 150); return; }
  if (!open || !e.target.closest?.('.cc-sheet')) return;
  const pick = e.target.closest('[data-cc-pick]');
  if (pick) { e.preventDefault(); e.stopPropagation(); save(pick.dataset.ccPick); return; }
  const sw = e.target.closest('[data-cc-external]');
  if (sw) { e.preventDefault(); e.stopPropagation(); toggleExternal(sw.dataset.ccExternal); return; }
  if (e.target.closest('[data-cc-save]')) { e.preventDefault(); e.stopPropagation(); save(); return; }
  if (e.target.closest('[data-cc-clear]')) { e.preventDefault(); e.stopPropagation(); save(''); return; }
  if (e.target.closest('[data-cc-close]')) { e.preventDefault(); e.stopPropagation(); hideAllSheets(); }
}

document.addEventListener('keydown', e => {
  if (e.target?.id === 'ccInput' && e.key === 'Enter') { e.preventDefault(); save(); return; }
  const row = e.target?.closest?.('[data-cc-open]');
  if (row && e.target === row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const id = row.dataset.ccOpen; hideAllSheets(); setTimeout(() => openContextSheet(id), 150); }
}, true);
