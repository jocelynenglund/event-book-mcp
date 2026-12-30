// ===========================================
// EVENTPAD - Main Entry Point
// ===========================================

import { mark } from './core/perf.js';
import { initStore, loadEventStream, getCurrentModelId, openModel, storageUsage, onAppend } from './core/eventStore.js';
import { installSteps } from './features/feedback/steps.js';
import { leaveOldAddress, tidyMovedMark, moveIn } from './core/moveHouse.js';
import { formatBytes } from './ui/bytes.js';
import { initSheets, showSheet, hideAllSheets } from './ui/sheets.js';
import { initReferences } from './features/references/sheet.js';
import { startUpdateBanner } from './features/updateBanner/updateBanner.js';   // feature: update-banner
import { initBackNav, screenRendered } from './features/backNav/backNav.js';   // feature: back-nav
import { screenOnShow, showChapterPage } from './ui/feed.js';   // feature: back-nav
import { initViewPill } from './ui/viewSwitch.js';
import { render as renderFeed, toggleDetailsView, setOverviewTab, showSliceOnBoard, getView, showLibrary, showBoard, showOutline, showDetails, showPad, showStart, showPreface, startReading, showSlicePage, leaveSlicePage, sliceOpenedFrom, wasInLibrary, isNewVisit, onRender, registerView, showView } from './ui/feed.js';
import { pagesView } from './features/pages/view.js'; // feature: pages
import { readerView } from './features/reader/view.js'; // feature: reader
import { mountAppearance } from './features/appearance/appearance.screen.js'; // feature: appearance

// Features
import { initBoard, openChapterPicker, toggleFabMenu, openUpdatedByPicker, openProcessorInputs, openCellSheet } from './features/board/sheets.js';
import { openEventsSheet } from './features/board/sheets/events.js';
import { initDetails } from './features/details/view.js';
import { initOutline } from './features/outline/view.js';
import { initCopyForAgent } from './features/copyForAgent/copyForAgent.wire.js'; // feature: copy-for-agent
import { copyForAgentMenuOption } from './features/copyForAgent/copyForAgentMenuOption.read.js'; // feature: copy-for-agent
import { copyForAgentOption } from './features/copyForAgent/copyForAgent.parts.js'; // feature: copy-for-agent
import { initSliceConnections } from './features/sliceConnections/sliceConnections.focus.js'; // feature: slice-connections
import { initSliceStage, onStageTap } from './features/sliceStage/sliceStage.sheet.js'; // feature: slice-stage
import { initFieldExamples } from './features/fieldExamples/wire.js'; // feature: field-examples
import { initFactGaps, onFactGapTap } from './features/factGaps/factGaps.sheet.js'; // feature: fact-gaps
import { initWorkItemLinks, onWorkLinkTap } from './features/workItemLinks/workItemLinks.sheet.js'; // feature: work-item-links
import { initChapterContext, onChapterContextTap } from './features/chapterContext/chapterContext.sheet.js'; // feature: chapter-context
import { initSevenSteps, onSevenStepsTap } from './features/sevenSteps/sevenSteps.sheet.js'; // feature: seven-steps
import { initPad } from './features/pad/view.js';
import './features/pad/sketchViews.command.js'; // a screen's { View: fields } boxes follow the view's fields (it listens for field changes)
import { initUndoShortcut } from './features/undo/shortcut.js';
import { initLiterature } from './features/literature/view.js';
import { initWaiting } from './features/literature/waiting.js';
import { initVotes } from './features/literature/votesView.js';
import { initDraftFile, exportDraft } from './features/literature/draftFile.js';
import { initComments } from './features/comments/sheet.js';
import { initReviewClient } from './features/review/client.js';
import { initReviewView, updateReviewChip } from './features/review/view.js';
import { initSharedClient, sharedOf } from './features/shared/client.js';
import { initStatusFilter } from './features/filter/status.js';
import { initUsageStats } from './features/usage/view.js';
import { initSettings, settingsHtml } from './ui/settings.js';
import { initProductUsage } from './features/productUsage/view.js';
import { exportNotation } from './features/export/notation.js';
import { openExportSheet, exportSheetTap } from './features/exportSheet/index.js';
import { modelMdActions } from './features/modelMd/sheet.js'; // feature: model-md
import { reviewOf, canAddScenariosHere } from './features/review/client.js';
import { readyToChange } from './features/sync/client.js';
import { openModelNameSheet } from './features/board/sheets.js';
import { showToast as toastTitle } from './ui/toast.js';
import { account, isKept, isReviewerAccount, keepOnServer, serverIdOfModel, holderOf } from './features/sync/client.js';
import { isAgent } from './features/library/sections.js';
import { copyText } from './ui/clipboard.js';
import { openCheckoutLog } from './features/checkoutLog/checkoutLog.ui.js'; // feature: checkout-log
import { bookWorkLink } from './features/workItemLinks/bookWorkLink.read.js'; // feature: work-item-links
import { workLinkMenuOption } from './features/workItemLinks/workLinkMenuOption.read.js'; // feature: work-item-links
import { bookWorkLinkLine, workLinkMenuOptionRow } from './features/workItemLinks/workItemLinks.parts.js'; // feature: work-item-links

