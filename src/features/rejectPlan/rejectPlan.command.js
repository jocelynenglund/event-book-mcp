// ===========================================
// REJECT PLAN - Commands (on the open plan). Each returns null when it recorded its event, else why it was refused.
// ===========================================

import { appendEvent, getEventStream } from '../../core/eventStore.js';
import { rejectPlan as decideReject, reopenPlan as decideReopen } from './rejectPlan.rules.js';

const record = r => r.refused || (appendEvent(r.event.type, r.event.data) ? null : 'Read only');

// SC: Reject Plan — { reason (optional), by }
export const rejectPlan = ({ reason = '', by = null } = {}) => record(decideReject(getEventStream(), { reason, by }));

// SC: Reopen Plan — { by }
export const reopenPlan = ({ by = null } = {}) => record(decideReopen(getEventStream(), { by }));
