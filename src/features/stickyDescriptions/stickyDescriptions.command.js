// ===========================================
// STICKY DESCRIPTIONS - Command: Describe Sticky
// SC: Describe Sticky — an event, command, read model, automation or screen gets a short description of its own (the same words
//     whichever slice it is seen in), or loses it when the words are empty. One event, so one undo step.
// Refused (returns why, records nothing): a sticky that is gone, a kind that takes none, more than 300 characters, words it already has.
// ===========================================

import { appendEvent } from '../../core/eventStore.js';
import { projectState } from '../../core/projections.js';
import { findByName } from '../outline/command.js';
import { decideDescribe, eventType } from './stickyDescriptions.rules.js';

// → null when it is recorded, else why not
export function describeSticky(elementId, text) {
  const d = decideDescribe(projectState(), elementId, text);
  if (!d.data) return d.refused;
  appendEvent(eventType, d.data);
  return null;
}

// What an import puts on the stickies it made: [{ type, name, description }] → each sticky of the new book by its type and name
// (a sticky that already has words keeps them); words that are refused (too long…) come back as lines
export function putDescriptions(items = []) {
  const problems = [];
  items.filter(i => i?.description).forEach(({ type, name, description }) => {
    const el = findByName(type, name, projectState());
    if (!el || el.description) return;
    const why = describeSticky(el.id, description);
    if (why) problems.push(`${name}: ${why}`);
  });
  return problems;
}