// The book's own menu (⋮ by its title): its name and description; and, for a library book,
// who reviews it (People…) and review / verify links. A book only on this device can be kept
// in the library from here (signing in first if need be), and then those are there too.
function openTitleMenu() {
  const id = getCurrentModelId();
  const inLibrary = isKept(id) && account() && !isReviewerAccount();
  const canKeep = !isKept(id) && !isReviewerAccount();
  const follows = followMenu();
  // A plan's final go: Send to press (its refined slices are built next), or take it back
  const press = !follows || !inLibrary ? null : pressMenu();
  // Two rounds: the chapters and slices first (any book but a build book)
  const st = projectState();
  const structure = !follows || isReviewerAccount() || st.structure?.approved ? 0 : Object.keys(st.slices).length;   // builders take plans from the library: only a library book goes to press
  const option = (action, icon, title, desc, attr = 'data-title-action') => `
    <div class="sheet-option" ${attr}="${action}" data-model="${id}">
      <div class="sheet-option-icon" style="background: var(--surface-hover);">${icon}</div>
      <div class="sheet-option-text"><div class="sheet-option-title">${title}</div><div class="sheet-option-desc">${desc}</div></div>
    </div>`;
  openBoardSheet(`
    <div class="sheet-title">This book</div>
    ${bookInfo(id, st)}
    ${bookWorkLinkLine(bookWorkLink(st), 'Work items')} <!-- feature: work-item-links -->
    ${option('name', '✏️', 'Name &amp; description', 'What it is called, what it is for (its preface) and its tags')}
    ${isReviewerAccount() || sharedOf(id) ? '' : workLinkMenuOptionRow(workLinkMenuOption(st, 'book'))} <!-- feature: work-item-links -->
    ${st.kind === 'literature' ? '' : option('details', '▦', 'Details', 'Every sticky of the book with its fields')}
    ${st.modelDescription ? option('preface', '📖', 'Preface', 'The first page: why this book is being written') : ''}
    ${inLibrary ? option('people', '👥', 'People…', 'Invite reviewers by email; who has joined; remove') : ''}
    ${inLibrary ? option('review', '↗', 'Review &amp; verify…', 'A link for someone without an account: review the plan, or verify the shipped app') : ''}
    ${!isOpenBuild() ? '' : option('plan', '📝', 'Start a plan from this build', 'A new book, its start the build’s model, that follows the app’s build')}
    ${!follows ? '' : follows.following
      ? option('unfollow', '⏹', `Stop following ${escapeHtml(follows.app)}’s build`, 'What is Done stays as it is')
      : option('follow', '🔗', `Follow ${escapeHtml(follows.app || 'an app')}’s build`, 'Each new build marks the slices it has as Done')}
    ${structure ? option('structure', '✓', 'Approve structure', `Round one: these ${structure} slices and their chapters are right; the content (scenarios or paragraphs) comes next`) : ''}
    ${!press ? '' : press.stop
      ? option('press-stop', '⏹', 'Stop the press', 'Take it back before a builder takes it')
      : option('press', '🖨', 'Send to press', press.refused ? escapeHtml(press.refused) : `Your go: its ${press.count} refined ${press.count === 1 ? 'slice is' : 'slices are'} built next`)}
    ${!canKeep ? '' : account()
      ? option('keep', '☁', 'Keep in your library', 'Saved to the server and checked out here; then invite reviewers and send review links')
      : option('keep', '☁', 'Sign in to keep it in your library', 'Then invite reviewers and send review links', 'data-sync-action')}
    ${option('checkout-log', '🧾', 'Who worked on this book', 'Each agent, session and person who made changes, and when: tap one to see the history from there')} <!-- feature: checkout-log -->
    ${option('events', '📋', 'Events of this book', 'Its event log: every change, newest first, tap one to copy it')}
    ${copyForAgentOption(copyForAgentMenuOption(st))} <!-- feature: copy-for-agent -->
    ${option('copy-id', '#', 'Copy book id', `${escapeHtml(bookIdFor(id))}: paste it to an agent (open_model) so it works on this very book`)}
    ${option('close', '▤', 'Close the book', 'Back to the bookshelves')}`);
}

