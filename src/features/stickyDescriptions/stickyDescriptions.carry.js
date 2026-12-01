// A sticky copied into another book (or a built book's adopted) keeps its description (see core/carriedEvents.js)
import { eventType } from './stickyDescriptions.rules.js';

export const carryStickyDescription = (el, id) => el.description ? [{ type: eventType, data: { elementId: id, description: el.description } }] : [];
