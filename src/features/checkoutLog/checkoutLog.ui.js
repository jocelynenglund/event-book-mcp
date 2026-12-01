// CHECKOUT LOG - the sheet "Who worked on this book" (feature: checkout-log): fetches the book's log from the library, composes
// the two parts from their views, and opens the history (Replay) at the stint that was tapped.

import { getCurrentModelId, getEventStream } from '../../core/eventStore.js';
import { account, isKept, holderOf, api, serverIdOfModel } from '../sync/client.js';
import { openBoardSheet } from '../board/sheets/shared.js';
import { hideAllSheets } from '../../ui/sheets.js';
import { showBoard } from '../../ui/feed.js';
import { openReplay } from '../replay/replay.js';
import { checkoutLogStints } from './checkoutLogStints.read.js';
import { checkoutLogNote } from './checkoutLogNote.read.js';
import { checkoutLogStintList, checkoutLogNoteLine } from './checkoutLog.parts.js';
import { ensureCheckoutLogStyles } from './checkoutLog.styles.js';

// The book's log from the library: { entries, status }. An older server has no such call (404 without an answer): status 'old'.
export async function loadCheckoutLog(id) {
  if (!isKept(id) || !account()) return { entries: null, status: 'local' };
  try {
    const r = await api('GET', `/models/${encodeURIComponent(serverIdOfModel(id))}/checkout-log`);
    return Array.isArray(r?.entries) ? { entries: r.entries, status: 'ready' } : { entries: null, status: 'old' };
  } catch (e) {
    return { entries: null, status: e.status === 0 ? 'offline' : e.status === 429 ? 'busy' : 'old' };
  }
}

function body(id, { entries, status }) {
  const log = checkoutLogStints({ entries, events: getEventStream(), holder: holderOf(id) });
  return `${checkoutLogNoteLine(checkoutLogNote({ status }))}${checkoutLogStintList(log)}`;
}

// ⋮ → Who worked on this book: the sheet opens at once with what this device has, then the library's log replaces it
export async function openCheckoutLog() {
  ensureCheckoutLogStyles();
  const id = getCurrentModelId();
  const sheet = inner => `<div class="sheet-title">Who worked on this book</div><div id="checkoutLogBody">${inner}</div>`;
  const first = !isKept(id) || !account() ? { entries: null, status: 'local' } : { entries: null, status: 'loading' };
  openBoardSheet(sheet(body(id, first)));
  if (first.status === 'local') return;
  const loaded = await loadCheckoutLog(id);
  const holder = document.getElementById('checkoutLogBody');
  if (holder && getCurrentModelId() === id) holder.innerHTML = body(id, loaded);
}

document.addEventListener('click', e => {
  const t = e.target.closest?.('[data-checkout-log-at]');
  if (!t) return;
  const at = Number(t.dataset.checkoutLogAt);
  hideAllSheets();
  setTimeout(() => { showBoard(); openReplay(at); }, 150);
});

ensureCheckoutLogStyles();   // the menu's link is drawn before the sheet opens
