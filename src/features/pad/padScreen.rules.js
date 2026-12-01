// ===========================================
// PAD - What a screen note says, read leniently (SV: Pad Screen Text)
// A screen note (white window card) is a low-fi sketch typed as text. One screen in event modeling is ONE screen that appears in several
// slices: its inputs feed commands, and it displays read models, so the note says both:
//   Basket                         the first line is the screen's name
//   { Product List }               an area showing that whole read model;  { Product List: sku, name }  lists the fields shown
//   [ Selected ] ( Add )           [ Field ] is an input (camelCased field name), ( Label ) a button that sends a command
//   Your items                     any other line is plain text, drawn as typed
// Several parts can share a line. A bracket with nothing in it is just text. A button is matched to a command by its name: the same name,
// else a command whose name has the label as whole words ("Add" → "Add Product"); a tie matches none and says so. Nothing here refuses:
// what can not be placed is a warning, never dropped without a word. One reader serves the drawing, Make chapter, Update chapter and
// the completeness checks.
// ===========================================

import { titleCase, camelCase } from './padNote.rules.js';
import { fieldKey } from '../../core/constants.js';
import { readOn, pagesNote } from '../pages/screenOn.rules.js'; // feature: pages
import { inputPart, selectPart, hiddenPart, imagePart, imageName, fieldLine, inputExtras } from '../screenSelect/screenSelect.rules.js'; // feature: screen-select

// Other features' readers of a line (true when it took the line: it is not a part of the window; it leaves what it found on `found`, which parseScreen adds)
export const screenLineReaders = [
  readOn, // feature: pages
];
// ...and what they add to the drawing of a window: (screen, focus) → fields of the wireframe, `notes: [{ kind, text }]` being small lines under the window
export const wireframeExtras = [
  pagesNote, // feature: pages
];

