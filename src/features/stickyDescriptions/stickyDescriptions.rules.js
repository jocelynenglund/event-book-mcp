// STICKY DESCRIPTIONS - Shared pure rules
// A sticky (an event, a command, a read model, an automation or a screen) may carry a short description of its own, like a slice's:
// what it means, in a line or two. At most 300 characters, trimmed; an empty one clears it; the newest one wins.
import { StickyDescriptionEvents as E } from './stickyDescriptions.events.js';

export const MAX_LENGTH = 300;
export const DESCRIBABLE = ['event', 'command', 'readModel', 'processor', 'screen'];

// The text as it is kept: line ends made plain, each line and the whole trimmed
export const tidy = text => String(text ?? '').replace(/\r\n?/g, '\n').split('\n').map(l => l.trim()).join('\n').trim();

// Describe Sticky (pure): the book as projected, the sticky and the words → { data } (the StickyDescribed to record), or { refused, unchanged? }
export function decideDescribe(state, elementId, text) {
  const el = state.elements[elementId];
  if (!el) return { refused: 'No such sticky' };
  if (!DESCRIBABLE.includes(el.type)) return { refused: `A ${el.type} can't carry a description` };
  const description = tidy(text);
  if (description.length > MAX_LENGTH) return { refused: `Too long: ${description.length} characters, at most ${MAX_LENGTH}` };
  if (description === (el.description || '')) return { refused: description ? 'It already says that' : 'It has no description to clear', unchanged: true };
  return { data: { elementId, description } };
}

export const eventType = E.StickyDescribed;

// Lines added below what a sticky already says (a line it has already is not added twice; its words stay as they are)
// -> { description } (the whole text to record), { refused } (it would not fit), or {} (nothing to add). Pure.
export function decideAppendLines(state, elementId, lines) {
  const el = state.elements[elementId];
  const have = (el?.description || '').split('\n');
  const added = [...new Set(lines)].filter(l => l && !have.includes(l));
  if (!added.length) return {};
  const d = decideDescribe(state, elementId, [el.description, ...added].filter(Boolean).join('\n'));
  return d.data ? { description: d.data.description } : { refused: d.refused };
}
