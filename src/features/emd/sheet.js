// ===========================================
// EMD - The sheets and the taps (feature: emd)
// An .emd.md picked in ☰ → Import… becomes a new book and the summary sheet says what came in; ☰ → Export… → EMD downloads the file.
// Draws through emd.parts.js from the views; the book is read once, by the export view.
// ===========================================

import { getCurrentModelId } from '../../core/eventStore.js';
import { showToast } from '../../ui/toast.js';
import { render, showOutline } from '../../ui/feed.js';
import { openBoardSheet } from '../board/sheets/shared.js';
import { hideAllSheets } from '../../ui/sheets.js';
import { importEmd } from './emd.command.js';
import { emdImportSummary } from './emdImportSummary.read.js';
import { emdOfTheBook, exportFormat } from './emdOfTheBook.read.js';
import { emdSummarySheet } from './emd.parts.js';
import { ensureEmdStyles } from './emd.styles.js';

// The format ☰ → Export… offers (the Export sheet draws it and calls run())
export function emdExportFormat() { return { ...exportFormat(), run: () => exportEmdFile() }; }

// Read it, build it as a new book, show what came in. Returns true when a book was made
export function runImport({ text, fileName }) {
  ensureEmdStyles();
  let result;
  try { result = importEmd({ text, fileName }); } catch (err) { showToast("Couldn't import that EMD file"); return false; }
  if (result.refused) { showToast(result.refused); return false; }
  hideAllSheets();
  render();
  showOutline();
  openBoardSheet(emdSummarySheet(emdImportSummary(result)));
  return getCurrentModelId() === result.id;
}

// A file named *.emd.md picked in ☰ → Import…: a new book, and the summary. Returns true when it took the file (always handles it)
export const isEmdFile = file => /\.emd\.md$/i.test(file.name);
export function emdFile(file, input) {
  file.text().then(text => runImport({ text, fileName: file.name })).catch(() => showToast("Couldn't read that file")).finally(() => { input.value = ''; });
  return true;
}

export function exportEmdFile() {
  const file = emdOfTheBook();
  if (!file) { showToast('Nothing to export yet'); return; }
  const url = URL.createObjectURL(new Blob([file.text], { type: 'text/markdown' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = file.fileName;
  a.click();
  URL.revokeObjectURL(url);
  showToast(file.leftOut === 'none' ? 'Exported as EMD' : `Exported as EMD (left out: ${file.leftOut})`);
}
