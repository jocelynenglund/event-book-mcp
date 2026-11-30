// ===========================================
// EVENT LOG - Event Log Title: whose events the panel shows, the open book's name ("Untitled model" when it has none)
// ===========================================

import { getEventStream } from '../../core/eventStore.js';
import { projectState } from '../../core/projections.js';

export function eventLogTitle(events = getEventStream()) {
  return projectState(events).modelName || 'Untitled model';
}
