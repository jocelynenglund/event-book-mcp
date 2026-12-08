// ===========================================
// FEED - Orchestrator
// ===========================================

import { drawViewPill } from './viewSwitch.js';
import { getEventCount, markOpened, getCurrentModelId } from '../core/eventStore.js';
import { projectState, getOrderedSlices } from '../core/projections.js';
import { doneChapterIds } from '../features/buildVersions/builtChapter.read.js';
import { isChapterFolded, toggleChapterFolded, setModelSize } from '../features/board/view.js';

// Import feature views
import { renderEventLogList, renderEventLogTitle } from '../features/eventLog/view.js';
import { renderBoard } from '../features/board/view.js';
import { renderDetails } from '../features/details/view.js';
import { renderOutline } from '../features/outline/view.js';
import { renderPad } from '../features/pad/view.js';
import { renderRead } from '../features/literature/view.js';
import { isLiterature, bookScreens } from '../features/literature/rules.js';
import { renderLibrary } from '../features/library/view.js';
import { renderSlicePage } from '../features/slicePage/view.js';
import { renderChapterPage } from '../features/literature/votesView.js';
import { renderCompare, setCompare } from '../features/compare/view.js';
import { renderPreface } from '../features/preface/view.js';
import { prefaceOf, prefaceSeen } from '../features/preface/rules.js';
import { hideTraceStrip } from '../features/fieldTrace/strip.js';

// 'board' (swimlane timeline, the editor), 'details' (the overview: an outline of
// chapters and slices, or elements with their properties) or 'library'
let view = 'board';
let overviewTab = 'outline';
// 'slice': one slice on its own page; ‹ Back returns to where you came from
let slicePageId = null;
let chapterPageId = null;   // a literature chapter on its own page (votesView.js), in the slice page's place
let viewBeforeSlice = 'board';

export function getView() { return view; }
// The screen on show, for the Back button's history (src/features/backNav)   // feature: back-nav
export const screenOnShow = () => ({ view, model: view === 'library' ? '' : getCurrentModelId(), slice: view === 'slice' ? slicePageId : null, chapter: view === 'slice' ? chapterPageId : null });   // feature: back-nav
export const getOverviewTab = () => overviewTab;
// Where a slice page was opened from (its ‹ goes back there): 'board', 'details', …
export function sliceOpenedFrom() { return viewBeforeSlice; }

// The library of models (shelves of books), and back to the open model's board
export function showLibrary() {
  view = 'library';
  window.scrollTo(0, 0);
  render();
}

export function showBoard() {
  view = 'board';
  window.scrollTo(0, 0);
  render();
  document.getElementById('board')?.scrollTo({ left: 0 });
}

// Plotter or pantser (borrowed from writing): start a model in the outline ('outline'),
// sketching on the Pad ('pad', the pantser's pick) or straight on the board ('board': the
// default, and what older devices stored). Per device; a new model asks, opening one follows it.
const START_KEY = 'eventpad_start_in';
export function getStartIn() {
  try { const v = localStorage.getItem(START_KEY); return v === 'outline' || v === 'pad' ? v : 'board'; } catch (e) { return 'board'; }
}
// Where a NEW model starts when you don't pick: Pantser (the Pad) unless you last chose Plotter.
// Opening existing books keeps getStartIn (a never-chosen device opens the board).
export function getNewModelStartIn() {
  return getStartIn() === 'outline' ? 'outline' : 'pad';
}
export function setStartIn(where) {
  try { localStorage.setItem(START_KEY, where); } catch (e) { /* private mode: just this time */ }
}

// The Pad: a free canvas of plain sticky notes in the book (features/pad)
export function showPad() {
  view = 'pad';
  window.scrollTo(0, 0);
  render();
}

