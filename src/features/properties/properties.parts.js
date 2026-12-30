// ===========================================
// PROPERTIES - Parts of the properties sheet, each drawn from its row of a view alone
// (Property List Rows, Property Edit Form, Property Suggestions, Property Copy Targets). A root carries
// data-component and data-key.
// ===========================================

import { propertyTypes } from '../../core/constants.js';

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function typeSelect(id, selected) {
  return `<select class="sheet-input pr-type-select" id="${id}">
    ${propertyTypes.map(t => `<option value="${t}" ${t === selected ? 'selected' : ''}>${t}</option>`).join('')}
  </select>`;
}

// One property in the list: tap to edit it
export function propertyRow(row) {
  return `
        <button class="pr-row ${row.active ? 'active' : ''}" data-component="Property row" data-key="${row.id}" data-prop-action="edit" data-prop="${row.id}">
          <span class="pr-name">${escapeHtml(row.label)}${row.generated ? ' <span class="pr-generated" title="Generated: never copied">⚙ generated</span>' : ''}</span>
          ${row.example ? `<span class="pr-example">${escapeHtml(row.example)}</span>` : ''}
          <span class="pr-type">${escapeHtml(row.type)}</span>
          <span class="pr-edit" aria-hidden="true">✎</span>
        </button>`;
}

// The form to change, delete or mark generated the property being edited
export function propertyEditor(form) {
  return `
    <div data-component="Property editor" data-key="${form.id}">
    <div class="bd-sheet-label">Edit property</div>
    <div class="pr-form">
      <input type="text" class="sheet-input" id="prEditName" value="${escapeHtml(form.name)}" autocapitalize="off" autocorrect="off" spellcheck="false">
      ${typeSelect('prEditType', form.type)}
    </div>
    ${form.isArray ? '' : `<div class="pr-items">
      <label for="prEditExample">Example</label>
      <input type="text" class="sheet-input" id="prEditExample" value="${escapeHtml(form.example || '')}" placeholder="optional: Large, 110, 2027-05-01" autocapitalize="off" autocorrect="off" spellcheck="false">
    </div>`}
    <div class="pr-items" id="prItemsRow" ${form.isArray ? '' : 'hidden'}>
      <label for="prEditItems">Each item has</label>
      <input type="text" class="sheet-input" id="prEditItems" value="${escapeHtml(form.itemsText)}" placeholder="optional: stuffId, name, price" autocapitalize="off" autocorrect="off" spellcheck="false">
    </div>
    <label class="pr-gen-toggle">
      <input type="checkbox" id="prEditGenerated" ${form.generated ? 'checked' : ''}>
      <span><b>Generated</b> — made by the system, not carried from events. Never offered for copying.</span>
    </label>
    <div class="pr-system">
      <label for="prEditSystemHow"><b>Set by the system</b> — it has no source in the model on purpose (an id, the clock, a computed value), so it is not flagged.</label>
      <div class="pr-form">
        <input type="text" class="sheet-input" id="prEditSystemHow" value="${escapeHtml(form.system || '')}" placeholder="new id, the clock, computed from items" autocapitalize="off" autocorrect="off" spellcheck="false">
        <button class="sheet-btn secondary" data-prop-action="system-set">${form.system ? 'Change how' : 'Set by the system'}</button>
        ${form.system ? '<button class="sheet-btn secondary" data-prop-action="system-clear">Unset</button>' : ''}
      </div>
    </div>
    ${form.canQuery ? `<div class="pr-query">
      <span><b>Query parameter</b> — the caller asks the view with it (<code>?${escapeHtml(form.name)}</code>), so it needs no event source.</span>
      <button class="sheet-btn secondary" data-prop-action="${form.query ? 'query-clear' : 'query-set'}" aria-pressed="${form.query}">${form.query ? 'Not a query parameter' : 'Query parameter'}</button>
    </div>` : ''}
    ${form.canEarlier ? `<div class="pr-query">
      <span><b>Comes from an earlier event</b> — an earlier step made it (<code>^${escapeHtml(form.name)}</code>): it stays an open question until something maps it.</span>
      <button class="sheet-btn secondary" data-prop-action="${form.earlier ? 'earlier-clear' : 'earlier-set'}" aria-pressed="${form.earlier}">${form.earlier ? 'Not from an earlier event' : 'Comes from an earlier event'}</button>
    </div>` : ''}
    <div class="pr-from">
      ${form.from
        ? `<span class="pr-from-now">Comes from <b>${escapeHtml(form.from.text)}</b>${form.from.more ? ` +${form.from.more}` : ''}</span>
      <button class="sheet-btn secondary" data-prop-action="map">Change…</button>
      <button class="sheet-btn secondary" data-prop-action="unmap">Unmap</button>`
        : '<button class="sheet-btn secondary" data-prop-action="map">Comes from…</button>'}
      <button class="sheet-btn secondary" data-prop-action="trace" title="Follow this property through the book">⤳ Trace</button>
    </div>
    <div class="pr-actions">
      <button class="sheet-btn danger" data-prop-action="delete">Delete</button>
      <button class="sheet-btn secondary" data-prop-action="cancel">Cancel</button>
      <button class="sheet-btn" data-prop-action="update">Save</button>
    </div>
    </div>`;
}

