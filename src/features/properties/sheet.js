// ===========================================
// PROPERTIES - Edit Element Properties
// One sheet per element: lists every property (tap to edit or delete), adds
// several at once ("orderId, drink, size:number"), stays open while you add,
// and suggests fields from connected elements.
// It reads the book only through its views (propertyListRows, propertyEditForm, propertySuggestions,
// propertyCopyTargets, propertyCopyPlan, propertyDownstreamTargets, propertyNames) and draws from
// properties.parts.js; here is the sheet's state, its commands and its taps.
// ===========================================

import { appendEvent, EventTypes } from '../../core/eventStore.js';
import { addProperty, setExamples } from './command.js';
import { projectState } from '../../core/projections.js';
import { showSheet, hideAllSheets } from '../../ui/sheets.js';
import { showToast } from '../../ui/toast.js';
import { render } from '../../ui/feed.js';
import { splitArrayName, splitItemFields, parsePropertyText, splitExample } from '../../core/constants.js';
import { withExampleDrafts } from '../fieldExamples/fieldExamples.command.js'; // feature: field-examples
import { isReadOnly, openElementReadSheet } from '../readOnly/sheet.js';
import { propertyListRows } from './propertyListRows.read.js';
import { propertyFieldRead } from './propertyFieldRead.read.js';
import { propertyEditForm } from './propertyEditForm.read.js';
import { propertyNames } from './propertyNames.read.js';
import { propertySuggestions } from './propertySuggestions.read.js';
import { propertyCopyTargets } from './propertyCopyTargets.read.js';
import { propertyCopyPlan } from './propertyCopyPlan.read.js';
import { propertyDownstreamTargets } from './propertyDownstreamTargets.read.js';
import { propertiesSheetBody } from './properties.parts.js';
import { markFieldSetBySystem, clearFieldSetBySystem } from '../fieldSources/command.js';
import { markFieldQuery, clearFieldQuery } from '../viewQueries/command.js';
import { markFieldEarlier, clearFieldEarlier } from '../earlierFields/command.js'; // feature: earlier-fields
import { clearFieldMapping } from '../fieldMapping/command.js';
import { openFieldMapPicker } from '../fieldMapping/sheet.js';
import { startTrace } from '../fieldTrace/traceState.js';

let editingElementId = null;
let editingPropertyId = null;
let addedThisSession = [];   // property ids added since the sheet opened, offered downstream on Done
let addType = 'string';
let copyTargets = new Set();   // connected elements ticked for Copy / Replace
let addOpen = false;           // the add box is open (no keyboard until asked for)

// The book as the sheet last looked at it: read afresh whenever the sheet draws or a tap needs it
let book = null;
const load = () => (book = projectState());

export function openPropertySheet(elementId, propertyId = null) {
  if (isReadOnly() && !propertyId) { openElementReadSheet(elementId); return; }   // not checked out here: read the sticky (one field: its read sheet)
  const list = propertyListRows(load(), elementId);
  if (!list) return;
  editingElementId = elementId;
  editingPropertyId = propertyId;
  addedThisSession = [];
  // Copy targets start as the natural ones (a command's events, an event's read models…)
  copyTargets = new Set(propertyDownstreamTargets(book, elementId));
  // With properties already, open to read them; the add box (and keyboard) only on request
  addOpen = !propertyId && !list.rows.length;
  renderPropertySheet();
  showSheet('propertySheet');
  const focus = propertyId ? 'prEditName' : addOpen ? 'prAddInput' : null;
  if (focus) setTimeout(() => document.getElementById(focus)?.focus(), 300);
}

function renderPropertySheet() {
  load();
  const list = propertyListRows(book, editingElementId, editingPropertyId);
  const container = document.getElementById('propertySheetContent');
  if (!list || !container) return;

  // Read first: what it has, then adding (opened on request, so no keyboard), then copying
  if (isReadOnly()) {
    container.innerHTML = propertiesSheetBody({ list, readOnly: true, reading: propertyFieldRead(book, editingElementId, editingPropertyId) });
    return;
  }
  const form = propertyEditForm(book, editingElementId, editingPropertyId);
  const adding = !form && addOpen ? { type: addType } : null;
  container.innerHTML = propertiesSheetBody({
    list, form, adding,
    suggestions: adding ? propertySuggestions(book, editingElementId) : [],
    copy: form ? null : propertyCopyTargets(book, editingElementId, copyTargets)
  });

  const addInput = document.getElementById('prAddInput');
  if (addInput) addInput.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); saveProperty(); } };
  const editInput = document.getElementById('prEditName');
  if (editInput) editInput.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); updateProperty(); } };
  const exampleInput = document.getElementById('prEditExample');
  if (exampleInput) exampleInput.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); updateProperty(); } };
  const typeSel = document.getElementById('prEditType');
  if (typeSel) typeSel.onchange = () => { document.getElementById('prItemsRow').hidden = typeSel.value !== 'array'; };
}