// Views other features add beside Board / Outline / Pad (the top switch, ☰ and a screen of their own).
// def: { id, label (the switch), menu (☰), icon? (inline svg before the label), container (the id of the element it draws into), render(state), focus?(arg), init?(), css? }
const extraViews = new Map();
export function registerView(def) {
  extraViews.set(def.id, def);
  const button = document.createElement('button');
  button.dataset.viewSwitch = def.id; button.setAttribute('aria-pressed', 'false'); 
  if (def.icon) button.innerHTML = `${def.icon}<span>${def.label}</span>`; else button.textContent = def.label;
  document.getElementById('detailsBtn').append(button);
  const item = document.createElement('button');
  item.className = `burger-item burger-${def.id}`; item.id = `${def.id}Item`; item.textContent = def.menu;
  item.addEventListener('click', () => { showView(def.id); window.EventPad.toggleBurger(); });
  document.getElementById('prefaceItem').before(item);
  const box = document.createElement('div');
  box.id = def.container; box.className = `${def.id}-view`; box.style.display = 'none';
  document.getElementById('padView').after(box);
  if (def.css) { const style = document.createElement('style'); style.dataset.view = def.id; style.textContent = def.css; document.head.append(style); }
  def.init?.();
}
export function showView(id, arg = null) {
  if (!extraViews.has(id)) return;
  view = id;
  extraViews.get(id).focus?.(arg);
  window.scrollTo(0, 0);
  render();
}

// The Details side of the overview (the stickies and their fields); a phone has no Outline | Details bar, so the book's ⋮ menu opens it
export function showDetails() {
  view = 'details';
  overviewTab = 'details';
  window.scrollTo(0, 0);
  render();
}

export function showOutline() {
  view = 'details';
  overviewTab = 'outline';
  window.scrollTo(0, 0);
  render();
}

// The book's preface: its description as a page before the board (the first time it is opened
// on this device; after that from ☰ / ⋮ → Preface)
export function showPreface() {
  view = 'preface';
  window.scrollTo(0, 0);
  render();
}

// Open the model where you like to start: its preface first, the first time on this device
export function showStart(where) {
  if (prefaceOf(projectState(), prefaceSeen(getCurrentModelId())).shown === 'first time') return showPreface();
  startReading(where);
}
// where: only a new model passes it (its own default); otherwise the device's "Open books in"
export function startReading(where = getStartIn()) {
  // A literature book opens on Read, which takes the board's place
  if (isLiterature(projectState())) return showBoard();
  where === 'outline' ? showOutline() : where === 'pad' ? showPad() : showBoard();
}

export function setOverviewTab(tab) {
  overviewTab = tab;
  render();
}

// Plan vs built: two models side by side (‹ Bookshelves goes back)
export function showCompare(planId, builtId) {
  setCompare(planId, builtId);
  view = 'compare';
  window.scrollTo(0, 0);
  render();
}

// Told when a slice's page is opened (the Reader starts where it was last)
const sliceOpened = [];
export function onSliceOpened(fn) { sliceOpened.push(fn); }

// One slice with room to breathe: its stickies and its scenarios
export function showSlicePage(sliceId) {
  sliceOpened.forEach(fn => fn(sliceId));
  if (view !== 'slice') viewBeforeSlice = view === 'library' ? 'board' : view;
  view = 'slice';
  slicePageId = sliceId;
  chapterPageId = null;
  window.scrollTo(0, 0);
  render();
}

// A literature chapter's page: its story, requirement and votes (‹ Back as from a slice page)
export function showChapterPage(chapterId) {
  if (view !== 'slice') viewBeforeSlice = view === 'library' ? 'board' : view;
  view = 'slice';
  slicePageId = null;
  chapterPageId = chapterId;
  window.scrollTo(0, 0);
  render();
}

export function leaveSlicePage() {
  view = viewBeforeSlice;
  window.scrollTo(0, 0);
  render();
  if (view === 'board' && slicePageId) showSliceOnBoard(slicePageId);
  chapterPageId = null;
}

// Leave the overview and bring a slice into view on the board
export function showSliceOnBoard(sliceId) {
  view = 'board';
  render();
  requestAnimationFrame(() => {
    const head = document.querySelector(`.bd-head-name[data-slice="${sliceId}"]`)?.closest('.bd-head');
    if (!head) return;
    head.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    head.classList.add('bd-flash');
    setTimeout(() => head.classList.remove('bd-flash'), 1400);
  });
}