// The property being read, in a book that can't be changed here: what it is and where it comes from, and ⤳ Trace
export function propertyFieldReader(v) {
  const facts = [
    v.example ? `<li>Example: <b>${escapeHtml(v.example)}</b></li>` : '',
    v.itemsText ? `<li>Each item has <b>${escapeHtml(v.itemsText)}</b></li>` : '',
    v.generated ? '<li>Generated: made by the system, never copied</li>' : '',
    v.system ? `<li>Set by the system: ${escapeHtml(v.system)}</li>` : '',
    v.earlier ? `<li>Comes from an earlier event: <code>^${escapeHtml(v.name)}</code></li>` : '',
    v.query ? `<li>Query parameter: <code>?${escapeHtml(v.name)}</code></li>` : '',
    `<li>${v.from ? `Comes from <b>${escapeHtml(v.from.text)}</b>${v.from.more ? ` +${v.from.more}` : ''}` : 'Comes from nowhere'}</li>`
  ].join('');
  return `
    <div data-component="Property field reader" data-key="${v.id}">
    <div class="bd-sheet-label">Property</div>
    <div class="pr-read-head"><b class="pr-read-name">${escapeHtml(v.name)}</b> <span class="pr-type">${escapeHtml(v.type)}</span></div>
    <ul class="pr-read-facts">${facts}</ul>
    <div class="pr-hint">Read only here: check the book out to change it.</div>
    <div class="pr-from"><button class="sheet-btn secondary" data-prop-action="trace" title="Follow this property through the book">⤳ Trace</button></div>
    </div>`;
}

// The box that adds several properties at once ("orderId: o1, size: Large, qty:number"); adding = { type }
export function propertyAdder(adding) {
  return `
    <div data-component="Property adder" data-key="add">
    <div class="bd-sheet-label">Add properties</div>
    <div class="pr-form">
      <input type="text" class="sheet-input" id="prAddInput" placeholder="orderId: o1, size: Large" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
      ${typeSelect('prAddType', adding.type)}
      <button class="sheet-btn" data-prop-action="add">Add</button>
    </div>
    <div class="pr-hint">Separate with commas · <code>size: Large</code> gives an example · <code>name:type</code> sets a type · <code>items[]</code> is a list · <code>items[]{id, name}</code> a list of things with fields</div>
    </div>`;
}

// Opens the add box (it stays shut until asked for, so no keyboard pops up)
export function addPropertiesButton() {
  return `
    <button class="sheet-btn secondary pr-open-add" data-component="Add properties button" data-key="open-add" data-prop-action="open-add">＋ Add properties</button>`;
}

