// ===========================================
// BOARD - View (SV: View Board)
// Time flows left → right, one column per slice, three swimlanes:
// UI / automation · commands & views · events
// ===========================================

import { updateSaveChip, updateCheckoutBanner } from '../sync/view.js';
import { statusChips } from '../filter/status.js';
import { filteredOutNotice } from '../filter/filteredOutNotice.read.js';
import { filteredOutNoticeLine } from '../filter/filter.parts.js';
import { projectState } from '../../core/projections.js';
import { boardLayout, withFlows, firstAppearances } from './boardLayout.read.js';
import { boardLaneStickies, cardTags, otherFlow } from './boardLaneStickies.read.js';
import { sliceTypeLabels, boardSliceHeaderFields } from './boardSliceHeaderFields.read.js';
import { boardScenariosCell } from './boardScenariosCell.read.js';
import { boardOpenThreads } from './boardOpenThreads.read.js';
import { boardChapterHeading } from './boardChapterHeading.read.js';import { boardChapterToAddTo } from './boardChapterToAddTo.read.js';
import { boardSpineBands } from './boardSpineBands.read.js';
import { boardScenariosLabel } from './boardScenariosLabel.read.js';
import { boardCommentsLabel } from './boardCommentsLabel.read.js';
import { boardCounts } from './boardCounts.read.js';
import { gearSpans } from '../gearSpans/gearSpans.read.js'; // feature: gear-spans
import { boardPartTab } from '../arrange/boardPartTab.read.js';
import { boardPartSliver } from '../arrange/boardPartSliver.read.js';
import { fitTabTrack } from '../arrange/partTracks.js';
import { arrangeSlots } from '../arrange/arrangeSlots.read.js';
import { partTab, partSliver } from '../arrange/arrange.parts.js';
import { isPartFolded } from '../arrange/partFolds.js';
import { armDrag } from '../arrange/drag.js';
import { dropChapter, dropPart } from '../arrange/command.js';
import { canArrangeCurrent, canEditCurrent, getEventCount } from '../../core/eventStore.js';
import { showToast } from '../../ui/toast.js';
import { toastWithUndo } from '../undo/command.js';
import { chapterWorkLink } from '../workItemLinks/chapterWorkLink.read.js'; // feature: work-item-links
import { chapterWorkLinkChip } from '../workItemLinks/workItemLinks.parts.js'; // feature: work-item-links
import { chapterContextTag } from '../chapterContext/chapterContextTag.read.js'; // feature: chapter-context
import { chapterStepsStrip } from '../sevenSteps/chapterStepsStrip.read.js'; // feature: seven-steps
import { chapterStepsStripButton } from '../sevenSteps/sevenSteps.parts.js'; // feature: seven-steps
import { chapterExternalBackdrop } from '../chapterContext/chapterExternalBackdrop.read.js'; // feature: chapter-context
import { chapterContextTagChip, chapterExternalBackdropBand } from '../chapterContext/chapterContext.parts.js'; // feature: chapter-context
import { boardSliceHeader, boardLane, boardScenarios, boardComments, boardChapterHead, boardEmptyChapter, boardSpine, boardLaneLabels, boardScenariosToggle, boardCommentsToggle, boardStats, noteTilt } from './board.parts.js';
import { getEventStream, historyOf } from '../../core/eventStore.js';
import { usageButton } from '../usage/view.js';
import { activeFieldTrace } from '../fieldTrace/traceState.js';
import { drawTraceStrip } from '../fieldTrace/strip.js';
import { initFoldedScreens } from '../foldedScreens/foldedScreens.hover.js'; // feature: folded-screens
import { noteConnectionsDraw, focusToggleChip } from '../sliceConnections/sliceConnections.focus.js'; // feature: slice-connections

// Re-exported for the poster and the other screens
export { sliceTypeLabels, noteTilt };
export { cardTags, firstAppearances };
export const laneLabels = ['UI · Automation', 'Commands · Views', 'Events'];

