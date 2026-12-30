// ===========================================
// SCREEN SELECT - Set Screen Field (SC)
// SC: Set Screen Field — a screen's field is made to pick one or many from a view, to be hidden, or to be required or optional (ScreenFieldSet).
//     The field is added to the screen first when it is not there (a list type for pick-many). The same facts again record nothing.
// SC: Set Screen Fields From Sketch — the screen's text says its fields (pad/padScreen.rules.js): each [ ]{View}, ( ){View}, <hidden>, x* and y? field is set; a field the
//     text said before and no longer says is set back to plain. It is the hook Save Screen Text, Make chapter and Update chapter run after a sketch is set.
// SC: Set Screen Fields From Text — the agent tools' and the plain-text model file's field list ("guests []{Guest List}, <requestId>, size (){Sizes}"): the same, for the screen's fields.
// Each returns null when it recorded what it should, else why it was refused.
// ===========================================

import { appendEvent, EventTypes, canEditCurrent } from '../../core/eventStore.js';
import { projectState } from '../../core/projections.js';
import { fieldKey, parsePropertyText, splitEntries, splitExample } from '../../core/constants.js';
import { addProperty, removeProperty, updateProperty, setExamples } from '../properties/command.js';

// "email*: kim@example.com" is the screen field "email*" with that example
function screenEntry(entry) {
  const said = splitExample(entry);
  const ours = screenFieldOf(said.example !== undefined ? said.head : entry);
  return { entry, ours, example: ours && said.example };
}
const putExample = (elementId, ours, example) => setExamples(elementId, [{ name: ours.name, example }], { element: projectState().elements[elementId] });
import { parseScreen } from '../pad/padScreen.rules.js';
import { screenFieldOf, isScreenField } from './screenSelect.rules.js';

const propOf = (el, name) => (el?.properties || []).find(p => fieldKey(p.name) === fieldKey(name));
const same = (p, w) => (p.select || null) === (w.select || null) && (p.select ? p.optionsFrom === w.from : true) && !!p.hidden === !!w.hidden && p.required === w.required;

// One field of a screen: { name, select?, from?, hidden?, required? }; `plain` takes all of it off
export const IMAGE_HIDDEN = "an image can't be hidden: ![photoUrl] is shown as a picture, so leave out the <…>";
export function setScreenField(elementId, want) {
  if (projectState().elements[elementId]?.type !== 'screen') return 'Only a screen has pick-one, pick-many and hidden fields';
  if (!canEditCurrent()) return 'Read only: check the book out to change a screen';
  if (want.image && want.hidden) return IMAGE_HIDDEN;
  if (want.image && want.select) return "an image can't also pick from a view";
  const wanted = { ...want, ...(want.hidden ? { select: undefined, from: undefined } : {}) };   // <x> with [] or () is hidden only
  let prop = propOf(projectState().elements[elementId], wanted.name);
  if (!prop) { addProperty(elementId, wanted.name, wanted.image ? 'image' : wanted.select === 'many' && !wanted.hidden ? 'array' : 'string'); prop = propOf(projectState().elements[elementId], wanted.name); }
  else if (wanted.image && prop.type !== 'image') { updateProperty(elementId, prop.id, { name: prop.name, propertyType: 'image', items: null }); prop = propOf(projectState().elements[elementId], wanted.name); }   // an image URL field
  if (same(prop, wanted)) return null;
  appendEvent(EventTypes.ScreenFieldSet, { elementId, field: prop.name, select: wanted.select || null, optionsFrom: wanted.select ? wanted.from : null, hidden: !!wanted.hidden, required: typeof wanted.required === 'boolean' ? wanted.required : null });
  return null;
}

