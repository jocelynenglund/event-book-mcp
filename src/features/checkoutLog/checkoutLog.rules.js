// CHECKOUT LOG - the rules (feature: checkout-log), pure: how the server's log entries (and, without them, a device's own
// events) fall into stints, and how a stint reads. No store, no page.
//
// An entry from GET /models/{id}/checkout-log: { kind: 'batch' | 'out' | 'in' | 'take', at, deviceId, device, label, session,
// from, count, types: { <event type>: n }, firstId, firstBatch, fromDevice }. A stint is one person's or agent's time on the book:
//   loan    from a check out (or take over) to the check in, with the writes made in it (still out when there is no check in)
//   own     writes that were made without a loan (a person's own device, comments), consecutive ones by the same label + session
//   earlier writes from before the log knew who made them

export const SLICE_TYPES = ['SliceCreated'];
export const SCENARIO_TYPES = ['ScenarioAdded'];
export const FIELD_TYPES = ['PropertyAdded'];

export const LATER_NOTE = 'Agents and sessions show after the next server update';

const n = x => Number(x) || 0;

// { slices, scenarios, fields, total, other } from a map of event type → count
export function changesOf(types, total = null) {
  const sum = list => list.reduce((a, t) => a + n(types?.[t]), 0);
  const all = total ?? Object.values(types || {}).reduce((a, c) => a + n(c), 0);
  const slices = sum(SLICE_TYPES), scenarios = sum(SCENARIO_TYPES), fields = sum(FIELD_TYPES);
  return { slices, scenarios, fields, total: all, other: Math.max(0, all - slices - scenarios - fields) };
}

export const addChanges = (a, b) => ({ slices: a.slices + b.slices, scenarios: a.scenarios + b.scenarios, fields: a.fields + b.fields, total: a.total + b.total, other: a.other + b.other });
export const noChanges = () => ({ slices: 0, scenarios: 0, fields: 0, total: 0, other: 0 });

const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;

// "2 slices · 5 scenarios · 12 fields · 3 other changes"; "no changes" when there were none
export function changesText(c) {
  const parts = [c.slices && plural(c.slices, 'slice', 'slices'), c.scenarios && plural(c.scenarios, 'scenario', 'scenarios'), c.fields && plural(c.fields, 'field', 'fields')].filter(Boolean);
  if (c.other) parts.push(parts.length ? plural(c.other, 'other change', 'other changes') : plural(c.other, 'change', 'changes'));
  return parts.length ? parts.join(' · ') : 'no changes';
}

// A stint's name: the label the client gave for itself, else the device it came from
export const whoOf = e => e.label || e.device || null;

// An agent's label is "ItsyBOT · <session name> · <model>" (the MCP builds it from introduce {model, name}): the line shows
// "ItsyBOT · <session name>" and the model apart, in small print. A label with fewer parts (no name, or no model; "ItsyBOT ·
// x" can't say which it is) and a person's device name stay as they are, with no model.
export function splitWho(label) {
  const parts = String(label || '').split(' · ').map(x => x.trim());
  if (parts[0] === 'ItsyBOT' && parts.length >= 3 && parts[1] && parts[2]) return { who: `${parts[0]} · ${parts[1]}`, model: parts.slice(2).join(' · ') };
  return { who: label || null, model: '' };
}

