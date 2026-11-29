// ===========================================
// SNAPSHOT - Commands
// SC: Take Snapshot — a model's events folded into one ModelSnapshot event: the
// model as it stands, without the history of building it. Share links send this,
// and Export without history saves it. Undoing the snapshot itself undoes the import.
// ===========================================

import { EventTypes } from '../../core/eventStore.js';
import { projectState } from '../../core/projections.js';
import { SNAPSHOT_KEYS } from './keys.js';

const KEEP = SNAPSHOT_KEYS;

export function snapshotEvents(events) {
  const state = projectState(events);
  const kept = Object.fromEntries(KEEP.map(k => [k, state[k]]));
  // Automations inferred from older models are inferred again; don't freeze them in
  kept.slices = Object.fromEntries(Object.entries(state.slices).filter(([id]) => !id.startsWith('au_inferred_')));
  // A published edition's freezing is its own life; the draft number and the latest build come along
  kept.edition = { draft: state.edition?.draft ?? 1, lastBuild: state.edition?.lastBuild ?? null };
  // A field's mapping remembers which source a legacy FieldMapped wrote (the next one replaces it): not enumerable in the state, so said here
  kept.elements = Object.fromEntries(Object.entries(state.elements).map(([id, el]) => [id, !el.mappings ? el : { ...el, mappings: Object.fromEntries(Object.entries(el.mappings).map(([k, m]) => [k, { ...m, legacy: m.legacy ?? null }])) }]));
  return snapshotOf(kept, events.length);
}

// A ModelSnapshot event for state already worked out (a share link's scoped book)
export function snapshotOf(kept, eventCount) {
  const now = new Date();
  return [{
    id: 'evt_' + now.getTime() + '_snap',
    type: EventTypes.ModelSnapshot,
    data: { state: kept, events: eventCount },
    batch: 'b_snap_' + now.getTime().toString(36),
    timestamp: now.toISOString()
  }];
}