// After a sketch is set: (elementId, the sketch before, the sketch now) → why it was refused, or null
export function setScreenFieldsFromSketch(elementId, before, next) {
  const els = projectState().elements;
  if (els[elementId]?.type !== 'screen') return null;
  const says = text => parseScreen(text).inputs.filter(i => i.select || i.hidden || i.image || i.required !== undefined);
  const now = says(next), was = says(before);
  for (const i of now) {
    const refused = setScreenField(elementId, { name: i.field, select: i.select, from: i.from, hidden: i.hidden, required: i.required, image: i.image });
    if (refused) return refused;
  }
  for (const i of was.filter(w => !now.some(n => n.field === w.field))) {
    const prop = propOf(projectState().elements[elementId], i.field);
    if (i.image && prop?.type === 'image') updateProperty(elementId, prop.id, { name: prop.name, propertyType: 'string', items: null });   // the text no longer marks it an image
    if (isScreenField(prop)) appendEvent(EventTypes.ScreenFieldSet, { elementId, field: prop.name, select: null, optionsFrom: null, hidden: false, required: null });
  }
  return null;
}

// A field list for a screen: each entry that is one of ours is set, every other is a plain field (as the list says it)
export function setScreenFieldsFromText(elementId, text) {
  const have = () => (projectState().elements[elementId]?.properties || []).map(p => p.name);
  for (const entry of splitEntries(String(text ?? ''))) {
    const { ours, example } = screenEntry(entry);
    if (ours) { const refused = setScreenField(elementId, ours); if (refused) return refused; if (example) putExample(elementId, ours, example); continue; }
    const { parsed, known } = parsePropertyText(entry, 'string', have());
    setExamples(elementId, known, { element: projectState().elements[elementId] });
    parsed.forEach(({ name, type, items, example: given }) => addProperty(elementId, name, type, items, given));
  }
  return null;
}

// A screen ends up with exactly the listed fields (set_fields on a screen): unlisted ones removed, listed ones added or retyped, a pick-one / pick-many / hidden / required
// mark set from the list (and taken off a field the list now says plainly). -> the number of changes, or a refusal as a string
export function replaceScreenFieldsFromText(elementId, text) {
  if (projectState().elements[elementId]?.type !== 'screen') return 'Only a screen takes this';
  if (!canEditCurrent()) return 'Read only: check the book out to change a screen';
  const entries = splitEntries(String(text ?? '')).map(screenEntry);
  const plain = entries.filter(x => !x.ours).flatMap(x => parsePropertyText(x.entry, null, []).parsed);
  const names = new Set([...entries.filter(x => x.ours).map(x => fieldKey(x.ours.name)), ...plain.map(p => fieldKey(p.name))]);
  const el = () => projectState().elements[elementId];
  const shape = p => p && JSON.stringify([p.select, p.optionsFrom, p.hidden, p.required, p.type]);
  let changed = 0;
  for (const p of [...el().properties]) if (!names.has(fieldKey(p.name))) { removeProperty(elementId, p.id); changed++; }
  for (const { ours, example } of entries.filter(x => x.ours)) {
    const before = shape(propOf(el(), ours.name));
    const refused = setScreenField(elementId, ours);
    if (refused) return refused;
    if (example) changed += putExample(elementId, ours, example);
    if (shape(propOf(el(), ours.name)) !== before) changed++;
  }
  for (const w of plain) {
    const had = propOf(el(), w.name);
    if (!had) { addProperty(elementId, w.name, w.type || w.exampleType || 'string', w.items, w.example); changed++; continue; }
    if (w.example) changed += putExample(elementId, w, w.example);
    const type = w.type || had.type, items = w.items || (type === 'array' ? had.items : null) || null;
    if (type !== had.type || (items || []).join('|') !== (had.items || []).join('|')) { updateProperty(elementId, had.id, { name: had.name, propertyType: type, items }); changed++; }
    if (isScreenField(had)) { appendEvent(EventTypes.ScreenFieldSet, { elementId, field: had.name, select: null, optionsFrom: null, hidden: false, required: null }); changed++; }
  }
  return changed;
}