// Folded chapters show as a book spine. A per-device view preference, so it
// lives in localStorage rather than the model's event stream.
// Folded chapters, and ones opened by hand. A chapter nobody has touched is folded
// when its model is big (more than 20 slices), so a big model opens as a row of books.
const FOLD_KEY = 'eventpad_folded_chapters';
const OPEN_KEY = 'eventpad_opened_chapters';
const BIG_MODEL = 20;
let folded = new Set();
let opened = new Set();
try { folded = new Set(JSON.parse(localStorage.getItem(FOLD_KEY) || '[]')); } catch (e) { /* storage blocked */ }
try { opened = new Set(JSON.parse(localStorage.getItem(OPEN_KEY) || '[]')); } catch (e) { /* storage blocked */ }
let foldByDefault = false;

// Called with the open model's slice count before the board or outline draws
export function setModelSize(sliceCount, builtChapters = []) {
  foldByDefault = sliceCount > BIG_MODEL;
  shippedChapters = new Set(builtChapters);
}
let shippedChapters = new Set();

export function isChapterFolded(chapterId) {
  if (folded.has(chapterId)) return true;
  if (opened.has(chapterId)) return false;
  // A chapter of shipped slices (a plan started from a build) starts folded, marked Done
  return foldByDefault || shippedChapters.has(chapterId);
}

// Which flow each chapter shows (none: all its slices). Per device, like folds.
const FLOW_KEY = 'eventpad_chapter_flow';
let shownFlow = {};
try { shownFlow = JSON.parse(localStorage.getItem(FLOW_KEY) || '{}') || {}; } catch (e) { /* storage blocked */ }

export function shownFlowOf(chapterId, state) {
  const id = shownFlow[chapterId];
  return id && state.flows?.[id]?.chapterId === chapterId ? state.flows[id] : null;
}

export function showFlow(chapterId, flowId) {
  if (flowId) shownFlow[chapterId] = flowId; else delete shownFlow[chapterId];
  try { localStorage.setItem(FLOW_KEY, JSON.stringify(shownFlow)); } catch (e) { /* storage blocked */ }
  renderBoard();
}

// A chapter with flows shows its main line (the happy case) or one flow: the
// main line plus that flow's slices, in order. Always read left to right.
export const applyFlows = (groups, state) => withFlows(groups, state, shownFlowOf);

// An outcome event of another flow than the one shown (on the main line: any flow)
export const otherFlowOutcome = (el, slice, state) => otherFlow(el, slice, state, shownFlowOf(slice.chapterId, state)?.id);

// The scenarios lane under the events: open shows each slice's Given / When /
// Then, closed is a slim strip with counts. Closed whenever the app opens.
let gwtOpen = false;

export function toggleGwtLane() {
  gwtOpen = !gwtOpen;
  renderBoard();
}

// Close (or open) every book at once
export function setAllChaptersFolded(chapterIds, fold) {
  chapterIds.forEach(id => {
    if (fold) { opened.delete(id); folded.add(id); } else { folded.delete(id); opened.add(id); }
  });
  try {
    localStorage.setItem(FOLD_KEY, JSON.stringify([...folded]));
    localStorage.setItem(OPEN_KEY, JSON.stringify([...opened]));
  } catch (e) { /* storage blocked: just this time */ }
}

// Bookmarked chapters stay open. On a phone, opening a chapter folds the other open ones
// (one at a time), but not the bookmarked ones. Per device, like folds.
const MARK_KEY = 'eventpad_bookmarked_chapters';
let marked = new Set();
try { marked = new Set(JSON.parse(localStorage.getItem(MARK_KEY) || '[]')); } catch (e) { /* storage blocked */ }
const onPhone = () => !!window.matchMedia?.('(max-width: 700px)').matches;

export const isChapterBookmarked = chapterId => marked.has(chapterId);

export function toggleChapterBookmark(chapterId) {
  if (marked.has(chapterId)) marked.delete(chapterId); else marked.add(chapterId);
  try { localStorage.setItem(MARK_KEY, JSON.stringify([...marked])); } catch (e) { /* storage blocked */ }
  renderBoard();
}