// The id an agent knows the book by: its library id when it's kept there, else this device's
const bookIdFor = id => (isKept(id) ? serverIdOfModel(id) : null) || id;

// Which book this is, so she knows she's in the right place: its name, its id (tap to copy), where
// it lives and who has it, and its size
function bookInfo(id, st) {
  const holder = holderOf(id);
  const where = !isKept(id) ? 'Only on this device'
    : !holder ? '☁ In your library · checked in'
    : holder.you ? '☁ In your library · checked out here'
    : `☁ In your library · checked out ${isAgent(holder) ? `to ${escapeHtml(holder.deviceName || 'an agent')}` : `on ${escapeHtml(holder.deviceName || 'another device')}`}`;
  const n = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  const chapters = st.chapterOrder?.length || 0, slices = Object.keys(st.slices || {}).length;
  return `<div class="bk-info">
      <div class="bk-name">${escapeHtml(st.modelName || 'Untitled model')}</div>
      <button class="bk-id" data-title-action="copy-id" data-model="${id}" title="Copy it, to give an agent">${escapeHtml(bookIdFor(id))} <span aria-hidden="true">⧉</span></button>
      <div class="bk-meta">${where} · ${n(chapters, 'chapter', 'chapters')} · ${n(slices, st.kind === 'literature' ? 'paragraph' : 'slice', st.kind === 'literature' ? 'paragraphs' : 'slices')}</div>
    </div>
    <button class="bk-log" data-title-action="checkout-log">Who worked on this book ›</button> <!-- feature: checkout-log -->
  `;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-title-action]');
  if (!t) return;
  const id = getCurrentModelId();
  const a = t.dataset.titleAction;
  hideAllSheets();
  if (a === 'close') window.EventPad.showLibrary();
  else if (a === 'copy-id') { const bookId = bookIdFor(id); copyText(bookId).then(ok => toastTitle(ok ? `Copied ${bookId}` : `Book id: ${bookId}`)); }
  else if (a === 'preface') window.EventPad.showPreface();
  else if (a === 'details') window.EventPad.showDetails();
  else if (a === 'events') setTimeout(openEventLog, 150);
  else if (a === 'checkout-log') setTimeout(openCheckoutLog, 150); // feature: checkout-log
  else if (a === 'name') readyToChange(id).then(why => why ? toastTitle(why) : setTimeout(() => openModelNameSheet(), 150));
  else if (a === 'people') setTimeout(() => document.dispatchEvent(new CustomEvent('eventpad:people', { detail: id })), 150);
  else if (a === 'review') setTimeout(() => document.dispatchEvent(new CustomEvent('eventpad:reviews', { detail: id })), 150);
  else if (a === 'follow' || a === 'unfollow') readyToChange(id).then(why => why ? toastTitle(why) : a === 'follow' ? followFromMenu() : stopFollowing());
  else if (a === 'structure') readyToChange(id).then(why => {
    const no = why || approveStructure({ by: nickname() || account()?.email || null });
    toastTitle(no || 'Structure approved: the content comes next');
    if (!no) renderFeed();
  });
  else if (a === 'press' || a === 'press-stop') readyToChange(id).then(why => why ? toastTitle(why) : pressFromMenu(a === 'press'));
  else if (a === 'plan') startPlan().then(why => why ? toastTitle(why) : window.EventPad.showOutline());
  else if (a === 'keep') keepOnServer(id)
    .then(r => { toastTitle(`Kept in your library${r?.up ? ` (${r.up} events sent)` : ''}`); setTimeout(openTitleMenu, 150); })
    .catch(err => toastTitle(err.message || 'Could not keep it: try again'));
});
import { initPeopleView } from './features/shared/view.js';
import { initSlicePage } from './features/slicePage/view.js';
import { initImportMatch } from './features/testImport/matchSheet.js';
import { initLive } from './features/live/live.js';
import { initCompare, openComparePicker } from './features/compare/view.js';
import { initPreface } from './features/preface/view.js';
import { initSync } from './features/sync/client.js';
import { openWelcome } from './features/publicLibrary/index.js'; // feature: public-library
import { initSyncView, updateCheckoutBanner, updateSaveChip } from './features/sync/view.js';
import { initLiveBooks } from './features/liveBooks/view.js'; // feature: live-books
import { openBoardSheet } from './features/board/sheets/shared.js';
import { showCompare } from './ui/feed.js';
import { openReplay } from './features/replay/replay.js';
import { initLibrary, openRetireAnyway } from './features/library/view.js';
import { initBuildVersions } from './features/buildVersions/view.js';
import { initFollow, followMenu, followFromMenu, stopFollowing, isOpenBuild, startPlanFromThisBuild as startPlan } from './features/buildVersions/follow.js';
import { escapeHtml } from './features/board/view.js';
import { pressMenu, pressFromMenu } from './features/press/view.js';
import { approveStructure } from './features/article/command.js';
import { nickname } from './features/comments/command.js';
import { initShareImage } from './features/shareImage/sheet.js';
import { initShareLink } from './features/shareLink/link.js';
import { undo, clearAll } from './features/undo/command.js';
import { openHouseRegister } from './features/house/index.js'; // feature: house: About's "The house register"
import { toggleEventLog, openEventLog, copyEvent, copyAllEvents, exportModel, importModel } from './features/eventLog/panel.js';
import { exportForEventmodelers } from './features/eventmodelers/export.js';
import { openPropertySheet, saveProperty, deleteProperty, initProperties } from './features/properties/sheet.js';
import { initTraceStrip } from './features/fieldTrace/strip.js';
import { deleteElement } from './features/deleteElement/command.js';
import { menuStoredAs } from './features/storedElsewhere/sheet.js'; // feature: stored-elsewhere
import { menuPicture, menuRemovePicture } from './features/screenPictures/sheet.js'; // feature: screen-pictures
import { openElementMenu, menuRename, menuProperties, menuScreenText, menuSliceEvents, menuSliceScreen, menuReaders, menuProducer, menuDelete, menuRemoveFromSlice, menuToggleExternal, menuTogglePublished, menuComment, menuToggleTrigger, menuToggleTodo, menuToggleList, menuUpdatedBy, menuProcessorInputs, menuShowElement, menuSetElementFlow } from './features/elementMenu/sheet.js';
import { 
  openAddScenarioSheet, 
  openEditScenarioSheet, 
  submitAddScenario, 
  saveScenario, 
  deleteScenario, 
  initScenarios,
  toggleGivenEvent,
  givenAdd,
  givenAgain,
  givenRemove,
  thenRowAdd,
  thenRowRemove,
  queryClear,
  propItemAdd,
  selectWhenCommand,
  selectThenType,
  selectThenEvent,
  selectThenReadModel
} from './features/scenarios/sheet.js';
import { projectState } from './core/projections.js';
import { isReadOnly } from './features/readOnly/sheet.js';
import { openScenariosSheet } from './features/board/sheets/scenarios.js';

