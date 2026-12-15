// ===========================================
// READER - The parts of the Reader screen, each drawn from its own view alone
// Reader header (view: Reader Header): the book's title, the chapter and "k of n", with a thin line for how far through the book it is.
// Reader slice page (view: Reader Slice Page): the left page: a running head (the book's title), number and kind, name, story, the stickies in the order they read with their fields and
//   example values, a link to the slice on the Board, the page number. An empty book says there is nothing to read yet.
// Reader screen mock (view: Reader Screen Mock): the slice's screen drawn as a window (the Pad's Screen wireframe, as Pages draws it), in the place of the screen's note on
//   the left page: first in a change (screen, command, event), last in a view (events, read model, screen).
// Reader scenarios (view: Reader Scenarios): the right page: a running head (the chapter), each scenario's Given, When and Then; a refusal in an outlined chip, a view's rows as a table.
// Reader contents (view: Reader Contents): "Contents": every chapter ("2 · Joining a household", how many slices); the chapter being read is open on its
//   slices with the one being read marked; a tap turns to a chapter's first slice or to a slice; a chapter with no slices is dimmed. It is the left
//   column on a desk (a « folds it away; while it is away a slim » tab at the left edge brings it back: the same nav, drawn as the tab by the screen's
//   data-contents) and the body of the sheet the header's Contents button opens on a phone.
// Reader turn (view: Reader Turn): Previous and Next (a side's arrow on a phone held sideways); at an end of the book that side's button is not drawn (hidden, so nothing shifts).
// Nothing here reads the book. A root carries data-component and data-key.
// ===========================================

import { screenWire } from '../pad/screenWire.parts.js';

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const readerGlasses = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="6.5" cy="14" r="3.5"></circle><circle cx="17.5" cy="14" r="3.5"></circle><path d="M10 14h4M3 13l2-6M21 13l-2-6"></path></svg>';

const tocIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"></path></svg>';

export function readerHeader(view) {
  return `<header class="rd-head" data-component="Reader header" data-key="header">
    <div class="rd-head-text"><div class="rd-title">${escapeHtml(view.bookTitle)}</div>${view.chapter ? `<div class="rd-chapter">${escapeHtml(view.chapter)}</div>` : ''}</div>
    ${view.position ? `<div class="rd-position">Slice ${escapeHtml(view.position)}</div>` : ''}
    ${view.position ? `<button type="button" class="rd-contents-btn" data-reader="contents" aria-haspopup="dialog">${tocIcon}<span>Contents</span></button>` : ''}
    <div class="rd-progress" aria-hidden="true"><div class="rd-progress-bar" style="width:${Math.round(view.progress * 100)}%"></div></div>
  </header>`;
}

const fieldLine = f => `<div class="rd-field"><span class="rd-field-name">${escapeHtml(f.name)}</span> ${escapeHtml(f.example)}</div>`;
// Each sticky after the first comes with the arrow that points to it, in one wrapper, so the two wrap onto a new row together
const stickyNote = (s, i, mock) => `<div class="rd-step${mock ? ' rd-step-mock' : ''}">${i ? '<div class="rd-flow" aria-hidden="true"></div>' : ''}${mock || `<div class="rd-note" data-type="${escapeHtml(s.type)}"><div class="rd-note-kind">${escapeHtml(s.kind)}</div><div class="rd-note-name">${escapeHtml(s.name)}</div>${s.fields.map(fieldLine).join('')}</div>`}</div>`;

// The screen's mock (view: Reader Screen Mock), or none: the slice page puts it where the screen's note stood
export const readerScreenMock = view => (view ? `<figure class="rd-mock" data-component="Reader screen mock" data-key="${escapeHtml(view.screenId)}" aria-label="The screen: ${escapeHtml(view.name)}">${screenWire(view.wire, { title: true })}</figure>` : '');

const runningHead = text => `<div class="rd-runhead">${escapeHtml(text || '')}</div>`;

export function readerSlicePage(view, mock = '') {
  const mark = 'data-component="Reader slice page" data-key="page"';
  if (!view) return `<article class="rd-page rd-page-left" ${mark}><p class="rd-empty">Nothing to read yet · add a slice on the Board</p></article>`;
  return `<article class="rd-page rd-page-left" ${mark} data-slice="${escapeHtml(view.sliceId)}">
    ${runningHead(view.runningHead)}
    <div class="rd-kicker">${escapeHtml(view.ref)} · ${escapeHtml(view.kind)}</div>
    <h1 class="rd-name">${escapeHtml(view.name)}</h1>
    <p class="rd-story">${escapeHtml(view.story)}</p>
    <div class="rd-steps">${(at => view.stickies.map((s, i) => stickyNote(s, i, mock && i === at ? mock : '')).join(''))(mock ? view.stickies.findIndex(s => s.type === 'screen') : -1)}</div>
    <div class="rd-foot"><button type="button" class="rd-link" data-reader="board" data-slice="${escapeHtml(view.sliceId)}">↗ On the Board</button><span class="rd-number">${view.pageNumber}</span></div>
  </article>`;
}