export function toggleChapterFolded(chapterId) {
  if (isChapterFolded(chapterId)) {
    folded.delete(chapterId); opened.add(chapterId);
    if (onPhone()) projectState().chapterOrder
      .filter(id => id !== chapterId && !marked.has(id) && !isChapterFolded(id))
      .forEach(id => { opened.delete(id); folded.add(id); });
  }
  else { opened.delete(chapterId); folded.add(chapterId); }
  try {
    localStorage.setItem(FOLD_KEY, JSON.stringify([...folded]));
    localStorage.setItem(OPEN_KEY, JSON.stringify([...opened]));
  } catch (e) { /* storage blocked */ }
  renderBoard();
}

// A chapter or a part let go on the shelf (Arrange Slots says where it may land)
function dropOnShelf(kind, key, slot) {
  const before = getEventCount();
  const refused = (kind === 'part' ? dropPart : dropChapter)(key, slot);
  renderBoard();
  if (refused) showToast(refused);
  else if (getEventCount() > before && canEditCurrent()) toastWithUndo('Chapters arranged');   // let go where it already was: nothing changed, nothing to undo
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// The book's name, first in the bottom bar (the header keeps its buttons); a tap opens its details
export const bookTitle = screen => `<button class="bd-book-title" data-book-title>${escapeHtml(screen.title)}</button>`;

// Quick stats above the board: how big the model is, by kind (all of it, whatever flow is shown)
function renderStats(screen) {
  const box = document.getElementById('boardStats');
  if (!box) return;
  box.innerHTML = boardStats(screen, {
    title: bookTitle(screen),
    chips: statusChips(screen.stageSlices),
    usage: usageButton(getEventStream()),
    focus: focusToggleChip(), // feature: slice-connections
    replay: getEventStream().length > 1 && !document.body.classList.contains('replaying'),
    snapshot: !!historyOf(getEventStream()).snapshot
  });
}

// Scrolled down past the slice headers: a translucent line over the top of the board names the
// slices in view, each over its column, the first of each chapter led by the chapter's name. It
// sits outside the grid and never changes a size, so scrolling can't shift anything
function pinHeads(board) {
  let ov = document.getElementById('boardOverlay');
  if (!ov) { ov = document.createElement('div'); ov.id = 'boardOverlay'; ov.setAttribute('aria-hidden', 'true'); document.body.appendChild(ov); }
  const r = board.getBoundingClientRect();
  const head = board.querySelector('.bd-head');
  const past = r.width > 0 && head && head.getBoundingClientRect().bottom <= r.top + 1;
  ov.classList.toggle('on', !!past);
  if (!past) return;
  ov.style.cssText = `top:${r.top}px;left:${r.left}px;width:${board.clientWidth}px`;
  const lane = 26, w = board.clientWidth;
  // A label sits at the left edge of what is on screen of its span, and stops at the span's end
  const span = (b, html, cls) => {
    const x0 = Math.max(b.left - r.left, lane), x1 = Math.min(b.right - r.left, w);
    return x1 - x0 <= 24 ? '' : `<span class="${cls}" style="left:${x0}px;width:${x1 - x0}px">${html}</span>`;
  };
  // Part, chapter and slice names each keep their own row, stacked in that order; on a phone or a screen too short for them
  // (a quarter of its height at most) only the slice row stays, led by its chapter's name as before
  const rowH = 20, parts = [...board.querySelectorAll('.bd-part-tab')], chapterEls = [...board.querySelectorAll('.bd-chapter')];
  const rows = (parts.length ? 1 : 0) + (chapterEls.length ? 1 : 0) + 1;
  const stacked = rows > 1 && window.innerWidth > 600 && rows * rowH <= window.innerHeight / 4;
  const chapters = chapterEls.map(el => ({ el, b: el.getBoundingClientRect(), name: el.querySelector('.bd-chapter-name')?.textContent || '', named: false }));
  const slices = [...board.querySelectorAll('.bd-head')].map(el => {
    const b = el.getBoundingClientRect();
    const x0 = Math.max(b.left - r.left, lane), x1 = Math.min(b.right - r.left, w);
    if (x1 - x0 <= 24) return '';
    const mid = (b.left + b.right) / 2;
    const ch = stacked ? null : chapters.find(c => !c.named && mid >= c.b.left && mid <= c.b.right);
    if (ch) ch.named = true;
    return `<span class="bo-slice" style="left:${x0}px;width:${x1 - x0}px">${ch ? `<i class="bo-chapter">${escapeHtml(ch.name)} ›</i> ` : ''}${escapeHtml(el.querySelector('.bd-head-text')?.textContent || '')}</span>`;
  });
  const rowsHtml = [];
  if (stacked && parts.length) rowsHtml.push(`<div class="bo-row bo-parts">${parts.map(el => span(el.getBoundingClientRect(), escapeHtml(el.querySelector('.bd-part-tab-name')?.textContent || ''), 'bo-part')).join('')}</div>`);
  if (stacked && chapterEls.length) rowsHtml.push(`<div class="bo-row bo-chapters">${chapters.map(c => span(c.b, `${escapeHtml(c.name)} ›`, 'bo-chapter-name')).join('')}</div>`);
  rowsHtml.push(`<div class="bo-row">${slices.join('')}</div>`);
  ov.innerHTML = rowsHtml.join('');
}
let pinning = false;
function onBoardScroll(e) {
  if (pinning) return;
  pinning = true;
  requestAnimationFrame(() => { pinning = false; pinHeads(e.target); });
}

// A folded chapter's ribbon unrolls to the right of its spine. Near the board's right edge that would
// widen the board (a scrollbar appears, the board shifts, the spine slides from under the pointer, the
// ribbon wraps: a jitter, Jocelyn 2026-11-09), so there it unrolls to the left instead (see aimEndRibbons).
function aimRibbon(e) {
  const spine = e.target.closest?.('.bd-spine');
  const ribbon = spine?.querySelector('.bd-spine-ribbon');
  if (!ribbon) return;
  const room = e.currentTarget.getBoundingClientRect().right - spine.getBoundingClientRect().left;
  if (ribbon.scrollWidth + 4 > room) spine.classList.add('ribbon-left');   // never removed here: aimEndRibbons owns the end of the board
}

// A spine near the end of the board's content gets its label on the left from the start. Unrolling to the right would run past
// the end of the content and widen the board; the browser then scrolls it (snap), the spine slides from under the pointer, the hover
// ends, the board shrinks back, and it repeats: the last chapter's spine flickered (Jocelyn 2026-12-10). That cannot be decided when
// the pointer arrives (the browser has applied :hover, widened and scrolled by then), so it is decided up front, on every draw.
const RIBBON_MAX = 270;   // .bd-spine-ribbon's max-width + its padding and gap
function aimEndRibbons(board) {
  const left = board.getBoundingClientRect().left - board.scrollLeft, end = board.scrollWidth;
  for (const spine of board.querySelectorAll('.bd-spine')) {
    spine.classList.toggle('ribbon-left', spine.getBoundingClientRect().right - left + 6 + RIBBON_MAX > end);
  }
}

// A part's name that is cut off (the tab's two lines, the slipcase's height) is marked data-cut so its full name shows at once on
// hover (CSS, an overlay: styles.css "A cut-off part name"). Marked on every draw and again when the pointer comes in, as it
// depends on the width the name has. A slipcase at the board's end gets its label on the left (data-flip), decided up front like aimEndRibbons.
const TIP_MAX = 360;   // the part-name overlay's max-width (styles.css)
function markCutParts(board) {
  const left = board.getBoundingClientRect().left - board.scrollLeft, end = board.scrollWidth;
  for (const label of board.querySelectorAll('.bd-part-tab-label')) {
    const n = label.querySelector('.bd-part-tab-name');
    label.toggleAttribute('data-cut', !!n && n.scrollHeight > n.clientHeight + 1);
    // the full name runs right of the ‹ (44px in) up to TIP_MAX wide; where that would pass the board's end or the screen it opens to the left
    const x = label.getBoundingClientRect().left;
    label.toggleAttribute('data-flip', x - left + 44 + TIP_MAX > end || x + 44 + TIP_MAX > document.documentElement.clientWidth - 8);
  }
  for (const c of board.querySelectorAll('.bd-part-sliver')) {
    const n = c.querySelector('.bd-part-sliver-name');
    c.toggleAttribute('data-cut', !!n && (n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1));
    c.toggleAttribute('data-flip', c.getBoundingClientRect().right - left + 4 + 240 > end);
  }
}

// A chapter name that is cut off (… ) shows in full in a small floating label under it, on hover or focus; names that fit
// get none. Only here do we know whether it is cut, so the name's box is marked then, and the label is aimed to stay in view.
function aimNameTip(e) {
  const box = e.target.closest?.('.bd-chapter-namebox');
  if (!box) return;
  const name = box.querySelector('.bd-chapter-name');
  const cut = !!name && (name.scrollWidth > name.clientWidth + 1 || name.scrollHeight > name.clientHeight + 1);
  box.toggleAttribute('data-cut', cut);
  if (!cut) return;
  box.style.setProperty('--tip-dx', '0px');
  box.removeAttribute('data-flip');
  const tip = getComputedStyle(box, '::after'), b = box.getBoundingClientRect();
  const w = parseFloat(tip.width) || 0, h = parseFloat(tip.height) || 0, vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const dx = Math.max(8 - b.left, Math.min(0, vw - 8 - (b.left + w)));
  box.style.setProperty('--tip-dx', `${Math.round(dx)}px`);
  if (b.bottom + 4 + h > vh - 8 && b.top - 4 - h > 8) box.setAttribute('data-flip', '');
}

// The gap before each part, a folded part's sliver, and what the tab's column loses to its margins (CSS .bd-part-tab)
const PART_GAP = '26px', SLIVER_W = '70px', TAB_MARGINS = 18, MIN_TAB = 110;

export function renderBoard() {
  updateCheckoutBanner();
  updateSaveChip();   // the ☁ chip in the top bar: Save to library, Saved, Saving…, Not saved
  const board = document.getElementById('board');
  if (!board) return;
  if (!board.dataset.pinned) {
    board.dataset.pinned = '1';
    board.addEventListener('scroll', onBoardScroll, { passive: true });
    board.addEventListener('pointerover', aimRibbon);
    board.addEventListener('focusin', aimRibbon);
    board.addEventListener('pointerover', aimNameTip);
    board.addEventListener('pointerover', () => markCutParts(board));
    board.addEventListener('focusin', aimNameTip);
    initFoldedScreens(board); // feature: folded-screens
  }
  // One replay of the book per draw: the layout and each part's own view read from it
  const state = projectState();
  noteConnectionsDraw(state); // feature: slice-connections
  const layout = boardLayout(state, { folded: isChapterFolded, partFolded: isPartFolded, flowOf: shownFlowOf, arrangeable: canArrangeCurrent() });
  // A field being traced: its stickies are numbered, the rest dimmed, and the strip lists the path
  layout.trace = activeFieldTrace(state);
  layout.gearSpans = gearSpans(state, layout.chapters); // feature: gear-spans
  board.classList.toggle('tracing', !!layout.trace);
  drawTraceStrip(layout.trace);
  board.classList.toggle('has-chapters', layout.hasChapters);
  board.classList.toggle('has-parts', layout.hasParts);
  board.classList.toggle('gwt-open', gwtOpen);
  renderStats(boardCounts(state, { folded: isChapterFolded }));

  let html = boardLaneLabels() + boardScenariosToggle(boardScenariosLabel(), { gwtOpen }) + boardCommentsToggle(boardCommentsLabel(state));

  // Column widths: lane labels, then a slice width per column or a narrow spine
  const widths = ['26px'];
  let col = 2;
  // A part's tab runs over all its columns, and is never wider than the part: empty shelf after its last chapter makes room
  let open = null;
  const endPart = () => {
    if (!open) return;
    // the tab never widens the part past its chapters: it needs room for the ‹ and a few letters, and the name wraps and cuts to fit
    fitTabTrack(widths, open.from, Math.min(open.tab.minWidth, MIN_TAB) + TAB_MARGINS);
    col = widths.length + 1;
    html += partTab(open.tab, { col: open.col, span: widths.length - open.from, draggable });
    open = null;
  };
  const draggable = layout.arrangeable;
  layout.chapters.forEach(chapter => {
    if (chapter.startsPart) {
      endPart();
      widths.push(PART_GAP);
      col++;
      if (chapter.hiddenByPart) {
        // folded: no tab, the part is one slipcase as wide as its column
        html += partSliver(boardPartSliver(state, chapter.startsPart), { col: col++, draggable });
        widths.push(SLIVER_W);
      } else open = { tab: boardPartTab(state, chapter.startsPart), col, from: widths.length };
    }
    if (chapter.hiddenByPart) return;
    if (chapter.folded) {
      const spine = boardSpineBands(state, chapter);
      html += boardSpine(spine, { col: col++, draggable });
      // A spine's own width, wider when its name needs a second line. Not max-content: Safari
      // sizes vertical text by its full length, so the spine took the whole board there
      const len = spine.name.length;
      widths.push(len > 60 ? '100px' : len > 26 ? '76px' : '52px');
      return;
    }
    const span = Math.max(chapter.columns.length, 1);
    widths.push(...Array(span).fill('var(--col-w)'));
    if (!chapter.loose) html += boardChapterHead(boardChapterHeading(state, chapter, shownFlowOf), { col, bookmarked: isChapterBookmarked(chapter.id), draggable,
      links: chapterWorkLinkChip(chapterWorkLink(state, chapter.id)), // feature: work-item-links
      context: chapterContextTagChip(chapterContextTag(state, chapter.id)), // feature: chapter-context
      steps: chapterStepsStripButton(chapterStepsStrip(state, chapter.id)), // feature: seven-steps
    });
    html += chapterExternalBackdropBand(chapterExternalBackdrop(state, chapter.id), { col, span }); // feature: chapter-context
    if (chapter.empty) {
      html += boardEmptyChapter(boardChapterToAddTo(state, chapter), { col });
      col++;
      return;
    }
    chapter.columns.forEach(c => {
      html += boardSliceHeader(boardSliceHeaderFields(state, c), { col })
        + [0, 1, 2].map(l => boardLane(boardLaneStickies(state, c, l, layout), { col })).join('')
        + boardScenarios(boardScenariosCell(state, c), { col, open: gwtOpen })
        + (layout.hasComments ? boardComments(boardOpenThreads(state, c), { col }) : '');
      col++;
    });
  });
  endPart();

  // New slices and chapters come from the floating + button; an empty board points at it
  const hidden = filteredOutNotice(state);   // a filter that hides every slice of a book that has some says so, with Show all
  if (hidden.visible) {
    html += `<div class="bd-new" style="grid-column: ${col}; grid-row: 3 / span 3">${filteredOutNoticeLine(hidden)}</div>`;
    widths.push('var(--col-w)');
  } else if (layout.emptyHint !== null) {
    html += `<div class="bd-new" style="grid-column: ${col}; grid-row: 3 / span 3"><span class="bd-new-hint">${layout.emptyHint}</span></div>`;
    widths.push('var(--col-w)');
  } else if (layout.firstRun) {
    html += `
      <div class="bd-new" style="grid-column: ${col}; grid-row: 3 / span 3">
        <span class="bd-new-hint">Tap <b>＋</b> to add your first slice. Start with something a user <b>does</b>: that's a state change.</span>
      </div>`;
    widths.push('var(--col-w)');
  } else {
    // Room to scroll the last column clear of the floating button
    widths.push('64px');
  }

  board.style.gridTemplateColumns = widths.join(' ');
  board.innerHTML = html;
  armDrag(board, { slotsFor: (kind, key) => arrangeSlots(state, kind, key), onDrop: dropOnShelf });
  pinHeads(board);
  aimEndRibbons(board);
  markCutParts(board);
}
