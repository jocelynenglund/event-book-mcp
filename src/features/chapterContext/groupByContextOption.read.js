// ===========================================
// CHAPTER CONTEXT - Group By Context Option (SV): the Outline's "Group by context" switch (a device's own choice, handed in as `on`).
// Offered once at least one chapter is in a context. -> { key: 'group-by-context', on, label } or null.
// ===========================================

import { contextsOf } from './chapterContext.rules.js';

export function groupByContextOption(state, { on = false } = {}) {
  if (!contextsOf(state).length) return null;
  return { key: 'group-by-context', on: !!on, label: on ? '✓ Group by context' : 'Group by context' };
}