const chip = (kind, name) => `<span class="rd-chip" data-kind="${kind}">${escapeHtml(name)}</span>`;
const withValues = (kind, ref) => `${chip(kind, ref.name)}${ref.values ? ` <span class="rd-values">${escapeHtml(ref.values)}</span>` : ''}`;

function thenOf(t) {
  if (t.kind === 'event') return withValues('event', t);
  if (t.kind === 'refused' || t.kind === 'nothing') return `<span class="rd-chip rd-refused">${escapeHtml(t.text)}</span>`;
  if (t.kind === 'view') {
    if (!t.columns) return withValues('view', t);
    if (!t.rows.length) return `${chip('view', t.name)} <i class="rd-quiet">shows nothing</i>`;
    return `${chip('view', t.name)}<table class="rd-rows"><thead><tr>${t.columns.map(c => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  return '<i class="rd-quiet">not set</i>';
}

export function readerScenarios(view) {
  const items = view.items.map((x, i) => `<section class="rd-scn" data-scenario="${i}">
      <div class="rd-scn-name">${escapeHtml(x.name)}</div>
      <div class="rd-lbl">Given</div><div class="rd-body">${x.given.length ? x.given.map(g => `<div>${withValues('event', g)}</div>`).join('') : '<i class="rd-quiet">nothing yet</i>'}</div>
      ${x.when ? `<div class="rd-lbl">When</div><div class="rd-body">${withValues('command', x.when)}</div>` : ''}
      <div class="rd-lbl">Then</div><div class="rd-body">${thenOf(x.then)}</div>
    </section>`).join('');
  return `<article class="rd-page rd-page-right" data-component="Reader scenarios" data-key="scenarios" aria-label="Scenarios">
    ${runningHead(view.runningHead)}
    <h2 class="rd-scn-head">Scenarios</h2>${items || '<p class="rd-quiet">No scenarios yet</p>'}
  </article>`;
}

const slicesWord = n => (n ? `${n} slice${n === 1 ? '' : 's'}` : 'no slices yet');
export function readerContents(view) {
  if (!view.length) return '';
  const chapter = c => `<div class="rd-toc-chapter"${c.current ? ' data-current' : ''}>
      <button type="button" class="rd-toc-chap" data-reader="go" data-slice="${escapeHtml(c.firstSliceId || '')}"${c.firstSliceId ? '' : ' disabled'} aria-expanded="${c.current}"><span class="rd-toc-chname">${c.number ? `${c.number} · ` : ''}${escapeHtml(c.name)}</span> <span class="rd-toc-count">${slicesWord(c.sliceCount)}</span></button>
      ${c.current ? `<div class="rd-toc-slices">${c.slices.map(s => `<button type="button" class="rd-toc-item" data-reader="go" data-slice="${escapeHtml(s.sliceId)}"${s.current ? ' aria-current="true"' : ''}><span class="rd-toc-ref">${escapeHtml(s.ref)}</span> ${escapeHtml(s.name)}</button>`).join('')}</div>` : ''}
    </div>`;
  return `<nav class="rd-toc" data-component="Reader contents" data-key="contents" aria-label="Contents">
    <div class="rd-toc-headrow"><div class="rd-toc-head">Contents</div><button type="button" class="rd-toc-hide" data-reader="hide-contents" aria-label="Hide contents">«</button></div>
    <button type="button" class="rd-toc-show" data-reader="show-contents" aria-label="Show contents">»</button>
    ${view.map(chapter).join('')}
  </nav>`;
}

export function readerTurn(view) {
  const side = (dir, to, arrow, label) => `<button type="button" class="rd-turn rd-turn-${dir}" data-reader="turn" data-slice="${escapeHtml(to || '')}" aria-label="${label} slice"${to ? '' : ' disabled'}>${dir === 'prev' ? `<span class="rd-arrow" aria-hidden="true">${arrow}</span><span class="rd-turn-label">${label}</span>` : `<span class="rd-turn-label">${label}</span><span class="rd-arrow" aria-hidden="true">${arrow}</span>`}</button>`;
  return `<footer class="rd-turns" data-component="Reader turn" data-key="turn">${side('prev', view.previous, '‹', 'Previous')}<span class="rd-hint">← → turn the page</span>${side('next', view.next, '›', 'Next')}</footer>`;
}
