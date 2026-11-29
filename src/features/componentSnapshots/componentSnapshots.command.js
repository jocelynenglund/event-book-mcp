// ===========================================
// COMPONENT SNAPSHOTS - Commands (on the open build book). Returns null when it recorded its event, else why it was refused.
// ===========================================

import { appendEvent, getEventStream } from '../../core/eventStore.js';
import { recordComponentSnapshot as decide } from './componentSnapshots.rules.js';

// SC: Record Component Snapshot — { app, component, view, screen, html, edition, commit }
export const recordComponentSnapshot = input => {
  const r = decide(getEventStream(), input);
  return r.refused || (appendEvent(r.event.type, r.event.data) ? null : 'Read only');
};
