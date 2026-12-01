// ===========================================
// EVENT LOG - View (SV: View Event Log)
// ===========================================

import { eventLogEntries } from './eventLogEntries.read.js';
import { eventLogTitle } from './eventLogTitle.read.js';
import { eventLogItem, eventLogTitleLine } from './eventLog.parts.js';

// The panel's title line: "Events · ‹book name›"
export function renderEventLogTitle() {
  return eventLogTitleLine(eventLogTitle());
}

// Render event log list
export function renderEventLog() {
  const entries = eventLogEntries();
  if (entries.length === 0) {
    return '<div class="event-log-empty">No events yet</div>';
  }
  return entries.map(eventLogItem).join('');
}

// The list is drawn only while the panel is open (a big book's thousands of events were drawn on every render, shut away
// behind the panel): closed, it is left empty and marked stale; opening the panel draws it from the book as it is then.
export function renderEventLogList() {
  const panel = document.getElementById('eventLog'), list = document.getElementById('eventLogList');
  if (!panel || !list) return;
  if (!panel.classList.contains('open')) { if (list.innerHTML) list.innerHTML = ''; list.dataset.stale = '1'; return; }
  delete list.dataset.stale;
  list.innerHTML = renderEventLog();
}