// Bring an element into view on the board (its first slice, left to right) and
// flash its card. False when it isn't in any slice.
// sliceId: the slice to show it in (an element can sit in several); else the first one
export function showElementOnBoard(elementId, sliceId = null) {
  const slices = getOrderedSlices(projectState());
  const slice = slices.find(s => s.id === sliceId && s.elements.includes(elementId)) || slices.find(s => s.elements.includes(elementId));
  if (!slice) return false;
  if (slice.chapterId && isChapterFolded(slice.chapterId)) toggleChapterFolded(slice.chapterId);
  view = 'board';
  render();
  requestAnimationFrame(() => {
    const card = document.querySelector(`.bd-card[data-el="${elementId}"][data-slice="${slice.id}"]`);
    if (!card) return;
    card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'center' });
    card.classList.add('bd-card-flash');
    setTimeout(() => card.classList.remove('bd-card-flash'), 1800);
  });
  return true;
}

export function toggleDetailsView() {
  view = view === 'details' || view === 'slice' ? 'board' : 'details';
  window.scrollTo(0, 0);
  render();
}

// Main render function
// In the library when the page was left: a reload comes back to the library, not a model
const IN_LIBRARY_KEY = 'eventpad_in_library';
export function wasInLibrary() {
  try { return localStorage.getItem(IN_LIBRARY_KEY) === '1'; } catch (e) { return false; }
}

// A new visit (a new browser session: the app opened again) starts on the bookshelves;
// a reload keeps your place. Marks this session as started.
const SESSION_KEY = 'eventpad_session';
export function isNewVisit() {
  try {
    const fresh = !sessionStorage.getItem(SESSION_KEY);
    sessionStorage.setItem(SESSION_KEY, '1');
    return fresh;
  } catch (e) { return true; }
}

