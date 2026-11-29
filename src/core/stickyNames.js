// ===========================================
// CORE - Sticky names: when two names are one sticky
// A book never keeps two stickies of one type and one name. Whatever makes a sticky by name (a scenario's Given, a plan step, an
// outline form, a Pad note, Make chapter) first looks for the book's own with these rules, and only makes a new one when
// there is none: type and name, ignoring case and spaces, and (for an event) a trailing "(external)" marker, which says whose
// event it is and not which one (the same matcher as an automation's trigger, automate/command.js eventForTrigger).
// ===========================================

export const squeeze = n => String(n ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
export const unmarked = n => squeeze(n).replace(/\s*\(\s*external\s*\)$/, '');

// The name as a key: events lose their "(external)" marker, every type loses case and extra spaces
export const stickyKey = (type, name) => (type === 'event' ? unmarked(name) : squeeze(name));

// Is this name one with a trailing "(external)" marker ("Payment Received (external)")?
export const hasExternalMark = name => unmarked(name) !== squeeze(name);
// The name without the marker, as it was written
export const withoutExternalMark = name => String(name ?? '').trim().replace(/\s*\(\s*external\s*\)$/i, '').trim();

// The book's sticky of this type and name, if it has one: the exact name (any case, spaces squeezed) first, else, for an
// event, the one that differs only by the marker. A deleted sticky is not in state.elements.
export function findSticky(type, name, state) {
  const key = squeeze(name);
  if (!key) return null;
  const all = Object.values(state.elements).filter(e => e.type === type);
  return all.find(e => squeeze(e.name) === key) || (type === 'event' ? all.find(e => unmarked(e.name) === unmarked(name)) : null) || null;
}
