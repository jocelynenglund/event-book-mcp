// ===========================================
// EMD - From what was read to the clean model JSON (pure)
// toModel(parsed, name) → { model, skipped }: the book as the clean model JSON (the shape ☰ → Import of a model JSON builds), so an EMD
// import builds the way every other import does (one new book, saved once, Refined never set).
//
//   '# EMD: <name>'          → the book's name (else the file's)
//   WFL                      → a chapter, in the order the workflows first appear; a slice with no WFL → the chapter "Slices"
//   SLC with a COM           → a change slice (screen SCR, command COM, events EVT);  with a PRO → an automation (PRO, its COM, its EVT results)
//   SLC with an RMO, no COM  → a view slice (SCR, view RMO, events: its EVT and the ones an arrow EVT → RMO says it reads)
//   arrow EVT → PRO          → the automation's trigger;  arrow RMO → PRO → a view it reads
//   LBA lane (SVC)           → the chapter's context: the SVC of most of its events (several: the most common, and a note says so)
//   UBA lane (USR)           → "Used by <USR>." on the screen's description (Event Book has no named users)
//   Properties name = value  → the field names on the sticky; the values go on its description as "Example: name = value, …"
//                              (a sticky has no slot for an example value; a screen's properties are what it shows: its description)
// A slice is named by its command, view or processor.
// ===========================================

import { NOT_A_STICKY } from './emd.parse.rules.js';

export const MODEL_JSON_FORMAT = 'event-book-model';
const MAX_DESCRIPTION = 300;
const key = (prefix, name) => `${prefix}:${String(name).trim().toLowerCase()}`;
const clip = s => (s.length > MAX_DESCRIPTION ? `${s.slice(0, MAX_DESCRIPTION - 1)}…` : s);

