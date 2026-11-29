// PUBLIC LIBRARY - what a copy taken from the public library is called: "‹title› · from the public library · as of ‹date›".
// It is a book of your own from then on, never linked back. (feature: public-library)
import { dayText } from './publicLibraryShelf.read.js';

export function publicCopyName(title, publishedAt) {
  const when = dayText(publishedAt);
  return `${String(title || '').trim() || 'Untitled model'} · from the public library${when ? ` · as of ${when}` : ''}`;
}
