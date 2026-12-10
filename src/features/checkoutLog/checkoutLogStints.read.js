// ===========================================
// CHECKOUT LOG - Checkout Log Stints: the lines of "Who worked on this book", newest first. One line per stint: who (an agent's
// session, a person's device), when (out → in, or still out), what they changed (slices, scenarios, fields), and whether the book
// was taken over from or by someone. The server's log when there is one; else what this device has (writes grouped by time, and
// the loan that is open now). at: how many events the book has at the end of the stint's first action, where Replay opens
// (null when this device doesn't have that action).
// ===========================================

import { getEventStream } from '../../core/eventStore.js';
import { stintsFromEntries, stintsFromEvents, changesText, whenText, splitWho } from './checkoutLog.rules.js';

// The number of events (in the book as this device has it) up to the end of the action that began with event `firstId`
export function replayEnd(events, firstId) {
  const start = firstId ? events.findIndex(e => e.id === firstId) : -1;
  if (start < 0) return null;
  const batch = events[start].batch;
  let end = start + 1;
  while (batch && end < events.length && events[end].batch === batch) end++;
  return end;
}

const EARLIER = 'Earlier changes';

function lineOf(stint, events, tz, key) {
  const loan = stint.kind === 'loan';
  const state = loan ? (stint.ended === 'taken' ? 'taken' : stint.in ? 'in' : 'out') : 'own';
  const notes = [stint.takeOverFrom && `taken over from ${stint.takeOverFrom}`, stint.takenOverBy && `taken over by ${stint.takenOverBy}`].filter(Boolean);
  const { who, model } = splitWho(stint.who);
  return {
    key,
    who: who || (loan ? 'A device' : EARLIER),
    model,
    state,
    when: whenText(stint, tz),
    changes: stint.sinceOnly ? 'on loan now' : changesText(stint.changes),
    note: notes.join(' · '),
    at: replayEnd(events, stint.firstId)
  };
}

// entries: the server's log (null when it can't be had), events: this device's copy of the book, holder: who has it now (or null)
export function checkoutLogStints({ entries = null, events = getEventStream(), holder = null, tz = undefined } = {}) {
  const fromServer = Array.isArray(entries);
  const stints = fromServer ? stintsFromEntries(entries) : stintsFromEvents(events, holder);
  const rows = stints.map((s, i) => lineOf(s, events, tz, String(i))).reverse();
  return { source: fromServer ? 'server' : 'device', empty: rows.length === 0, rows };
}