// ===========================================
// GLOBAL API (for onclick handlers in HTML)
// ===========================================

window.EventPad = {
  newChapter: () => openChapterPicker(null),
  showSliceOnBoard,
  openUpdatedByPicker,
  openProcessorInputs,
  showLibrary,
  openRetireAnyway,
  showBoard,
  showOutline,
  showDetails,
  showPad,
  showStart,
  showPreface,
  startReading,
  openCellSheet,
  openEventsSheet,
  
  // undo
  undo,
  clearAll,
  
  // eventLog
  toggleEventLog,
  copyEvent,
  copyAllEvents,
  exportModel,
  exportForEventmodelers,
  importModel,
  openImport: () => document.getElementById('importFileInput').click(),
  
  // feed
  
  // properties
  openPropertySheet,
  saveProperty,
  deleteProperty,
  
  // deleteElement
  deleteElement,
  
  // elementMenu
  openElementMenu,
  menuRename,
  menuProperties,
  menuScreenText,
  menuSliceEvents,
  menuSliceScreen,
  menuReaders,
  menuProducer,
  menuDelete,
  menuRemoveFromSlice,
  menuToggleExternal,
  menuTogglePublished,
  menuStoredAs,
  menuPicture, menuRemovePicture, // feature: screen-pictures
  menuComment,
  menuToggleTrigger,
  menuToggleTodo,
  menuToggleList,
  menuUpdatedBy,
  menuProcessorInputs,
  menuShowElement,
  menuSetElementFlow,
  
  exportNotation,
  ...modelMdActions, // feature: model-md
  exportDraft,
  // burger
  openSettings: () => openBoardSheet(settingsHtml()),
  showWelcome: openWelcome, // feature: public-library: ☰ → About → Welcome page
  showHouseRegister: openHouseRegister, // feature: house: ☰ → About → The house register
  showAbout: () => {
    showSheet('aboutSheet');
    const el = document.getElementById('aboutUsage');
    if (el) storageUsage().then(n => { el.textContent = `Using ${formatBytes(n)} on this device.`; }).catch(() => {});
  },
  // ☰ → Export…: the model in a format, the whole book, files for other tools (src/features/exportSheet/)
  openExport: openExportSheet,
  hideSheets: hideAllSheets,
  toggleBurger: () => {
    const dd = document.getElementById('burgerDropdown');
    if (!dd) return;
    const open = dd.style.display === 'none';
    dd.style.display = open ? 'block' : 'none';
    document.body.classList.toggle('burger-open', open);   // the floating pen and What's-new pill step aside while it is open
  },

  // scenarios
  addScenario: (...args) => { if (!isReadOnly()) openAddScenarioSheet(...args); },
  submitAddScenario,
  // ☰ → Compare: the open board beside a shelf you pick
  compare: () => openComparePicker(getCurrentModelId(), showCompare),
  // ☰ → Replay: on the board, whatever view you were in
  replay: () => { showBoard(); openReplay(); },
  editScenario: (scenarioId) => {
    const state = projectState();
    const scenario = state.scenarios[scenarioId];
    // Not checked out here: the slice's scenarios, to read
    if (scenario && isReadOnly()) { openScenariosSheet(scenario.sliceId, { readOnly: true }); return; }
    if (scenario) {
      const slice = state.slices[scenario.sliceId];
      if (slice) {
        openEditScenarioSheet(scenario, slice);
      }
    }
  },
  saveScenario,
  deleteScenario,
  toggleGivenEvent,
  givenAdd,
  givenAgain,
  givenRemove,
  thenRowAdd,
  thenRowRemove,
  queryClear,
  propItemAdd,
  selectWhenCommand,
  selectThenType,
  selectThenEvent,
  selectThenReadModel,
  
  // Debug console
  toggleDebugConsole
};