function addProperties(items) {
  items.forEach(({ name, type, items: fields, example }) => {
    addedThisSession.push(addProperty(editingElementId, name, type, fields || null, example || null));
  });
}

// Add from the input (Enter or Add). The sheet stays open for the next batch.
export function saveProperty() {
  const names = propertyNames(load(), editingElementId);
  const input = document.getElementById('prAddInput');
  if (!names || !input) return;
  addType = document.getElementById('prAddType')?.value || addType;

  const { parsed, skipped, known } = parsePropertyText(input.value, addType, names);
  if (!parsed.length && !skipped) return;
  let set = 0;
  withExampleDrafts(() => { // feature: field-examples
    addProperties(parsed);
    set = setExamples(editingElementId, known, { element: load().elements[editingElementId] });
  }); // feature: field-examples

  const msg = [parsed.length ? `${parsed.length} added` : '', skipped ? `${skipped} already there` : '', set ? `${set} example${set === 1 ? '' : 's'} set` : ''].filter(Boolean).join(' · ');
  showToast(msg);
  render();
  renderPropertySheet();
  document.getElementById('prAddInput')?.focus();
}

function addSuggested(names) {
  if (!propertyNames(load(), editingElementId)) return;
  withExampleDrafts(() => addProperties(names)); // feature: field-examples
  showToast(`${names.length} added`);
  render();
  renderPropertySheet();
}

function updateProperty() {
  const typed = splitItemFields(document.getElementById('prEditName')?.value || '');
  const said = splitExample(typed.text);   // "size: Large" typed as the name says the example too
  const split = splitArrayName(said.head);
  const name = split.name;
  const propertyType = split.array || typed.items ? 'array' : (said.type || document.getElementById('prEditType')?.value || 'string');
  // The example box (blank clears it); what was typed after the name's colon wins
  const box = document.getElementById('prEditExample');
  const example = propertyType === 'array' ? '' : said.example ?? (box ? box.value.trim() : undefined);
  const itemsText = document.getElementById('prEditItems')?.value || '';
  const fields = propertyType !== 'array' ? []
    : typed.items || itemsText.split(',').map(t => t.trim()).filter(Boolean);
  const generated = !!document.getElementById('prEditGenerated')?.checked;
  if (!name || !editingElementId || !editingPropertyId) return;
  const current = propertyEditForm(load(), editingElementId, editingPropertyId);

  if (current && (current.name !== name || current.type !== propertyType
      || current.items.join('|') !== fields.join('|') || (example !== undefined && example !== (current.example || '')))) {
    withExampleDrafts(() => appendEvent('PropertyUpdated', { // feature: field-examples
      elementId: editingElementId,
      propertyId: editingPropertyId,
      name,
      propertyType,
      items: fields.length ? fields : null,
      ...(example !== undefined ? { example } : {})
    })); // feature: field-examples
  }
  if (current && current.generated !== generated) {
    appendEvent(EventTypes.PropertyGeneratedSet, { elementId: editingElementId, propertyId: editingPropertyId, generated });
  }
  editingPropertyId = null;
  showToast('Property updated');
  render();
  renderPropertySheet();
}

// Set by the system (or take it back): this field has no source in the model on purpose
function setBySystem(clear) {
  const form = propertyEditForm(load(), editingElementId, editingPropertyId);
  if (!form) return;
  const how = document.getElementById('prEditSystemHow')?.value || '';
  const why = clear ? clearFieldSetBySystem({ elementId: editingElementId, field: form.name }) : markFieldSetBySystem({ elementId: editingElementId, field: form.name, how });
  showToast(why || (clear ? `${form.name} needs a source again` : `${form.name}: set by the system`));
  render();
  renderPropertySheet();
}

// A query parameter (or not any more): the caller asks the view with this field
function setQuery(clear) {
  const form = propertyEditForm(load(), editingElementId, editingPropertyId);
  if (!form) return;
  const why = (clear ? clearFieldQuery : markFieldQuery)({ elementId: editingElementId, field: form.name });
  showToast(why || (clear ? `${form.name} is an ordinary field again` : `${form.name} is a query parameter`));
  render();
  renderPropertySheet();
}

// Comes from an earlier event (or not any more): an open question until something maps it
function setEarlier(clear) {   // feature: earlier-fields
  const form = propertyEditForm(load(), editingElementId, editingPropertyId);
  if (!form) return;
  const why = withExampleDrafts(() => (clear ? clearFieldEarlier : markFieldEarlier)({ elementId: editingElementId, field: form.name })); // feature: field-examples
  showToast(why || (clear ? `${form.name} is an ordinary field again` : `${form.name} comes from an earlier event`));
  render();
  renderPropertySheet();
}