// The heading over the suggestions, with "Add all"
export function suggestionsHead(suggestions) {
  return `
    <div class="bd-sheet-label pr-suggest-head" data-component="Suggestions head" data-key="head">
      <span>From connected elements</span>
      <button class="pr-add-all" data-prop-action="add-all">Add all ${suggestions.length}</button>
    </div>`;
}

// One property name a connected sticky has, to add with a tap
export function suggestionChip(s) {
  return `<button class="pr-chip" data-component="Suggestion chip" data-key="${escapeHtml(s.name)}" data-prop-action="suggest" data-name="${escapeHtml(s.name)}" data-type="${escapeHtml(s.type)}" title="from ${escapeHtml(s.from)}">+ ${escapeHtml(s.name)}</button>`;
}

// One connected sticky to copy the properties to, ticked or not
export function copyTargetChip(t) {
  return `
        <button class="bd-chip pr-copy-target ${t.ticked ? 'active' : ''}" data-component="Copy target chip" data-key="${t.id}" data-type="${t.type}"${t.attrs} data-prop-action="copy-target" data-el="${t.id}">
          ${t.ticked ? '✓ ' : ''}${escapeHtml(t.name)}
        </button>`;
}

// Copy all / Replace theirs, off until a target is ticked
export function copyActions(copy) {
  return `
    <div class="pr-actions pr-copy-actions" data-component="Copy actions" data-key="copy">
      <button class="sheet-btn secondary" data-prop-action="copy" ${copy.canCopy ? '' : 'disabled'}>Copy all ${copy.count}</button>
      <button class="sheet-btn secondary" data-prop-action="replace" ${copy.canCopy ? '' : 'disabled'}>Replace theirs</button>
    </div>`;
}

export function propertiesDoneButton() {
  return `<button class="sheet-btn pr-done" data-component="Properties done button" data-key="done" data-prop-action="done">Done</button>`;
}

// The whole sheet, from the views the sheet put together:
//   list (Property List Rows), form (Property Edit Form or null), adding ({ type } while the add box is open, else null),
//   suggestions (Property Suggestions), copy (Property Copy Targets or null)
// In a book that can't be changed here it is the read sheet: the rows (no pen) and reading (Property Field Read, or null)
export function propertiesSheetBody({ list, form, adding, suggestions, copy, reading = null, readOnly = false }) {
  if (readOnly) return `
    <div class="sheet-title">Properties <span class="bd-sheet-sub">on ${escapeHtml(list.name)}</span></div>
    ${list.heading ? `<div class="bd-sheet-label">${escapeHtml(list.heading.replace(/ · tap one to edit it$/, ' · tap one to read it'))}</div>
    <div class="pr-list pr-list-ro">${list.rows.map(propertyRow).join('')}</div>` : ''}
    ${reading ? propertyFieldReader(reading) : ''}
    ${propertiesDoneButton()}`;
  const editing = !!form;
  return `
    <div class="sheet-title">Properties <span class="bd-sheet-sub">on ${escapeHtml(list.name)}</span></div>
    ${list.heading ? `<div class="bd-sheet-label">${list.heading}</div>
    <div class="pr-list">${list.rows.map(propertyRow).join('')}</div>` : ''}
    ${editing ? propertyEditor(form) : adding ? propertyAdder(adding) : addPropertiesButton()}
    ${suggestions.length ? `${suggestionsHead(suggestions)}
    <div class="pr-suggest">
      ${suggestions.map(suggestionChip).join('')}
    </div>` : ''}
    ${copy ? `
    <div class="bd-sheet-label">Copy all ${copy.count} to connected</div>
    <div class="pr-hint pr-copy-what">${escapeHtml(copy.what)}</div>
    <div class="pr-copy-targets">
      ${copy.targets.map(copyTargetChip).join('')}
    </div>
    ${copyActions(copy)}
    <div class="pr-hint">Both send every property listed above, not just what you changed. <b>Copy all</b> adds them to the ticked elements and updates ones with the same name. <b>Replace theirs</b> first removes the ticked elements' own properties. Generated ones never travel.</div>` : ''}
    ${editing ? '' : propertiesDoneButton()}`;
}
