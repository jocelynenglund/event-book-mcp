// ===========================================
// SUPERSEDE - Commands (on the open build book). Each returns null when it recorded its event, else why it was refused.
// ===========================================

import { appendEvent, getEventStream, getCurrentModelId } from '../../core/eventStore.js';
import { markSuperseded as decide, supersedeFromFolder as decideFolder } from './supersede.rules.js';

const record = r => r.refused || (appendEvent(r.event.type, r.event.data) ? null : 'Read only');

// SC: Mark Superseded — { bookId (the open book), successors: [build book names], reason (optional), by }
export const markSuperseded = ({ bookId = getCurrentModelId(), successors, reason = '', by = null } = {}) => record(decide(getEventStream(), { bookId, successors, reason, by }));

// SC: Mark Superseded, by the nightly round — { app, hasBuild, supersededBy }
export const supersedeFolder = folder => record(decideFolder(getEventStream(), folder));
