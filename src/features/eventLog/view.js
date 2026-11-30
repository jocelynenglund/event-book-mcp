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
