// ===========================================
// EVENT LOG - Event Log Title: whose events the panel shows, the open book's name ("Untitled model" when it has none)
// ===========================================

import { projectState } from '../../core/projections.js';

export function eventLogTitle(events) {
  return (events ? projectState(events) : projectState()).modelName || 'Untitled model';
}
