// ===========================================
// EMD - Reading an Event Model Diagram file (pure: text in, what it says out)
// An EMD (eventmodeling.ai/emd, ".emd.md") is markdown: "# EMD: <name>", the lists USRs / SVCs / WFLs, a Diagram table (a column per SLC;
// rows WFL, UBA: <USR>, MBA, LBA: <SVC>), "Arrows between SLCs" and "Properties" (name = value per sticky).
// Lenient: extra spaces, en / em dashes, missing sections, **bold**, `code`, <br> or ", " between several items in a cell. What it cannot
// read is listed in `skipped` ({ slice, line, kept }), never dropped without a word.
//
//   parse(text) → { isEmd, title, usrs, svcs, workflows: [{ id, name }], columns: [{ id, wfl, items: [{ prefix, name, lane, owner }] }],
//                   arrows: [{ from: ref, to: ref, text }], props: { 'SLC1.1': [{ prefix, name, owner, pairs: [{ name, value }], raw }] }, skipped }
//   ref: { prefix, name, slc }
// ===========================================

export const PREFIXES = ['SCR', 'COM', 'RMO', 'EVT', 'PRO'];
export const NOT_A_STICKY = 'not a SCR, COM, RMO, EVT or PRO';

const ARROW = /\s*(?:-->|->|→|⟶|➜|—>|=>)\s*/;
const clean = s => String(s ?? '').replace(/<br\s*\/?>/gi, '\n').replace(/\*\*|__|`/g, '').replace(/&nbsp;/g, ' ').replace(/[ \t]+/g, ' ').trim();
export const slcId = s => { const m = /SLC\s*(\d+(?:\.\d+)*)/i.exec(String(s)); return m ? `SLC${m[1]}` : null; };
const wflId = s => { const m = /WFL\s*(\d+)/i.exec(String(s)); return m ? `WFL${m[1]}` : null; };
const EMPTY = /^(|-|–|—|\.|…|"|\^)$/;

// "EVT Order Placed (Orders)" → { prefix, name, owner } or null (the prefix is not one of ours)
export function item(text) {
  const t = clean(text).replace(/^[-*]\s+/, '');
  const m = /^([A-Za-z]{2,4})\s*:?\s+(.+)$/.exec(t);
  if (!m) return null;
  const prefix = m[1].toUpperCase();
  if (!PREFIXES.includes(prefix)) return null;
  let name = m[2].trim(), owner = '';
  const p = /^(.*\S)\s*\(([^()]*)\)\s*$/.exec(name);
  if (p && !/^SLC/i.test(p[2])) { name = p[1].trim(); owner = p[2].trim(); }
  return name ? { prefix, name, owner } : null;
}

// The items in one cell: <br>, newlines, or ", " before a three letter word, separate them
const cellItems = cell => clean(cell).split(/\n|,\s*(?=[A-Za-z]{3}\b\s*:?\s+\S)/).map(x => x.trim()).filter(x => !EMPTY.test(x));

function splitRow(line) {
  const t = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return t.split(/(?<!\\)\|/).map(c => c.replace(/\\\|/g, '|').trim());
}

// A ref in an arrow or a property line: "EVT Order Placed (SLC1.1)"
function ref(text) {
  const t = clean(text).replace(/^[-*]\s+/, '');
  const slc = slcId((/\(\s*(SLC[^)]*)\)\s*$/i.exec(t) || [])[1] || '');
  const it = item(t.replace(/\(\s*SLC[^)]*\)\s*$/i, ''));
  return it ? { prefix: it.prefix, name: it.name, slc } : null;
}

// "item = Widget (com-data), button "Place Order" (com-data)" → pairs; a piece with no "=" is a name with no value
export function pairsOf(rest) {
  const text = String(rest || '').replace(/\[[^\]]*\]/g, ' ').trim();
  if (!text) return [];
  const pieces = [];
  let depth = 0, quote = false, cur = '';
  for (const ch of text) {
    if (ch === '"') quote = !quote;
    if (!quote && (ch === '(' || ch === '[' || ch === '{')) depth++;
    if (!quote && (ch === ')' || ch === ']' || ch === '}')) depth = Math.max(0, depth - 1);
    if (ch === ',' && !quote && !depth) { pieces.push(cur); cur = ''; } else cur += ch;
  }
  pieces.push(cur);
  const joined = [];
  pieces.forEach(p => {   // a comma inside a value: the piece after it does not start like "name =" or a bare name
    if (joined.length && !/^\s*[A-Za-z_][\w.-]*\s*(=|$)/.test(p)) joined[joined.length - 1] += `,${p}`; else joined.push(p);
  });
  return joined.map(p => {
    const t = p.replace(/\s*\((?:[\w-]*-data|[\w-]*data)\)\s*$/i, '').trim();
    const eq = t.indexOf('=');
    if (eq < 0) return { name: t.replace(/^"|"$/g, '').trim(), value: '' };
    return { name: t.slice(0, eq).trim(), value: t.slice(eq + 1).trim().replace(/^"(.*)"$/, '$1') };
  }).filter(x => x.name);
}

export function parse(source) {
  const text = String(source ?? '').replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
  const lines = text.split('\n');
  const out = { isEmd: false, title: '', usrs: [], svcs: [], workflows: [], columns: [], arrows: [], props: {}, skipped: [] };
  const title = /^\s*#\s*EMD\s*:\s*(.*\S)\s*$/im.exec(text);
  if (title) out.title = clean(title[1]);
  const list = key => { const m = new RegExp(`^\\s*\\**\\s*${key}s?\\s*:?\\**\\s*:?\\s*(.*)$`, 'im').exec(text); return m ? clean(m[1]).split(/\s*,\s*/).filter(Boolean) : []; };
  out.usrs = list('USR'); out.svcs = list('SVC');

  // The sections after their heading line (a bold or plain "Name:" line)
  const heading = l => { const m = /^\s*\**\s*(WFLs?|Diagram|Arrows(?: between SLCs?)?|Properties)\s*:?\s*\**\s*:?\s*$/i.exec(l); return m ? ({ wfl: 'wfl', wfls: 'wfl', diagram: 'diagram', properties: 'properties' }[m[1].toLowerCase()] || 'arrows') : null; };
  let section = '', slc = null;
  const ranges = [];   // [{ id, name, from, to, list }]
  const arrowLines = [];
  lines.forEach(line => {
    const h = heading(line);
    if (h) { section = h; slc = null; return; }
    if (/^\s*#/.test(line)) { section = ''; return; }
    if (/^\s*\|/.test(line)) return;
    const t = line.trim();
    if (!t) return;
    if (section === 'wfl') {
      const m = /^[-*]\s+\**\s*(WFL\s*\d+)\s*\**\s*([^:]*?)\s*:\s*(.*)$/i.exec(t) || /^[-*]\s+\**\s*(WFL\s*\d+)\s*\**\s*(.*)$/i.exec(t);
      if (!m) return;
      const id = wflId(m[1]);
      const name = clean(m[2]);
      if (!out.workflows.some(w => w.id === id)) out.workflows.push({ id, name });
      else if (name) out.workflows.find(w => w.id === id).name ||= name;
      ranges.push({ id, spec: clean(m[3] || '') });
    } else if (section === 'arrows') {
      if (ARROW.test(t)) arrowLines.push(t);
    } else if (section === 'properties') {
      const head = /^\**\s*(SLC\s*\d+(?:\.\d+)*)\b[^:]*\**\s*$/i.exec(t);
      if (head && !/^[-*]\s/.test(t)) { slc = slcId(head[1]); return; }
      if (!/^[-*]\s/.test(t)) return;
      const m = /^[-*]\s*(.+?)\s*:\s*(.*)$/.exec(t.replace(/\*\*|`/g, ''));
      const it = m ? item(m[1]) : item(t);
      if (!it) { out.skipped.push({ slice: slc || '', line: clean(t).slice(0, 120), kept: `property line: ${NOT_A_STICKY}` }); return; }
      (out.props[slc || ''] ||= []).push({ ...it, pairs: it.prefix === 'SCR' ? [] : pairsOf(m ? m[2] : ''), raw: clean(m ? m[2] : '') });
    }
  });

  // The Diagram table: the first one with SLC columns
  const pipeLines = lines.map((l, i) => ({ l, i })).filter(x => /^\s*\|/.test(x.l));
  const tables = [];
  pipeLines.forEach(x => { const last = tables[tables.length - 1]; if (last && last[last.length - 1].i === x.i - 1) last.push(x); else tables.push([x]); });
  const table = tables.find(tb => splitRow(tb[0].l).slice(1).some(c => slcId(c)));
  const rowCells = table ? table.filter(x => !/^\s*\|?[\s:|-]+\|?\s*$/.test(x.l)).map(x => splitRow(x.l)) : [];
  if (table) {
    const header = rowCells[0];
    const cols = header.map((c, n) => ({ n, id: slcId(c) })).filter(c => c.n > 0 && c.id);
    out.columns = cols.map(c => ({ id: c.id, wfl: null, items: [] }));
    const wflOf = {};
    rowCells.slice(1).forEach(cells => {
      const label = clean(cells[0]);
      const kind = (/^(WFL|UBA|MBA|LBA)/i.exec(label) || [])[1]?.toUpperCase();
      const lane = clean((/:\s*(.*)$/.exec(label) || [])[1] || '');
      cols.forEach((c, k) => {
        const cell = cells[c.n] ?? '';
        if (kind === 'WFL') {
          const id = wflId(cell);
          if (id) { const nm = clean(cell).replace(/^WFL\s*\d+\s*[:\-–—]?\s*/i, ''); if (!out.workflows.some(w => w.id === id)) out.workflows.push({ id, name: nm }); else if (nm) out.workflows.find(w => w.id === id).name ||= nm; wflOf[k] = id; }
          return;
        }
        cellItems(cell).forEach(x => {
          if (!kind) { out.skipped.push({ slice: c.id, line: x.slice(0, 120), kept: `row "${label}" is not a WFL, UBA, MBA or LBA row` }); return; }
          const it = item(x);
          if (!it) { out.skipped.push({ slice: c.id, line: x.slice(0, 120), kept: NOT_A_STICKY }); return; }
          out.columns[k].items.push({ ...it, lane });
        });
      });
    });
    // A workflow per column: its own cell; else the WFLs list's range; else the one before (a workflow cell may be left empty to continue it)
    const ids = out.columns.map(c => c.id);
    const byRange = {};
    ranges.forEach(r => {
      const m = /(SLC\s*[\d.]+)\s*[–—-]\s*(SLC\s*)?([\d.]+)/i.exec(r.spec);
      if (m) {
        const a = ids.indexOf(slcId(m[1])), b = ids.indexOf(slcId(`SLC${m[3]}`));
        if (a >= 0 && b >= a) for (let i = a; i <= b; i++) byRange[i] = r.id;
        return;
      }
      (r.spec.match(/SLC\s*\d+(?:\.\d+)*/gi) || []).forEach(s => { const i = ids.indexOf(slcId(s)); if (i >= 0) byRange[i] = r.id; });
    });
    let prev = null;
    out.columns.forEach((c, k) => { c.wfl = wflOf[k] || byRange[k] || prev; prev = c.wfl; });
  }
  out.isEmd = out.columns.length > 0;
  out.hasTitle = !!title;

  arrowLines.forEach(line => {
    const parts = clean(line).replace(/^[-*]\s*/, '').split(ARROW);
    const from = parts.length === 2 ? ref(parts[0]) : null, to = parts.length === 2 ? ref(parts[1]) : null;
    if (from && to) out.arrows.push({ from, to, text: clean(line).replace(/^[-*]\s*/, '') });
    else out.skipped.push({ slice: '', line: clean(line).slice(0, 120), kept: 'arrow: both ends need a SCR, COM, RMO, EVT or PRO' });
  });
  return out;
}

// Does this text look like an EMD file? (by what it says: a "# EMD:" title line)
export const looksLikeEmd = text => /^\s*#\s*EMD\s*:/im.test(String(text ?? ''));