export function render() {
  try { localStorage.setItem(IN_LIBRARY_KEY, view === 'library' ? '1' : '0'); } catch (e) { /* just this time */ }
  const state = projectState();
  // A big model opens with its chapters folded (unless you opened them)
  setModelSize(Object.keys(state.slices).length, doneChapterIds(state));
  const eventCount = getEventCount();
  
  // Update event count
  document.getElementById('eventCount').textContent = eventCount;
  document.getElementById('undoBtn').disabled = eventCount === 0;
  
  // Literature has no board: Read stands where it does (the same view, Read / Outline in the header)
  const lit = isLiterature(state);
  const isBoard = view === 'board';
  const isDetails = view === 'details';
  const isLibrary = view === 'library';
  const isSlice = view === 'slice';
  const isCompare = view === 'compare';
  const isPreface = view === 'preface';
  const isPad = view === 'pad' && !lit;
  const isExtra = extraViews.has(view) && !lit;
  document.body.classList.add('board-mode');
  document.body.classList.toggle('pad-mode', isPad);
  // In a book (board, outline, a slice): it's the one most recently opened
  if (isBoard || isDetails || isSlice || isPreface || isPad || isExtra) markOpened(getCurrentModelId());
  document.body.classList.toggle('slice-mode', isSlice);
  document.body.classList.toggle('library-mode', isLibrary);
  document.getElementById('libraryView').style.display = isLibrary ? '' : 'none';
  // The ‹ button goes back: from a slice page to where it was opened, from a compare. A book
  // goes back to the bookshelves from ☰; the bookshelves are where you land.
  const hasBack = isSlice || isCompare;
  document.querySelector('.header h1').hidden = !hasBack;
  document.body.classList.toggle('has-back', hasBack);
  document.getElementById('libraryBtn').textContent = isSlice ? `‹ ${viewBeforeSlice === 'details' ? (overviewTab === 'outline' || lit ? 'Outline' : 'Details') : extraViews.get(viewBeforeSlice)?.label || (lit ? 'Read' : 'Board')}` : '‹ Bookshelves';
  document.getElementById('sliceView').style.display = isSlice ? '' : 'none';
  document.getElementById('compareView').style.display = isCompare ? '' : 'none';
  document.getElementById('prefaceView').style.display = isPreface ? '' : 'none';
  document.getElementById('compareItem').hidden = lit;   // no build to compare a story with
  document.getElementById('prefaceItem').hidden = isLibrary || !state.modelDescription;
  // The bookshelves: the Event Book brand in the header (icon and word); a book: its name
  const title = document.getElementById('modelTitle');
  if (isLibrary) title.innerHTML = '<img class="hd-brand-icon" src="icons/mark.svg" alt="" width="36" height="36"><span class="hd-brand-word">Event Book</span>';
  else title.textContent = state.modelName || 'Untitled model';
  title.title = isLibrary ? '' : state.modelName || 'Untitled model';
  title.classList.toggle('brand', isLibrary);
  document.getElementById('modelTitle').classList.toggle('named', isLibrary || !!state.modelName);
  document.getElementById('boardView').style.display = isBoard && !lit ? '' : 'none';
  document.getElementById('padView').style.display = isPad ? '' : 'none';
  extraViews.forEach(def => {
    document.getElementById(def.container).style.display = isExtra && view === def.id ? '' : 'none';
    document.getElementById(`${def.id}Item`).hidden = lit || isLibrary;
  });
  document.getElementById('readView').style.display = isBoard && lit ? '' : 'none';
  document.getElementById('overviewView').style.display = isDetails ? '' : 'none';
  // Literature has no Details (the stickies' fields): the outline is all there is
  const tab = lit ? 'outline' : overviewTab;
  document.querySelector('.ov-tabs').style.display = lit ? 'none' : '';
  document.getElementById('outlineView').style.display = tab === 'outline' ? '' : 'none';
  document.getElementById('detailsView').style.display = tab === 'details' ? '' : 'none';
  document.querySelectorAll('.ov-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.getElementById('fab').style.display = isDetails || isPad || isExtra || lit || isLibrary || isSlice || isCompare || isPreface ? 'none' : '';
  if (!isBoard) document.getElementById('fabMenu')?.classList.remove('open');
  // Board | Outline in the header: the one you're on is lit (Details counts as the outline side).
  // A literature book says Read | Outline.
  const [firstView] = bookScreens(state).views;
  document.querySelectorAll('[data-view-switch]').forEach(b => {
    if (b.dataset.viewSwitch === 'board') b.textContent = firstView;
    b.hidden = b.dataset.viewSwitch !== 'board' && b.dataset.viewSwitch !== 'outline' && lit;   // a story has no sketching canvas, nor the views beside it
    const on = b.dataset.viewSwitch === 'board' ? isBoard : b.dataset.viewSwitch === 'pad' ? isPad : extraViews.has(b.dataset.viewSwitch) ? isExtra && view === b.dataset.viewSwitch : isDetails && !isPad;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  // On a phone the tabs are one pill with a menu (styles.css), drawn from the same tabs
  drawViewPill([...document.querySelectorAll('[data-view-switch]')].filter(b => !b.hidden).map(b => ({ id: b.dataset.viewSwitch, label: b.textContent.trim(), icon: extraViews.get(b.dataset.viewSwitch)?.icon || '', on: b.classList.contains('on') })));
  // The trace strip belongs to the board and the Outline: they draw it (or leave it hidden)
  hideTraceStrip();
  if (isBoard) lit ? renderRead() : renderBoard();
  if (isDetails) tab === 'outline' ? renderOutline() : renderDetails();
  if (isPad) renderPad(state);
  if (isExtra) extraViews.get(view).render(state);
  if (isLibrary) renderLibrary();
  if (isSlice) chapterPageId ? renderChapterPage(chapterPageId) : renderSlicePage(slicePageId);
  if (isCompare) renderCompare();
  if (isPreface) renderPreface();

  // Update event log (from eventLog feature)
  document.getElementById('eventLogTitle').innerHTML = renderEventLogTitle();
  renderEventLogList();
  afterRender.forEach(fn => { try { fn(); } catch (e) { /* a feature's problem */ } });
}

// Told after every render (sync shows whether the open model is checked out)
const afterRender = [];
export function onRender(fn) { afterRender.push(fn); }
