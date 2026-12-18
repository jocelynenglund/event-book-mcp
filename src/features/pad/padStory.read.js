// ===========================================
// PAD - Story (SV: Pad Story)
// Read the story: the event notes in timeline order (padPlot.rules.js: by x, ties by y) as numbered lines: the selected ones when two or more events are
// selected (one part of the story), else all of them (one selected note, e.g. the one a tap on a story line selected, is not a part of the story),
// "1. Order placed", "2. then Payment taken": each note's first line as typed; an event another system records ("(external)") says so.
// -> { empty, lines: [{ noteId, number, then, name, external, text }] }; `empty` is what to say when there is nothing to read.
// ===========================================

import { eventNotes } from './padPlot.rules.js';
import { externalName } from './padNote.rules.js';

export function padStory(state, { selection = [] } = {}) {
  const pad = state.pad || { notes: {}, frames: {} };
  const part = eventNotes(pad, selection);
  const narrowed = selection.length > 0 && part.length >= 2;
  const lines = (narrowed ? part : eventNotes(pad)).map((n, i) => {
    const { external, name } = externalName(String(n.text ?? '').split(/\r?\n/).map(l => l.trim()).find(Boolean) || '');
    const shown = name || 'Event without a name';
    return { noteId: n.id, number: i + 1, then: i > 0, name: shown, external, text: `${i + 1}. ${i > 0 ? 'then ' : ''}${shown}${external ? ' (external)' : ''}` };
  });
  return { empty: lines.length ? '' : 'No events yet: add orange notes for what happens', lines };
}