export function toModel(parsed, fileName = '') {
  const skipped = [];
  const skip = (slice, line, kept) => skipped.push({ slice, line, kept });
  parsed.skipped.forEach(s => skipped.push({ ...s }));
  const workflowName = id => parsed.workflows.find(w => w.id === id)?.name || id;

  // What each property line says, found by slice, prefix and name
  const used = new Set();
  const propsOf = (slc, prefix, name) => {
    const hit = (parsed.props[slc] || []).find(p => p.prefix === prefix && p.name.toLowerCase() === String(name).toLowerCase());
    if (hit) used.add(hit);
    return hit || null;
  };
  const sticky = (slc, prefix, it, extra = {}) => {
    const p = propsOf(slc, prefix, it.name);
    const fields = [];
    (p?.pairs || []).forEach(x => { if (!fields.includes(x.name)) fields.push(x.name); });
    const example = (p?.pairs || []).filter(x => x.value !== '').map(x => `${x.name} = ${x.value}`).join(', ');
    return { name: it.name, ...(fields.length ? { fields } : {}), ...(example ? { description: clip(`Example: ${example}`) } : {}), ...extra, _raw: p?.raw };
  };
  const done = s => { const { _raw, ...rest } = s; return rest; };

  const slices = [];   // { column, chapterKey, kind, model slice, svcs: [names of the events' services] }
  parsed.columns.forEach(col => {
    const of = prefix => col.items.filter(i => i.prefix === prefix);
    const [scr, com, rmo, evt, pro] = ['SCR', 'COM', 'RMO', 'EVT', 'PRO'].map(of);
    if (!col.items.length) return;   // an empty column (what could not be read in it is already listed)
    const kind = pro.length ? 'automation' : com.length ? 'change' : rmo.length ? 'view' : null;
    if (!kind) { skip(col.id, col.items.map(i => `${i.prefix} ${i.name}`).join(', ').slice(0, 120), 'no COM, RMO or PRO to make a slice of'); return; }
    const one = (list, what, keepFirst = true) => list.slice(keepFirst ? 1 : 0).forEach(i => skip(col.id, `${i.prefix} ${i.name}`, `a slice has one ${what}; this one is not kept`));
    one(scr, 'screen'); one(pro, 'processor'); one(com, 'command');
    if (kind === 'view') one(rmo, 'read model');
    if (kind !== 'view') rmo.forEach(i => skip(col.id, `RMO ${i.name}`, `a ${kind === 'change' ? 'change' : 'automation'} slice has no read model; this one is not kept`));
    const screen = scr[0] ? (() => {
      const p = propsOf(col.id, 'SCR', scr[0].name);
      const used_ = [scr[0].lane && `Used by ${scr[0].lane}.`, p?.raw].filter(Boolean).join(' ');
      return { name: scr[0].name, ...(used_ ? { description: clip(used_) } : {}) };
    })() : null;
    const events = evt.map(e => done(sticky(col.id, 'EVT', e)));
    const slice = { name: '', kind, ...(screen ? { screen } : {}) };
    if (kind === 'change') { slice.name = com[0].name; slice.command = done(sticky(col.id, 'COM', com[0])); slice.events = events; }
    else if (kind === 'automation') {
      slice.name = pro[0].name;
      slice.processor = { name: pro[0].name };
      delete slice.screen;
      if (com[0]) slice.command = done(sticky(col.id, 'COM', com[0]));
      slice.events = events;
      if (scr[0]) skip(col.id, `SCR ${scr[0].name}`, 'an automation has no screen; this one is not kept');
    } else { slice.name = rmo[0].name; slice.view = done(sticky(col.id, 'RMO', rmo[0])); slice.events = events; }
    slices.push({ column: col, wfl: col.wfl, slice, svcs: evt.map(e => e.lane || e.owner).filter(Boolean) });
  });

  // Arrows: an event a view reads, the event that wakes an automation, a view an automation reads
  const sliceAt = slc => slices.find(s => s.column.id === slc);
  const fieldsOfEvent = (slc, name) => { const p = (parsed.props[slc] || []).find(x => x.prefix === 'EVT' && x.name.toLowerCase() === name.toLowerCase()); if (p) used.add(p); return p; };
  parsed.arrows.forEach(a => {
    if (a.from.prefix === 'EVT' && a.to.prefix === 'RMO') {
      const at = sliceAt(a.to.slc);
      if (!at) { skip(a.to.slc || '', a.text, 'no such slice for this arrow to end in'); return; }
      if (at.slice.kind !== 'view') { skip(a.to.slc, a.text, `${a.to.slc} is not a view slice: the event is not read there`); return; }
      if (!at.slice.events.some(e => e.name.toLowerCase() === a.from.name.toLowerCase())) {
        fieldsOfEvent(a.from.slc, a.from.name);
        at.slice.events.push(done(sticky(a.from.slc || a.to.slc, 'EVT', { name: a.from.name })));
        const svc = parsed.columns.find(c => c.id === a.from.slc)?.items.find(i => i.prefix === 'EVT' && i.name.toLowerCase() === a.from.name.toLowerCase());
        if (svc?.lane || svc?.owner) at.svcs.push(svc.lane || svc.owner);
      }
    } else if (a.from.prefix === 'EVT' && a.to.prefix === 'PRO') {
      const at = sliceAt(a.to.slc);
      if (at?.slice.processor) { at.slice.processor.trigger = at.slice.processor.trigger || a.from.name; }
      else skip(a.to.slc || '', a.text, 'no automation slice for this arrow to end in');
    } else if (a.from.prefix === 'RMO' && a.to.prefix === 'PRO') {
      const at = sliceAt(a.to.slc);
      if (at?.slice.processor) at.slice.processor.reads = [...(at.slice.processor.reads || []), a.from.name];
      else skip(a.to.slc || '', a.text, 'no automation slice for this arrow to end in');
    }
    // the other arrows (COM → EVT, SCR → COM, RMO → SCR…) are the order inside a slice, which the slice already has
  });
  // An automation's trigger is not one of its results
  slices.forEach(s => { const t = s.slice.processor?.trigger; if (t) s.slice.events = s.slice.events.filter(e => e.name.toLowerCase() !== t.toLowerCase()); });
  // Property lines that name nothing in the diagram
  Object.entries(parsed.props).forEach(([slc, list]) => list.forEach(p => { if (!used.has(p)) skip(slc, `${p.prefix} ${p.name}`, 'in Properties, but not in the diagram'); }));

  // Chapters, in the order their workflows first appear
  const chapters = [];
  slices.forEach(s => {
    const name = s.wfl ? workflowName(s.wfl) : 'Slices';
    let ch = chapters.find(c => c.key === (s.wfl || ''));
    if (!ch) chapters.push(ch = { key: s.wfl || '', name, slices: [], svcs: [] });
    ch.slices.push(s.slice);
    ch.svcs.push(...s.svcs);
  });
  chapters.forEach(ch => {
    const tally = new Map();
    ch.svcs.forEach(v => tally.set(v, (tally.get(v) || 0) + 1));
    if (!tally.size) return;
    const ranked = [...tally].sort((a, b) => b[1] - a[1]);
    ch.context = ranked[0][0];
    if (ranked.length > 1) skip('', `${ch.name}`, `events come from ${ranked.map(([v, n]) => `${v} (${n})`).join(', ')}: the chapter's context is ${ch.context}`);
  });
  return {
    model: { format: MODEL_JSON_FORMAT, version: 1, ...(parsed.title ? { name: parsed.title } : {}),
      chapters: chapters.map(ch => ({ name: ch.name, ...(ch.context ? { context: ch.context } : {}), slices: ch.slices })) },
    skipped
  };
}

export { NOT_A_STICKY };
