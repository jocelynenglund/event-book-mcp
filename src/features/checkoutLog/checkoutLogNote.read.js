// ===========================================
// CHECKOUT LOG - Checkout Log Note: the line above the log that says what it can't show yet: the server hasn't learned to record who
// wrote (an agent or a session shows after its next update), the device is offline, the book is only here, or the log is loading.
// -> { state: 'none' | 'loading' | 'later' | 'offline' | 'busy' | 'local', text }
// ===========================================

import { LATER_NOTE } from './checkoutLog.rules.js';

const NOTES = {
  loading: 'Fetching the log from the library…',
  later: LATER_NOTE,
  offline: 'Offline: showing the changes this device has',
  busy: 'The library is building this log: try again in a few seconds',
  local: 'This book is only on this device, so there are no loans yet'
};

// status: 'ready' | 'loading' | 'old' | 'offline' | 'busy' | 'local'
export function checkoutLogNote({ status = 'ready' } = {}) {
  const state = status === 'old' ? 'later' : status === 'ready' ? 'none' : status;
  return { state, text: NOTES[state] || '' };
}
