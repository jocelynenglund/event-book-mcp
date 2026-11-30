// ===========================================
// SCREEN PICTURES - The sheets and taps (a screen's ⋮ → Add a picture… / Replace picture… / Remove picture; a tap on a small picture)
// It draws from Picture Sheet and Picture Viewer and reads nothing of the book itself; the commands are in screenPictures.command.js.
// A small picture anywhere (the Board, the Outline, the Slice page) carries data-picture-open: one tap handler here opens it large, in a
// book that is only read too. Paste works while the picture sheet is open.
// ===========================================

import { hideAllSheets } from '../../ui/sheets.js';
import { showToast } from '../../ui/toast.js';
import { render } from '../../ui/feed.js';
import { getCurrentModelId } from '../../core/eventStore.js';
import { toastWithUndo } from '../undo/command.js';
import { openBoardSheet } from '../board/sheets/shared.js';
import { getCurrentMenuElementId } from '../elementMenu/sheet.js';
import { isReadOnly } from '../readOnly/sheet.js';
import { account, isKept, kept } from '../sync/client.js';
import { fetchPublicStatus } from '../publicLibrary/client.js'; // feature: public-library
import { pictureSheetNow } from './pictureSheet.read.js';
import { pictureViewerNow } from './pictureViewer.read.js';
import { pictureSheetPart, pictureViewerPart } from './screenPictures.parts.js';
import { attachScreenshot, removeScreenshot } from './screenPictures.command.js';
import { pictureFromFile } from './screenPictures.image.js';

let target = null;          // the screen the open sheet is for
let inLibrary = false;     // the open book is in the public library (found out once the sheet is open)

const drawSheet = () => { const view = target && pictureSheetNow(target, { public: inLibrary }); if (view) openBoardSheet(pictureSheetPart(view)); return !!view; };

// Is this book in the public library? Asked of the server for a kept book of a signed-in account; any trouble says no
async function checkPublic(elementId) {
  inLibrary = false;
  const id = getCurrentModelId();
  if (!account() || !isKept(id)) return;
  try {
    const answer = await fetchPublicStatus(kept()[id]?.serverId || id);
    if (answer?.published && target === elementId) { inLibrary = true; if (document.querySelector('[data-component="Picture sheet"]')) drawSheet(); }
  } catch (e) { /* no note then */ }
}

export function openPictureSheet(elementId) {
  target = elementId;
  hideAllSheets();
  setTimeout(() => { if (drawSheet()) checkPublic(elementId); else showToast('Only a screen can carry a picture'); }, 150);
}

export function openPictureViewer(elementId) {
  const view = pictureViewerNow(elementId, { editable: !isReadOnly() });
  if (!view) { showToast('That picture is gone'); return; }
  openBoardSheet(pictureViewerPart(view));
}

// The ⋮ menu's options (EventPad.menuPicture, EventPad.menuRemovePicture)
export const menuPicture = () => openPictureSheet(getCurrentMenuElementId());
export function menuRemovePicture() { hideAllSheets(); removeIt(getCurrentMenuElementId()); }

function removeIt(elementId) {
  const refused = removeScreenshot(elementId);
  if (refused) { showToast(refused); return; }
  render();
  toastWithUndo('Picture removed');
}

// A file (chosen, photographed, pasted) becomes the picture of the open sheet's screen
async function attach(file) {
  const elementId = target;
  if (!elementId) return;
  showToast('Making it small…');
  const made = await pictureFromFile(file);
  if (made.refused) { showToast(made.refused); return; }
  const refused = attachScreenshot(elementId, made);
  if (refused) { showToast(refused); return; }
  hideAllSheets();
  render();
  toastWithUndo(inLibrary ? 'Picture added · the public copy leaves it out' : 'Picture added');
}

async function pasteFromClipboard() {
  try {
    for (const item of await navigator.clipboard.read()) {
      const type = item.types.find(t => t.startsWith('image/'));
      if (type) { await attach(new File([await item.getType(type)], 'pasted', { type })); return; }
    }
    showToast('Copy a picture first, then paste');
  } catch (e) { showToast('Paste with Ctrl+V (or ⌘V) while this sheet is open'); }
}

// Taps in the board sheet that belong to this feature; true when handled
export function onSheetAction(a, t) {
  if (a === 'picture-choose') document.getElementById('spxFile')?.click();
  else if (a === 'picture-camera') document.getElementById('spxCamera')?.click();
  else if (a === 'picture-paste') pasteFromClipboard();
  else if (a === 'picture-view') openPictureViewer(t.dataset.el);
  else if (a === 'picture-replace') openPictureSheet(t.dataset.el);
  else if (a === 'picture-remove') { hideAllSheets(); removeIt(t.dataset.el); }
  else return false;
  return true;
}

// A small picture opens large (before the sticky or row it sits in treats the tap as its own)
document.addEventListener('click', e => {
  const t = e.target.closest?.('[data-picture-open]');
  if (!t) return;
  e.preventDefault();
  e.stopPropagation();
  openPictureViewer(t.dataset.pictureOpen);
}, true);
document.addEventListener('keydown', e => {
  const t = e.target.closest?.('[data-picture-open]');
  if (t && e.target === t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); openPictureViewer(t.dataset.pictureOpen); }
}, true);

// A file picked in the sheet, or a picture pasted while it is open
document.addEventListener('change', e => {
  const input = e.target;
  if (input?.id !== 'spxFile' && input?.id !== 'spxCamera') return;
  const file = input.files?.[0];
  input.value = '';
  if (file) attach(file);
});
document.addEventListener('paste', e => {
  if (!document.querySelector('[data-component="Picture sheet"]')) return;
  const file = [...(e.clipboardData?.files || [])].find(f => f.type.startsWith('image/'));
  if (file) { e.preventDefault(); attach(file); }
});
