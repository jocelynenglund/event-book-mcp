// SLICE CONNECTIONS - Connections Focus Chip (SV): the small chip at the top while a slice's connections are held (touch: ⋮ → Show
// connections), saying whose they are. held: the slice id held, or null. -> { shown, sliceId, name, text }
import { sliceTitle } from '../../core/projections.js';

export function connectionsFocusChip(book, held) {
  const slice = held && book.slices[held];
  if (!slice) return { shown: false, sliceId: null, name: '', text: '' };
  const name = sliceTitle(slice, book);
  return { shown: true, sliceId: slice.id, name, text: `Showing connections of ${name}` };
}
