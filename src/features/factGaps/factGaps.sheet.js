// ===========================================
// FACT GAPS - The taps (feature: fact-gaps): a gap marker (board, Outline, a field's ⚠, a row of the fix list) opens its sheet, "Fill it" fills it
// (with what was missing, or empty: just done), "Mark a gap…" (a slice's ⋮ menu) opens the sheet that marks one. One listener on the document
// (capture), so a marker works wherever it is drawn. It draws from Fact Gap Sheet and Mark Gap Sheet and reads nothing of the book itself.
// ===========================================

import { projectState } from '../../core/projections.js';
import { hideAllSheets } from '../../ui/sheets.js';
import { showToast } from '../../ui/toast.js';
import { render } from '../../ui/feed.js';
import { toastWithUndo } from '../undo/command.js';
import { openBoardSheet } from '../board/sheets/shared.js';
import { isReadOnly } from '../readOnly/sheet.js';
import { factGapSheet } from './factGapSheet.read.js';
import { markGapSheet } from './markGapSheet.read.js';
import { factGapSheetBox, markGapSheetBox } from './factGaps.parts.js';
import { markFactGap, fillFactGap } from './factGaps.command.js';
import { ensureFactGapsStyles } from './factGaps.styles.js';

export const initFactGaps = ensureFactGapsStyles;

let markingSlice = null;

export function openFactGap(gapId) {
  const view = factGapSheet(projectState(), gapId, { editable: !isReadOnly() });
  if (!view) { showToast('That gap is filled already'); return; }
  openBoardSheet(factGapSheetBox(view), 'fgpAnswer');
}

export function openMarkGap(sliceId, error = null) {
  if (isReadOnly()) { showToast('Read only: check the book out to mark gaps'); return; }
  const view = markGapSheet(projectState(), sliceId, { error });
  if (!view) { showToast('That is gone'); return; }
  markingSlice = sliceId;
  openBoardSheet(markGapSheetBox(view), 'fgpNote');
}

function fill(gapId) {
  const text = document.getElementById('fgpAnswer')?.value || '';
  const refused = fillFactGap({ gap: gapId, text });
  if (refused) { hideAllSheets(); showToast(refused); return; }
  hideAllSheets();
  render();
  toastWithUndo('Gap filled');
}

function mark() {
  const note = document.getElementById('fgpNote')?.value || '';
  const where = document.getElementById('fgpWhere')?.value || '';
  const [elementId, ...rest] = where.split('|');
  const field = rest.join('|');
  const state = projectState();
  const sticky = elementId && state.elements[elementId] ? state.elements[elementId].name : null;
  const refused = markFactGap({ sliceId: markingSlice, sticky, field: field || null, note });
  if (refused) { openMarkGap(markingSlice, refused); const again = document.getElementById('fgpNote'); if (again) again.value = note; return; }
  hideAllSheets();
  render();
  toastWithUndo('Gap marked');
}

// The document's click listener (added in main.js, capture): a tap on a marker never also opens the row or the page it sits on.
export function onFactGapTap(e) {
  const t = e.target;
  const open = t.closest?.('[data-fact-gap]');
  if (open) { e.preventDefault(); e.stopPropagation(); hideAllSheets(); setTimeout(() => openFactGap(open.dataset.factGap), 150); return; }
  const add = t.closest?.('[data-fact-gap-new]');
  if (add) { e.preventDefault(); e.stopPropagation(); const id = add.dataset.factGapNew; hideAllSheets(); setTimeout(() => openMarkGap(id), 150); return; }
  const fillBtn = t.closest?.('[data-fact-gap-fill]');
  if (fillBtn) { e.preventDefault(); e.stopPropagation(); if (document.getElementById('fgpAnswer')) fill(fillBtn.dataset.factGapFill); else { hideAllSheets(); setTimeout(() => openFactGap(fillBtn.dataset.factGapFill), 150); } return; }
  if (t.closest?.('[data-fact-gap-mark]')) { e.preventDefault(); e.stopPropagation(); mark(); return; }
  if (t.closest?.('[data-fact-gap-close]')) { e.preventDefault(); e.stopPropagation(); hideAllSheets(); }
}

document.addEventListener('keydown', e => {
  if (e.target?.id === 'fgpNote' && e.key === 'Enter') { e.preventDefault(); mark(); return; }
  const row = e.target?.closest?.('[data-fact-gap-new]');
  if (row && e.target === row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const id = row.dataset.factGapNew; hideAllSheets(); setTimeout(() => openMarkGap(id), 150); }
}, true);