// Comes from… (pick the field it comes from), Unmap, and Trace (follow it through the book): on the field being edited
function mapOrTrace(a) {
  if (isReadOnly() && a !== 'trace') return;
  const form = (isReadOnly() ? propertyFieldRead : propertyEditForm)(load(), editingElementId, editingPropertyId);
  if (!form) return;
  const elementId = editingElementId;
  if (a === 'unmap') {
    const why = withExampleDrafts(() => clearFieldMapping({ elementId, field: form.name })); // feature: field-examples
    showToast(why || `${form.name} comes from nowhere again`);
    render();
    renderPropertySheet();
    return;
  }
  finish();
  if (a === 'map') openFieldMapPicker(elementId, form.name); else startTrace(elementId, form.name);
}

export function deleteProperty() {
  if (!editingElementId || !editingPropertyId) return;

  if (!confirm('Delete this property?')) return;

  appendEvent(EventTypes.PropertyRemoved, {
    elementId: editingElementId,
    propertyId: editingPropertyId
  });

  editingPropertyId = null;
  showToast('Property deleted');
  render();
  renderPropertySheet();
}

// Close. No second "copy to events?" prompt: the sheet's own Copy section does that.
function finish() {
  editingElementId = null;
  editingPropertyId = null;
  addedThisSession = [];
  hideAllSheets();
  render();
}

function handleSheetClick(e) {
  const t = e.target.closest('[data-prop-action]');
  if (!t) return;
  const a = t.dataset.propAction;
  if (a === 'edit') {
    editingPropertyId = t.dataset.prop === editingPropertyId ? null : t.dataset.prop;
    renderPropertySheet();
    if (editingPropertyId) document.getElementById('prEditName')?.focus();
  } else if (a === 'open-add') {
    addOpen = true;
    renderPropertySheet();
    document.getElementById('prAddInput')?.focus();
  } else if (a === 'add') saveProperty();
  else if (a === 'update') updateProperty();
  else if (a === 'system-set') setBySystem(false);
  else if (a === 'system-clear') setBySystem(true);
  else if (a === 'query-set') setQuery(false);
  else if (a === 'query-clear') setQuery(true);
  else if (a === 'earlier-set') setEarlier(false);   // feature: earlier-fields
  else if (a === 'earlier-clear') setEarlier(true);   // feature: earlier-fields
  else if (a === 'map' || a === 'unmap' || a === 'trace') mapOrTrace(a);
  else if (a === 'delete') deleteProperty();
  else if (a === 'cancel') { editingPropertyId = null; renderPropertySheet(); }
  else if (a === 'suggest') addSuggested(propertySuggestions(load(), editingElementId).filter(s => s.name === t.dataset.name));
  else if (a === 'add-all') addSuggested(propertySuggestions(load(), editingElementId));
  else if (a === 'copy-target') {
    copyTargets.has(t.dataset.el) ? copyTargets.delete(t.dataset.el) : copyTargets.add(t.dataset.el);
    renderPropertySheet();
  } else if (a === 'copy') copyToTargets(false);
  else if (a === 'replace') copyToTargets(true);
  else if (a === 'done') finish();
}

// Copy (merge, same name overwritten) or replace (clear first) the properties of
// the ticked connected elements with this element's
function copyToTargets(replace) {
  const plan = propertyCopyPlan(load(), editingElementId, copyTargets, replace);
  if (!plan) return;
  if (replace && !confirm(`Replace the properties of ${plan.names.join(', ')}?`)) return;

  // Generated properties don't travel: the source's aren't copied, and Replace
  // keeps the target's own generated ones
  if (!plan.copyable.length) { showToast('Nothing to copy: these are all generated'); return; }

  withExampleDrafts(() => plan.targets.forEach(target => { // feature: field-examples
    target.remove.forEach(propertyId => appendEvent(EventTypes.PropertyRemoved, { elementId: target.id, propertyId }));
    plan.copyable.forEach((p, i) => {
      if (target.sameAs[i]) {
        appendEvent('PropertyUpdated', { elementId: target.id, propertyId: target.sameAs[i], name: p.name, propertyType: p.type, items: p.items, ...(p.example ? { example: p.example } : {}) });
      } else {
        appendEvent(EventTypes.PropertyAdded, {
          elementId: target.id,
          propertyId: 'prop_' + Date.now() + '_' + i + '_' + target.id,
          name: p.name,
          propertyType: p.type,
          ...(p.items ? { items: p.items } : {}),
          ...(p.example ? { example: p.example } : {})
        });
      }
    });
  })); // feature: field-examples

  // Already copied deliberately: closing the sheet shouldn't ask again
  addedThisSession = [];
  showToast(`${replace ? 'Replaced on' : 'Copied to'} ${plan.targets.length} element${plan.targets.length === 1 ? '' : 's'}`);
  render();
  renderPropertySheet();
}

// Initialize
export function initProperties() {
  document.getElementById('propertySheetContent')?.addEventListener('click', handleSheetClick);
  // Tapping outside closes the sheet like Done does, so the copy offer still appears
  const overlay = document.getElementById('propertySheet');
  overlay?.addEventListener('click', e => {
    if (e.target === overlay && editingElementId) finish();
  });
}
