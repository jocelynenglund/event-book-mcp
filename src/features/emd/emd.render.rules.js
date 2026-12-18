// ===========================================
// EMD - Writing a book as an EMD file (pure: the clean model JSON in, the file's text out)
// render(model) → { fileName, text, leftOut: [lines] }
//   chapter → WFL;  slice → an SLC<chapter>.<n> column;  screen / command / read model / events / processor → SCR / COM / RMO / EVT / PRO
//   chapter context → the SVC (the LBA row's name); a screen described "Used by <name>." (what an EMD import writes) → that USR's UBA row;  a view's events → "Arrows between SLCs" (EVT → RMO) from the slice that records them;
//   an automation's trigger → EVT → PRO, the views it reads → RMO → PRO
//   fields → Properties: "name = value" with the value from the sticky's first scenario that has one (else from its "Example:" description),
//   else just the name.
// What EMD has no place for is counted and named on one closing HTML comment line (readers of markdown do not show it):
//   <!-- Not in EMD: 2 Given/When/Then scenarios (EMD has no place for them); … -->
// and is also in `leftOut` ([] when nothing was left out). A book has no named users otherwise: the upper lane is just "UBA".
// ===========================================

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const fieldName = f => String(f).replace(/^\?/, '').split(/[:\[({*?]/)[0].trim();
const hasType = f => /^\??[^:\[({*?]+:\s*\S/.test(String(f)) && !/^</.test(f);
const cell = names => names.join(', ');

// Example values of one sticky: from the first scenario that has any, else from "Example: a = 1, b = 2" in its description
function examplesFor(slice, sticky, role) {
  for (const x of slice.scenarios || []) {
    let v;
    if (role === 'command') v = x.when?.values;
    else if (role === 'event') v = x.then?.event === sticky.name ? x.then.values : (x.given || []).find(g => g.event === sticky.name)?.values;
    else if (role === 'view') v = x.then?.values || x.then?.rows?.[0];
    if (v && Object.keys(v).length) return v;
  }
  const m = /^Example:\s*(.*)$/m.exec(sticky.description || '');
  if (!m) return {};
  return Object.fromEntries(m[1].split(/,\s*(?=[\w.-]+\s*=)/).map(p => { const i = p.indexOf('='); return [p.slice(0, i).trim(), p.slice(i + 1).trim()]; }).filter(([k]) => k));
}

const propLine = (prefix, sticky, owner, values) => {
  const names = [...new Set((sticky.fields || []).filter(f => !/^</.test(f)).map(fieldName).filter(Boolean))];
  if (!names.length) return null;
  return `- ${prefix} ${sticky.name}${owner ? ` (${owner})` : ''}: ${names.map(n => (values[n] !== undefined && values[n] !== '' ? `${n} = ${values[n]}` : n)).join(', ')}`;
};

export function render(model) {
  const chapters = (model.chapters || []).filter(ch => (ch.slices || []).length);
  const columns = [];   // { id, chapter, slice, n }
  chapters.forEach((ch, w) => ch.slices.forEach((slice, n) => columns.push({ id: `SLC${w + 1}.${n + 1}`, wfl: `WFL${w + 1}`, chapter: ch, slice, first: n === 0, last: n === ch.slices.length - 1 })));
  const leftOut = [];

  // Where an event is recorded: the nearest earlier slice that is not a view, else any slice that is not a view
  const recorder = (name, before) => {
    const at = columns.indexOf(before);
    const recordsIt = c => c.slice.kind !== 'view' && (c.slice.events || []).some(e => e.name === name) && !(c.slice.processor && c.slice.processor.trigger === name);
    return [...columns.slice(0, at).reverse(), ...columns.slice(at + 1)].find(recordsIt) || null;
  };
  const viewOf = name => columns.find(c => c.slice.kind === 'view' && c.slice.view?.name === name);

  const arrows = [];
  const lba = new Map();   // lane label → { column id → names }
  const addLba = (lane, id, name) => { if (!lba.has(lane)) lba.set(lane, {}); (lba.get(lane)[id] ||= []).push(name); };
  const upper = new Map(), middle = {};   // upper: lane label → { column id → names }
  const addUpper = (lane, id, name) => { if (!upper.has(lane)) upper.set(lane, {}); (upper.get(lane)[id] ||= []).push(name); };
  const usrOf = st => (/^Used by ([^.]+)\./.exec(st.description || '') || [])[1]?.trim() || '';
  const props = [];
  let described = 0, typed = 0, scenarios = 0, notes = 0, refined = 0, triggers = 0, reads = 0;

  columns.forEach(c => {
    const s = c.slice, ctx = c.chapter.context || '';
    const lane = ctx ? `LBA: ${ctx}` : 'LBA';
    const lines = [];
    const sticky = (prefix, st, owner, role) => {
      if (!st?.name) return;
      const p = propLine(prefix, st, owner, examplesFor(s, st, role));
      if (p) lines.push(p);
      typed += (st.fields || []).filter(hasType).length;
      if (st.description && !/^Example:/.test(st.description) && st.description.replace(/^Used by [^.]+\.\s*/, '')) described++;
    };
    scenarios += (s.scenarios || []).length;
    if (s.description) notes++;
    if (s.refined) refined++;
    const ownEvents = [];
    if (s.kind === 'change') {
      if (s.screen) { addUpper(usrOf(s.screen) ? `UBA: ${usrOf(s.screen)}` : 'UBA', c.id, `SCR ${s.screen.name}`); sticky('SCR', s.screen, '', 'screen'); }
      middle[c.id] = [`COM ${s.command.name}`]; sticky('COM', s.command, '', 'command');
      ownEvents.push(...(s.events || []));
    } else if (s.kind === 'view') {
      if (s.screen) { addUpper(usrOf(s.screen) ? `UBA: ${usrOf(s.screen)}` : 'UBA', c.id, `SCR ${s.screen.name}`); sticky('SCR', s.screen, '', 'screen'); }
      middle[c.id] = [`RMO ${s.view.name}`]; sticky('RMO', s.view, '', 'view');
      (s.events || []).forEach(e => {
        const from = recorder(e.name, c);
        if (from) arrows.push(`- EVT ${e.name} (${from.id}) → RMO ${s.view.name} (${c.id})`);
        else ownEvents.push(e);
      });
    } else {   // automation, time
      addUpper('UBA', c.id, `PRO ${s.processor.name}`);
      if (s.command) { middle[c.id] = [`COM ${s.command.name}`]; sticky('COM', s.command, '', 'command'); }
      ownEvents.push(...(s.events || []));
      const trigger = s.processor.trigger;
      if (trigger && s.kind === 'automation') {
        const from = recorder(trigger, c);
        if (from) arrows.push(`- EVT ${trigger} (${from.id}) → PRO ${s.processor.name} (${c.id})`); else triggers++;
      } else if (trigger) triggers++;
      (s.processor.reads || []).forEach(r => {
        const v = viewOf(r);
        if (v) arrows.push(`- RMO ${r} (${v.id}) → PRO ${s.processor.name} (${c.id})`); else reads++;
      });
    }
    ownEvents.forEach(e => { addLba(lane, c.id, `EVT ${e.name}`); sticky('EVT', e, ctx, 'event'); });
    if (lines.length) props.push({ id: c.id, kind: s.kind === 'change' ? 'COM' : s.kind === 'view' ? 'RMO' : 'PRO', lines });
  });

  if (scenarios) leftOut.push(`${plural(scenarios, 'Given/When/Then scenario', 'Given/When/Then scenarios')} (EMD has no place for them)`);
  if (notes) leftOut.push(`${plural(notes, 'slice note', 'slice notes')}`);
  if (described) leftOut.push(`${plural(described, 'sticky description', 'sticky descriptions')}`);
  if (typed) leftOut.push(`${plural(typed, 'field type', 'field types')}`);
  if (refined) leftOut.push(`${plural(refined, 'Refined mark', 'Refined marks')}`);
  if (triggers) leftOut.push(`${plural(triggers, 'automation trigger', 'automation triggers')} (no slice records the event, or a time)`);
  if (reads) leftOut.push(`${plural(reads, 'view an automation reads', 'views automations read')} (not drawn as a slice)`);

  const name = String(model.name || 'Untitled model').replace(/\n/g, ' ');
  const svcs = [...new Set(chapters.map(ch => ch.context).filter(Boolean))];
  const usrs = [...upper.keys()].filter(l => l.startsWith('UBA: ')).map(l => l.slice(5));
  if (!upper.size) upper.set('UBA', {});
  const line = cells => `|${cells.map(x => (x ? ` ${x} ` : ' ')).join('|')}|`;
  const row = (label, by) => line([`**${label}**`, ...columns.map(c => ((by[c.id] || []).length ? cell(by[c.id]) : ''))]);
  const out = [`# EMD: ${name}`, ''];
  if (usrs.length) out.push(`**USRs:** ${usrs.join(', ')}`);
  if (svcs.length) out.push(`**SVCs:** ${svcs.join(', ')}`);
  if (usrs.length || svcs.length) out.push('');
  out.push('**WFLs:**', ...chapters.map((ch, w) => {
    const ids = columns.filter(c => c.chapter === ch).map(c => c.id);
    return `- WFL${w + 1} ${ch.name}: ${ids.length > 1 ? `${ids[0]}–${ids[ids.length - 1]}` : ids[0]}`;
  }), '');
  out.push('**Diagram:**', '', line(['', ...columns.map(c => c.id)]), `|---|${columns.map(() => '---|').join('')}`,
    line(['**WFL**', ...columns.map(c => (c.first ? `${c.wfl} ${c.chapter.name}` : c.wfl))]),
    ...[...upper].map(([lane, by]) => row(lane, by)), row('MBA', middle), ...[...lba].map(([lane, by]) => row(lane, by)), '');
  if (arrows.length) out.push('**Arrows between SLCs:**', ...arrows, '');
  if (props.length) {
    out.push('**Properties:**', '');
    props.forEach(p => out.push(`**${p.id} (${p.kind} slice)**`, ...p.lines, ''));
  }
  if (leftOut.length) out.push(`<!-- Not in EMD: ${leftOut.join('; ')} -->`, '');
  return { fileName: `${name.replace(/[\\/:*?"<>|]+/g, '').trim() || 'model'}.emd.md`, text: out.join('\n').replace(/\n{3,}/g, '\n\n'), leftOut };
}