// ===========================================
// DEBUG CONSOLE
// ===========================================

let debugLogs = [];
let originalConsoleLog = console.log;

function addDebugLog(message, ...args) {
  const timestamp = new Date().toLocaleTimeString();
  const logText = [message, ...args].map(arg => 
    typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
  ).join(' ');
  
  debugLogs.push({ timestamp, message: logText });
  updateDebugUI();
  
  // Call original console.log
  originalConsoleLog.apply(console, [message, ...args]);
}

function updateDebugUI() {
  const countEl = document.getElementById('debugCount');
  const logsEl = document.getElementById('debugLogs');
  
  if (countEl) countEl.textContent = debugLogs.length;
  if (logsEl) {
    logsEl.innerHTML = debugLogs.map(log => `
      <div class="debug-log-entry">
        <span class="debug-log-time">${log.timestamp}</span>
        ${escapeHtml(log.message)}
      </div>
    `).join('');
    logsEl.scrollTop = logsEl.scrollHeight;
  }
}

function toggleDebugConsole() {
  const console = document.getElementById('debugConsole');
  if (console) {
    console.classList.toggle('expanded');
  }
}

function initDebugConsole() {
  // Show debug console if ?declaw in URL
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has('declaw')) {
    document.getElementById('debugConsole').style.display = 'flex';
    // Override console.log to capture logs
    console.log = addDebugLog;
  }
}

