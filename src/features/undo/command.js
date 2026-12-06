// ===========================================
// UNDO - Command
// ===========================================

import { popBatch, canUndo, clearEvents, getCurrentModelId, canEditCurrent } from '../../core/eventStore.js';
import { undoBatch } from '../sync/client.js';
import { showToast } from '../../ui/toast.js';
import { undoRestore } from '../replayRestore/replayRestore.command.js'; // feature: replay-restore
import { render } from '../../ui/feed.js';

export function undo() {
  if (!canEditCurrent()) { showToast('Read-only here: check it out to edit'); return; }
  if (undoRestore()) { render(); showToast('Brought back'); return; } // feature: replay-restore
  const popped = popBatch();
  if (popped.length) {
    undoBatch(getCurrentModelId(), popped[0].batch, popped.map(e => e.id));
    render();
    showToast('Undone');
  } else showToast('Nothing more to undo');   // the book itself (what it arrived with) is not an action to take back
}

// A destructive action happens straight away, with a way back
// With nothing of this book's own to take back (a read-only look, a book that has only what it arrived with), it only says so
export function toastWithUndo(message) {
  if (!canEditCurrent() || !canUndo()) { showToast(message); return; }
  showToast(message, { action: 'Undo', onAction: undo });
}

export function clearAll() {
  if (!canEditCurrent()) { showToast('Read-only here: check it out to edit'); return; }
  if (!confirm('Clear all events?')) return;
  
  const count = clearEvents();
  render();
  showToast(`Cleared ${count} events`);
}
