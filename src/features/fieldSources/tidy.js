// ===========================================
// FIELD SOURCES - Tidy: field names with notes in them
// "pages[] (pageId, finishedAt)" typed as one field gets split on its commas into "pages[] (pageId" and "finishedAt)";
// "status (open | closed)" is a name with its choices in brackets; "MessageId = orderId:orderStatus" is a name with how it
// comes about. None is a field name, so the completeness check cannot say where it comes from. Tidy keeps the names and
// moves the notes onto them, and never loses a word of a note:
//   pages[] (pageId, finishedAt)  →  a list field `pages[]` with the item fields pageId, finishedAt
//   status (open | closed)        →  `status`, and the line "status: open | closed" in the sticky's description
//   name?  /  name (optional)     →  `name`, and the line "name: optional" in the description (a field has no optional flag)
//   body = EyeLife contract (CorrelationId, OrderLines[])  →  `body` set by the system "EyeLife contract", and the fields
//                                    CorrelationId and OrderLines[] on the sticky
//   MessageId = orderId:orderStatus  →  `MessageId` set by the system "orderId:orderStatus"
//   finishedAt)                   →  `finishedAt` (an orphan end of a split field), or gone when the sticky has it
// Pure: from a sticky's properties to groups of properties and what each becomes.
// ===========================================

import { fieldKey, splitArrayName } from '../../core/constants.js';

// A name, not a name with a note
export const isPlainName = name => !/[():|{}=?]/.test(name);

const ident = /^[A-Za-z_][\w.\-]*$/;
const listItem = /^[A-Za-z_][\w.\-]*(\[\])?$/;
const depthOf = s => [...s].reduce((d, ch) => d + ('({'.includes(ch) ? 1 : ')}'.includes(ch) ? -1 : 0), 0);

// One field's text read back: { name, type, items, how, extras, notes } (name null when nothing in it can be a name).
// how: how it comes about (set by the system). extras: more fields named in its brackets [{ name, type }].
// notes: lines for the sticky's description, "name: note". Every character of the text goes to one of these.
function readBack(text, typeOf) {
  const cut = text.search(/[({:|=]/);
  const hasHow = cut > 0 && text[cut] === '=';
  const head = (cut < 0 ? text : text.slice(0, cut)).replace(/[)}\s]+$/, '').replace(/^[)}\s]+/, '').trim();
  const optionalMark = /\?$/.test(head);
  const { name, array } = splitArrayName(head.replace(/\?$/, '').trim());
  if (!ident.test(name)) return { name: null, notes: [], extras: [] };
  const type = array ? 'array' : (typeOf === 'array' ? 'string' : typeOf);
  const notes = [];
  const optional = () => notes.push(`${name}: optional`);
  if (optionalMark) optional();
  if (hasHow) {
    const rhs = text.slice(cut + 1).trim();
    const m = /^([^(]*?)\s*\((.*)\)\s*$/s.exec(rhs);
    let how = rhs, extras = [];
    if (m) {
      const inner = m[2].trim();
      const parts = inner.split(',').map(x => x.trim());
      if (/^optional$/i.test(inner)) { how = m[1]; optional(); }
      else if (m[1] && parts.every(x => listItem.test(x)) && (parts.length > 1 || parts[0].endsWith('[]'))) {
        how = m[1];
        extras = parts.map(x => (x.endsWith('[]') ? { name: x.slice(0, -2), type: 'array' } : { name: x, type: 'string' }));
      }
    }
    return { name, type, items: null, how: how.trim(), extras, notes };
  }
  const tail = cut < 0 ? '' : text.slice(cut).replace(/^[({:|]\s*/, '').replace(/[)}\s]+$/, '').trim();
  const names = tail.split(',').map(s => s.trim());
  const items = array && tail && names.every(s => ident.test(s)) ? names : null;
  if (tail && !items) { if (/^optional$/i.test(tail)) optional(); else notes.push(`${name}: ${tail}`); }
  return { name, type, items, how: '', extras: [], notes };
}

// The fields of a sticky that are prose, as groups: [{ ids: [propertyId…], before, name, type, items, how, extras, notes, gone }].
// A group is one field as typed: the pieces it was split into, joined again, each opening bracket with a closing one.
// A sticky keeps its fields by name, not in the order they were typed, so a piece that opens "(" is paired with one that
// closes it ")" (the first with the first, when there are several); a piece between them, a plain name, stays a field.
// null when every field is a name. gone: the group adds no field (the sticky has that field already, or it names nothing);
// what it said is still kept in notes.
export function tidyOf(el) {
  const props = el.properties || [];
  const at = p => props.indexOf(p);
  const openers = props.filter(p => depthOf(p.name) > 0);
  const closers = props.filter(p => depthOf(p.name) < 0);
  const whole = props.filter(p => depthOf(p.name) === 0 && !isPlainName(p.name));
  const pieces = [...openers.map((o, i) => (closers[i] ? [o, closers[i]] : [o])), ...closers.slice(openers.length).map(c => [c]), ...whole.map(p => [p])]
    .sort((a, b) => Math.min(...a.map(at)) - Math.min(...b.map(at)));
  if (!pieces.length) return null;
  const used = new Set(pieces.flat());
  const seen = new Set(props.filter(p => !used.has(p)).map(p => fieldKey(p.name)));
  return pieces.map(group => {
    const before = group.map(p => p.name).join(', ');
    const r = readBack(before, group[0].type);
    const key = r.name && fieldKey(r.name);
    const gone = !r.name || seen.has(key);
    if (key) seen.add(key);
    // a field the sticky has already adds no field, but what was said about it is still kept
    const said = r.name && (r.how || r.notes.length || r.extras.length || /[(:|=]/.test(before));
    const extras = gone ? [] : r.extras.filter(x => { const k = fieldKey(x.name); if (seen.has(k)) return false; seen.add(k); return true; });
    const notes = !r.name ? (/\w/.test(before) ? [before] : []) : gone && said ? [before] : r.notes;
    return { ids: group.map(p => p.id), names: group.map(p => p.name), before, ...r, how: gone ? '' : r.how, extras, notes, gone };
  });
}

// How a group reads as a field: pages[]{pageId, finishedAt}; the fields named in its brackets come after
export const afterText = g => g.gone ? '' : [`${g.name}${g.type === 'array' ? '[]' : ''}${g.items ? `{${g.items.join(', ')}}` : ''}`,
  ...g.extras.map(x => x.name + (x.type === 'array' ? '[]' : ''))].join(', ');

// A group's note: where what it said goes (how it is set, the description), so the sheet shows nothing is lost
export const noteOf = g => [
  g.gone ? (g.name ? 'the sticky has it already' : 'not a field name: removed') : '',
  g.how ? `set by the system: "${g.how}"` : '',
  g.notes.length ? `kept in the description: ${g.notes.join('; ')}` : ''
].filter(Boolean).join(' · ');