// ===========================================
// INITIALIZATION
// ===========================================

// Back to a screen (the Back button's history, src/features/backNav): the book it was in, then the screen   // feature: back-nav
function restoreScreen(s) {   // feature: back-nav
  if (s.view === 'library') return showLibrary();   // feature: back-nav
  if (s.model && s.model !== getCurrentModelId() && !openModel(s.model)) return showLibrary();   // feature: back-nav
  if (s.view === 'slice') return s.chapter ? showChapterPage(s.chapter) : showSlicePage(s.slice);   // feature: back-nav
  const to = { board: showBoard, details: showOutline, pad: showPad, preface: showPreface }[s.view];   // feature: back-nav
  if (to) return to();   // feature: back-nav
  return s.view === 'compare' ? showBoard() : showView(s.view);   // feature: back-nav
}   // feature: back-nav

async function init() {
  // eventpad.itsybit.se is now eventbook.itsybit.se: the old address sends every visit on, link and all (moveHouse.js)
  if (leaveOldAddress()) return;
  tidyMovedMark();
  // Read before the link features take their parameter out of the address
  const openedByLink = /[?&](m=|pub=|book=|review=|live\b)/.test(location.search);
  const newVisit = isNewVisit();
  initBackNav({ screen: screenOnShow, restore: restoreScreen, openedByLink });   // feature: back-nav: Back stays in the app
  // Models live in IndexedDB: load them all before the first render. Only a slow
  // load says anything.
  const slow = setTimeout(() => {
    const note = document.createElement('div');
    note.id = 'storeLoading';
    note.className = 'store-loading';
    note.textContent = 'Opening your models…';
    document.body.appendChild(note);
  }, 300);
  // On the new address, once: bring over the books this device kept at the old one, before they load
  let movedBooks = null;
  try { movedBooks = await moveIn(); } catch (e) { /* the next visit tries again */ }
  try { await initStore(); } finally {
    clearTimeout(slow);
    document.getElementById('storeLoading')?.remove();
  }

  mark('boot:store'); // the books are in memory
  // Load saved events
  loadEventStream();
  if (movedBooks) setTimeout(() => toastTitle(`Moved ${movedBooks} ${movedBooks === 1 ? 'book' : 'books'} here from eventpad.itsybit.se`), 600);
  
  // Initialize UI components
  initSheets();
  initProperties();
  initTraceStrip();
  initScenarios();
  initDebugConsole();
  mountAppearance({ redraw: () => { if (document.querySelector('[data-appearance-theme]')) window.EventPad.openSettings(); } }); // feature: appearance: ☰ → Settings… → Appearance (System / Light / Dark) and the accent
  initBoard();
  initDetails();
  initOutline();
  initCopyForAgent(); // feature: copy-for-agent
  initSliceConnections(); // feature: slice-connections
  initSliceStage(); // feature: slice-stage
  initFieldExamples({ render: renderFeed, toast: toastTitle }); // feature: field-examples
  document.addEventListener('click', onStageTap, true); // feature: slice-stage
  initWorkItemLinks(); // feature: work-item-links
  initFactGaps(); // feature: fact-gaps
  document.addEventListener('click', onFactGapTap, true); // feature: fact-gaps
  document.addEventListener('click', onWorkLinkTap, true); // feature: work-item-links
  initChapterContext(); // feature: chapter-context
  document.addEventListener('click', onChapterContextTap, true); // feature: chapter-context
  initSevenSteps(); // feature: seven-steps
  document.addEventListener('click', onSevenStepsTap, true); // feature: seven-steps
  initPad();
  registerView(pagesView); // feature: pages
  registerView(readerView); // feature: reader
  initUndoShortcut();
  initLiterature();
  initVotes();
  initWaiting();
  initDraftFile();
  initComments();
  initSlicePage({ showSlicePage, showSliceOnBoard, sliceOpenedFrom });
  initLibrary();
  initBuildVersions();
  initFollow();
  // "‹ Bookshelves" in the header: to the shelves, and back to the open model
  document.getElementById('libraryBtn').addEventListener('click', () => getView() === 'slice' ? leaveSlicePage() : showLibrary());
  document.getElementById('detailsBtn').addEventListener('click', e => {
    const b = e.target.closest('[data-view-switch]');
    if (b) b.dataset.viewSwitch === 'board' ? showBoard() : b.dataset.viewSwitch === 'pad' ? showPad() : b.dataset.viewSwitch === 'outline' ? showOutline() : showView(b.dataset.viewSwitch);
  });
  document.querySelectorAll('.ov-tab').forEach(b => b.addEventListener('click', () => setOverviewTab(b.dataset.tab)));
  initViewPill();
  initShareImage();
  initReferences();
  initShareLink();
  initLive();
  initCompare({ showCompare });
  initPreface({ startReading });
  initSyncView();
  initReviewClient();
  initSharedClient();
  initPeopleView();
  initReviewView();
  initImportMatch();
  // The header's height (two rows, and taller when the title wraps or fonts load): the board fills what's left
  const header = document.querySelector('.header');
  const headerHeight = () => document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
  new ResizeObserver(headerHeight).observe(header);
  headerHeight();
  // ⤢ hides the big header in a book, so the board gets the whole screen; a slim strip with the
  // book's name brings it back. Remembered per device; the bookshelves always show the header.
  const HIDE_KEY = 'eventpad_header_hidden';
  const hideHeader = on => {
    document.body.classList.toggle('header-hidden', on);
    try { localStorage.setItem(HIDE_KEY, on ? '1' : '0'); } catch (e) { /* just this time */ }
  };
  try { if (localStorage.getItem(HIDE_KEY) === '1') document.body.classList.add('header-hidden'); } catch (e) { /* storage blocked */ }
  document.getElementById('hideHeaderBtn').addEventListener('click', () => hideHeader(true));
  document.getElementById('headerStrip').addEventListener('click', () => hideHeader(false));
  // The book's name in the bottom bar: its ⋮ (name, description, …), or, while it reads "Name this book", the name itself
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-book-title]')) return;
    if (!projectState().modelName && !isReadOnly() && getView() !== 'library') { openModelNameSheet(); return; }
    const more = document.getElementById('titleMore');
    (more && !more.hidden ? more : document.getElementById('modelTitle')).click();
  });
  onRender(() => { header.querySelector('.hd-strip-title').textContent = document.getElementById('modelTitle').textContent; });
  onRender(updateCheckoutBanner);
  onRender(updateSaveChip);
  onRender(screenRendered);   // feature: back-nav
  onRender(updateReviewChip);
  initStatusFilter(renderFeed);
  initUsageStats();
  // The feedback widget's "what you just did": screens, taps, the book's event types, crashes (no text)
  installSteps({ currentView: getView, onRender, onAppend });
  initSettings({ openSheet: html => openBoardSheet(html), render: renderFeed });
  initProductUsage({ openSheet: html => openBoardSheet(html), settings: settingsHtml });
  // A review that lets you add scenarios: the board's ＋ Scenario shows on a book that is otherwise read-only
  onRender(() => document.body.classList.toggle('can-add-scenarios', canAddScenariosHere()));
  // ⋮ by a book's title: its name and description (not on the bookshelves, nor on a book you review for someone else)
  const titleMore = document.getElementById('titleMore');
  const homeBtn = document.getElementById('homeBtn');
  homeBtn.addEventListener('click', () => window.EventPad.showLibrary());
  // On a phone the mark is a ‹ (a plain way back to the bookshelves, through the history like every back link)
  const phone = window.matchMedia('(max-width: 700px)');
  const homeName = () => homeBtn.setAttribute('aria-label', phone.matches ? 'Bookshelves' : 'Close the book: back to the bookshelves');
  homeName(); phone.addEventListener('change', homeName);
  onRender(() => {
    const id = getCurrentModelId();
    titleMore.hidden = document.body.classList.contains('library-mode') || !!reviewOf(id) || !!sharedOf(id);
    // The eventPAD mark above a book's title: tap it to close the book (not where a back link shows)
    homeBtn.hidden = document.body.classList.contains('library-mode') || !document.querySelector('.header h1')?.hidden;
    document.getElementById('bookshelvesItem').hidden = !homeBtn.hidden;   // ☰ → Bookshelves only where that button is not shown (a slice page, a compare)
  });
  titleMore.addEventListener('click', openTitleMenu);
  document.getElementById('boardSheetContent').addEventListener('click', exportSheetTap);
  initSync();
  initLiveBooks(); // feature: live-books
  
  // Wire up FAB: quick ＋ Slice / ＋ Chapter on the board, new element in the list
  document.getElementById('fab').onclick = () => toggleFabMenu();
  // The pen is a button for the keyboard too: Enter or Space opens its menu, Escape shuts it
  document.getElementById('fab').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFabMenu(); }
    else if (e.key === 'Escape') toggleFabMenu(false);
  });
  
  
  // Wire up event log toggle
  document.querySelector('.event-log-toggle').onclick = toggleEventLog;
  
  // Wire up copy all button
  document.querySelector('.event-log-header .header-btn').onclick = copyAllEvents;
  
  // Initial render: a new visit starts on the bookshelves (a link opens its book instead);
  // a reload keeps your place
  if (openedByLink) renderFeed(); else if (newVisit || wasInLibrary()) showLibrary(); else renderFeed();
  if (!openedByLink && /[?&]welcome\b/.test(location.search)) openWelcome(); // feature: public-library: ?welcome opens the welcome page

  // Installable as an app, and opens offline (see sw.js)
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* not fatal */ });

  startUpdateBanner();   // feature: update-banner: says so when a newer build is out
  mark('boot:ready');
  document.documentElement.dataset.ready = '1';
  console.log('🟧 EventPad initialized');
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// An open ☰ menu closes on Escape or a tap outside it
(() => {
  const close = () => { const dd = document.getElementById('burgerDropdown'); if (dd && dd.style.display !== 'none') window.EventPad.toggleBurger(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.burger-menu')) close(); }, true);
})();
