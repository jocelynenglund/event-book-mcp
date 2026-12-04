// ===========================================
// MAPPED EVENT LISTED - Command: List Mapped Event
// SC: List Mapped Event — a view's field mapped from an event (Map Field, Add Field Source) also puts that event in the view's slice (the
//     same event sticky, drawn in: SliceElementAdded at the end), unless the slice lists it already. It is part of the mapping's own action,
//     so one undo takes back both. Only a view (a read model in a See slice) does; a command's or an event's field adds nothing.
//     Clearing a mapping never takes the event out: that is the person's choice.
// Returns nothing; the mapping has been recorded already.
// ===========================================

import { addToSlice } from '../board/command.js';
import { missingSlices } from './mappedEventListed.rules.js';

export function listMappedEvent(state, viewId, eventId) {
  missingSlices(state, viewId, eventId).forEach(s => addToSlice(s.id, 'event', { elementId: eventId }));
}