const PART = /\[([^[\]]*)\]\{([^{}]*)\}|\(([^()]*)\)\{([^{}]*)\}|<([^<>]+)>|\{([^{}]*)\}|\[([^[\]]*)\]|\(([^()]*)\)|!\[([^[\]]*)\]([*?])?/g;   // feature: screen-select (the first three: [ many ]{View}, ( one ){View}, <hidden>)
const lines = text => String(text ?? '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
const same = (a, b) => titleCase(a).toLowerCase() === titleCase(b).toLowerCase();

// "Product List: sku, Unit price" → { name: 'Product List', fields: ['sku', 'unitPrice'], whole: false }
function readModelOf(inside) {
  const colon = inside.indexOf(':'), name = titleCase(colon < 0 ? inside : inside.slice(0, colon));
  const raw = colon < 0 ? [] : inside.slice(colon + 1).split(',');
  const fields = raw.map(f => imageName(f) || camelCase(f)).filter(Boolean);   // feature: screen-select (a field written ![cover] is an image field)
  const images = raw.map(imageName).filter(Boolean);   // feature: screen-select
  return name ? { type: 'readModel', name, fields, ...(images.length ? { images } : {}), whole: !fields.length } : null;
}

// One line as its parts, in the order typed (the text between them as text)
function partsOf(line) {
  const whole = fieldLine(line);   // feature: screen-select (a whole line that is one field: "- guests []{Guest List}", "- <requestId>", "- email*")
  if (whole) return [whole];   // feature: screen-select
  const parts = [];
  let text = '', at = 0;
  const flush = () => { if (text.trim()) parts.push({ type: 'text', text: text.trim() }); text = ''; };
  for (const m of line.matchAll(PART)) {
    const part = m[1] !== undefined ? selectPart(m[1], m[2], 'many')   // feature: screen-select
      : m[3] !== undefined ? selectPart(m[3], m[4], 'one')   // feature: screen-select
      : m[5] !== undefined ? hiddenPart(m[5])   // feature: screen-select
      : m[6] !== undefined ? readModelOf(m[6])
      : m[7] !== undefined ? inputPart(m[7])
      : m[9] !== undefined ? imagePart(m[9], m[10])   // feature: screen-select (![photoUrl])
      : m[8] !== undefined && m[8].trim() ? { type: 'button', label: m[8].trim() } : null;
    text += line.slice(at, m.index) + (part ? '' : m[0]);
    at = m.index + m[0].length;
    if (part) { flush(); parts.push(part); }
  }
  text += line.slice(at);
  flush();
  return parts;
}

// -> { title: as typed, name: Title Case, lines: [{ parts }], readModels: [{ name, fields, whole }], inputs: [{ field, label, line }], buttons: [{ label, line }] }
// (line: the index in `lines` the part is on; a read model, input or button written twice is one)
export function parseScreen(text) {
  const found = {}, [first = '', ...all] = lines(text), rest = all.filter(l => !screenLineReaders.some(read => read(l, found)));
  const out = { title: first, name: titleCase(first), lines: rest.map(l => ({ parts: partsOf(l) })), readModels: [], inputs: [], buttons: [], ...found };
  out.lines.forEach(({ parts }, line) => parts.forEach(p => {
    if (p.type === 'readModel') {
      const have = out.readModels.find(r => same(r.name, p.name));
      if (!have) out.readModels.push({ name: p.name, fields: [...p.fields], ...(p.images ? { images: [...p.images] } : {}), whole: p.whole });
      else { have.fields.push(...p.fields.filter(f => !have.fields.includes(f))); if (p.images) have.images = [...new Set([...(have.images || []), ...p.images])]; have.whole ||= p.whole; }
    } else if (['input', 'select', 'hidden', 'image'].includes(p.type) && !out.inputs.some(i => i.field === p.field)) out.inputs.push({ field: p.field, label: p.label, line, ...inputExtras(p) });   // feature: screen-select
    else if (p.type === 'button' && !out.buttons.some(b => b.label.toLowerCase() === p.label.toLowerCase())) out.buttons.push({ label: p.label, line });
  }));
  return out;
}

const wordsOf = s => titleCase(s).toLowerCase().split(' ').filter(Boolean);
const listed = names => (names.length > 2 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names.join(' and '));

// The commands a button could mean: those of the same name, else those whose name has the label as whole words in a row
export function fitting(label, commandNames) {
  const names = [...new Map(commandNames.filter(Boolean).map(n => [n.trim().toLowerCase(), n.trim()])).values()];
  const exact = names.filter(n => same(n, label)), want = wordsOf(label).join(' ');
  return exact.length ? exact : names.filter(n => want && ` ${wordsOf(n).join(' ')} `.includes(` ${want} `));
}

// The command a button sends: the one that fits it, when there is only one.
// -> { command: name | null, warning: why it is none | null }
export function matchButton(label, commandNames) {
  const hits = fitting(label, commandNames);
  if (hits.length === 1) return { command: hits[0], warning: null };
  return { command: null, warning: hits.length ? `${label} fits ${listed(hits)}: name the button after one` : `No command called ${label}` };
}

// The inputs of a screen (parseScreen's) that go to this command: all but the ones on a line whose button sends another command (buttons matched among commandNames)
export function inputsForCommand(screen, command, commandNames) {
  const sent = screen.buttons.map(b => ({ line: b.line, command: matchButton(b.label, commandNames).command }));
  return screen.inputs.filter(i => {
    const sends = sent.filter(b => b.line === i.line && b.command).map(b => b.command.toLowerCase());
    return !sends.length || sends.includes(String(command).toLowerCase());
  });
}

// The sketch with the buttons labelled `label` (any case) relabelled `to`, the rest as typed
export const relabelButton = (text, label, to) => String(text ?? '').replace(/\(([^()]*)\)/g, (all, inside) => (inside.trim().toLowerCase() === String(label).trim().toLowerCase() ? `( ${to} )` : all));

// The screen as the drawing needs it: { title, empty, lines: [[part]] } where each part has `dim`. Seen from a slice (focus: { commands, readModels,
// candidates? } by name, `candidates` being the commands a button may mean, the slice's own by default) what the slice is about is lit and
// the rest dim: in a command slice its inputs and the button that sends its command (the read models dim), in a view slice that read model
// (the inputs, buttons and other read models dim). Plain text is never dim. With no focus, or a slice with neither, nothing is.
//
// `book` (liveViews(state, screenId)): the read models the screen sits with. A { View } box naming one of them draws THAT view's real name and current fields, whatever
// field list the text has (the screen shows the view, so the two cannot drift apart); a box naming none draws the text's fields, a sketch of a view to come.
// With a screen's id, only the read models of the slices that screen sits on (a screen can sit on several view slices: its boxes follow those views); a box naming a
// view the screen is not with stays as typed, a view to come.
export function liveViews(state, screenId = null) {
  const with_ = screenId ? new Set(Object.values(state?.slices || {}).filter(s => s.elements.includes(screenId)).flatMap(s => s.elements)) : null;
  return Object.values(state?.elements || {}).filter(e => e.type === 'readModel' && (!with_ || with_.has(e.id))).map(e => ({ id: e.id, name: e.name, fields: (e.properties || []).map(p => p.name), images: (e.properties || []).filter(p => p.type === 'image').map(p => p.name) }));
}
// A field as the sketch and the view each spell it, one way ("Unit price", "unitPrice" and "lines []" are the same field as their camelCase)
export const fieldNorm = name => camelCase(fieldKey(name)).toLowerCase();
const sameFields = (a, b) => a.length === b.length && a.every(f => b.some(g => fieldNorm(g) === fieldNorm(f)));
const BOX = /\[[^[\]]*\]\{[^{}]*\}|\([^()]*\)\{[^{}]*\}|\{([^{}]*)\}/g;   // a pick box ([ ]{View}, ( ){View}) is not a view box

// The sketch with each { View: fields } box naming a view of the book (`views`: liveViews) written with that view's fields and real name, the rest as typed.
// The screen and the view are one list: a box whose fields already are the view's (in any order, any spelling), a box written whole ({ View }, all of it) and a box
// naming no view (a view to come) are left alone.
export function syncBoxes(text, views) {
  return String(text ?? '').replace(BOX, (all, inside) => {
    const colon = inside === undefined ? -1 : inside.indexOf(':');
    if (colon < 0) return all;
    const view = views.find(v => same(v.name, inside.slice(0, colon)));
    const typed = inside.slice(colon + 1).split(',').map(camelCase).filter(Boolean);
    if (!view || sameFields(typed, view.fields)) return all;
    const written = view.fields.map(f => ((view.images || []).includes(f) ? `![${f}]` : f));   // feature: screen-select
    return `{ ${view.name}${view.fields.length ? `: ${written.join(', ')}` : ''} }`;
  });
}

// The fields a sketch's { View: fields } boxes list that the view of the book lacks: [{ view (its id), name, fields: [camelCase] }]
export function fieldsToAdd(text, views) {
  return parseScreen(text).readModels.filter(rm => !rm.whole).flatMap(rm => {
    const view = views.find(v => same(v.name, rm.name));
    const lacking = view ? rm.fields.filter(f => !view.fields.some(g => fieldNorm(g) === fieldNorm(f))) : [];
    return lacking.length ? [{ view: view.id, name: view.name, fields: lacking, ...(rm.images?.some(f => lacking.includes(f)) ? { images: lacking.filter(f => rm.images.includes(f)) } : {}) }] : [];   // feature: screen-select
  });
}

const live = (p, book) => {
  const view = book.find(v => same(v.name, p.name));
  return view ? { ...p, name: view.name, fields: [...view.fields], whole: !view.fields.length } : p;
};

export function wireframe(text, focus = null, book = []) {
  const screen = parseScreen(text), commands = focus?.commands || [], views = focus?.readModels || [];
  const sends = label => { const { command } = matchButton(label, focus?.candidates || commands); return !!command && commands.some(c => same(c, command)); };
  const dimmed = p => {
    if (commands.length) return p.type === 'readModel' || (p.type === 'button' && !sends(p.label));
    if (views.length) return ['input', 'select', 'hidden', 'image', 'button'].includes(p.type) || (p.type === 'readModel' && !views.some(v => same(v, p.name)));
    return false;
  };
  return { title: screen.title, empty: !screen.title && !screen.lines.length, lines: screen.lines.map(l => l.parts.map(p => ({ ...(p.type === 'readModel' ? live(p, book) : p), dim: dimmed(p) }))), ...wireframeExtras.reduce((all, extra) => ({ ...all, ...extra(screen, focus) }), {}) };
}