// Stints from the server's entries, oldest first
export function stintsFromEntries(entries) {
  const stints = [];
  let loan = null;      // the open loan stint
  let own = null;       // the open own / earlier stint (consecutive writes outside a loan)
  const open = (kind, e, extra = {}) => ({
    kind, who: whoOf(e), session: e.session || null, deviceId: e.deviceId || null, out: e.at, in: null, ended: null, changes: noChanges(), takeOverFrom: null, takenOverBy: null,
    firstId: null, firstBatch: null, ...extra
  });
  const close = (stint, at, how = 'in') => { if (stint && !stint.in) { stint.in = at; stint.ended = how; } };

  for (const e of entries || []) {
    if (e.kind === 'out' || e.kind === 'take') {
      own = null;
      if (loan) { close(loan, e.at, e.kind === 'take' ? 'taken' : 'replaced'); if (e.kind === 'take') loan.takenOverBy = whoOf(e); }
      loan = open('loan', e, e.kind === 'take' ? { takeOverFrom: e.fromDevice || null } : {});
      stints.push(loan);
    } else if (e.kind === 'in') {
      own = null;
      if (loan) { loan.in = e.at; loan.ended = 'in'; loan = null; }
    } else if (e.kind === 'batch') {
      const mine = loan && (!e.deviceId || !loan.deviceId || e.deviceId === loan.deviceId);
      const target = mine ? loan : null;
      const c = changesOf(e.types, e.count);
      if (target) {
        target.changes = addChanges(target.changes, c);
        target.lastAt = e.at;
        if (!target.firstId) { target.firstId = e.firstId || null; target.firstBatch = e.firstBatch || null; }
        continue;
      }
      const kind = whoOf(e) ? 'own' : 'earlier';
      const same = own && own.kind === kind && own.who === whoOf(e) && own.session === (e.session || null) && own.deviceId === (e.deviceId || null);
      if (!same) { own = open(kind, e, { who: whoOf(e) }); own.out = e.at; stints.push(own); }
      own.changes = addChanges(own.changes, c);
      own.in = e.at;
      own.ended = 'own';
      if (!own.firstId) { own.firstId = e.firstId || null; own.firstBatch = e.firstBatch || null; }
    }
  }
  return stints;
}

// Without the server's log (an older server, offline, a book only on this device): the writes this device has, grouped by
// the time between them, and the loan the server's holder says is open. Nobody is named for the writes: that is what the log adds.
export const GAP_MS = 30 * 60 * 1000;
export function stintsFromEvents(events, holder = null) {
  const stints = [];
  let last = null;
  for (const e of events || []) {
    const at = Date.parse(e.timestamp);
    if (Number.isNaN(at)) continue;
    if (!last || at - last.lastMs > GAP_MS) {
      last = { kind: 'earlier', who: null, session: null, deviceId: null, out: e.timestamp, in: e.timestamp, ended: 'own', changes: noChanges(), takeOverFrom: null, takenOverBy: null, firstId: e.id || null, firstBatch: e.batch || null, lastMs: at };
      stints.push(last);
    }
    last.changes = addChanges(last.changes, changesOf({ [e.type]: 1 }, 1));
    last.in = e.timestamp;
    last.lastMs = at;
  }
  if (holder) stints.push({ kind: 'loan', who: holder.label || holder.deviceName || null, session: null, deviceId: holder.deviceId || null, out: holder.since || null, in: null, ended: null,
    changes: noChanges(), takeOverFrom: null, takenOverBy: null, firstId: null, firstBatch: null, sinceOnly: true });
  return stints;
}

// The time of a stint: "12 Nov 10:31 → 11:05", "12 Nov 10:31 → still out", "12 Nov 10:31 → 13 Nov 09:02" (another day).
// tz: a time zone name for the times (tests); the device's own by default.
export function whenText(stint, tz) {
  const opts = (day) => ({ ...(day ? { day: 'numeric', month: 'short' } : {}), hour: '2-digit', minute: '2-digit', hour12: false, ...(tz ? { timeZone: tz } : {}) });
  const fmt = (iso, day) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-GB', opts(day)); };
  const dayKey = iso => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', tz ? { timeZone: tz } : undefined); };
  if (!stint.out) return stint.in ? fmt(stint.in, true) : '';
  const from = fmt(stint.out, true);
  if (stint.kind === 'loan' && !stint.in) return `${from} → still out`;
  if (!stint.in || stint.in === stint.out) return from;
  return `${from} → ${fmt(stint.in, dayKey(stint.in) !== dayKey(stint.out))}`;
}
