// ===========================================
// EXPORT SHEET - ☰ → Export…: the model in a format of your choice, the whole book with its history, and files for other tools.
// The export functions are the app's own (eventLog/panel.js, export/notation.js, eventmodelers/export.js); this only chooses and draws.
// Formats come from here and from features: the list below says which, and a feature's line goes with it.
// ===========================================

import { projectState } from '../../core/projections.js';
import { openBoardSheet } from '../board/sheets/shared.js';
import { hideAllSheets } from '../../ui/sheets.js';
import { exportModel } from '../eventLog/panel.js';
import { exportNotation } from '../export/notation.js';
import { exportForEventmodelers } from '../eventmodelers/export.js';
import { exportDraft } from '../literature/draftFile.js';
import { isLiterature } from '../literature/rules.js';
import { modelMdExportFormat } from '../modelMd/sheet.js'; // feature: model-md
import { emdExportFormat } from '../emd/sheet.js'; // feature: emd
import { exportModelJsonFile } from '../modelJson/sheet.js'; // feature: model-json
import { exportSheet, JSON_FORMAT, TEXT_FORMAT } from './exportSheet.read.js';
import { exportSheetPart } from './exportSheet.parts.js';
import { ensureExportSheetStyles } from './exportSheet.styles.js';

const KEY = 'eventbook.exportFormat';
const remembered = () => { try { return localStorage.getItem(KEY) || null; } catch (e) { return null; } };
const remember = key => { try { localStorage.setItem(KEY, key); } catch (e) { /* just this time */ } };

// The formats this build has, in the order shown. A feature adds its own line.
const formats = () => [
  JSON_FORMAT,
  modelMdExportFormat(), // feature: model-md
  emdExportFormat(), // feature: emd
  TEXT_FORMAT
];

let choice = null, plain = false, withoutHistory = false;
const runners = () => ({ json: () => exportModelJsonFile(), text: () => exportNotation(), ...Object.fromEntries(formats().filter(f => f.run).map(f => [f.key, f.run])) });
const view = () => exportSheet({ formats: formats(), last: choice, plain, literature: isLiterature(projectState()), withoutHistory });
const html = () => exportSheetPart(view());

// The taps in the sheet (main.js listens on the sheet's content, once)
export function exportSheetTap(e) {
  const t = e.target.closest('[data-export-action]');
  if (!t || !t.closest('[data-component="Export sheet"]')) return;
  const a = t.dataset.exportAction, key = t.dataset.key;
  if (a === 'choose') {
    choice = key; plain = false; remember(key);
    document.getElementById('boardSheetContent').innerHTML = html();
  } else if (a === 'option') plain = t.checked;
  else if (a === 'nohistory') withoutHistory = t.checked;
  else if (a === 'export') {
    const run = runners()[view().model.formats.find(f => f.on).key];
    hideAllSheets();
    run({ plain });
  } else {
    hideAllSheets();
    if (a === 'post') exportDraft();
    else if (a === 'history') exportModel({ history: !withoutHistory });
    else if (a === 'tool' && key === 'eventmodelers') exportForEventmodelers();
  }
}

export function openExportSheet() {
  ensureExportSheetStyles();
  choice = remembered();
  plain = false;
  withoutHistory = false;
  openBoardSheet(html());
}
