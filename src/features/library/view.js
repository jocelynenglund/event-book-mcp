// ===========================================
// LIBRARY - View (SV: View Library)
// Every model on this device as a shelf of books: the model's chapters are
// the books on its shelf (thicker for more slices), a model without chapters
// is one book. Tap a shelf to open it.
// ===========================================

import { openShareSheet } from '../shareImage/sheet.js';
import { listReferences } from '../references/store.js';
import { openReferenceBook } from '../references/sheet.js';
import { renderShelfImage } from './shelfImage.js';
import { renderBookcaseImage } from './bookcaseImage.js';
import { shareThemeSwitchPart } from '../shareImage/shareImage.parts.js';
import { shareThemeSwitch } from '../shareImage/shareThemeSwitch.read.js';
import { lookNow, lookFor } from '../shareImage/shareLook.js';
import { createShareLink, linkError } from '../shareLink/link.js';
import { copyText } from '../../ui/clipboard.js';
import { formatBytes } from '../../ui/bytes.js';
import { listModels, readModelEvents, bookStamps, modelSize, historyOf, getCurrentModelId, openModel, createModel, duplicateModel, deleteModel, setModelStartIn, openedAt, workedOn, markOpened } from '../../core/eventStore.js';
import { getNewModelStartIn } from '../../ui/feed.js';
import { bookState } from '../../core/projections.js';
import { showSheet, hideAllSheets } from '../../ui/sheets.js';
import { showToast } from '../../ui/toast.js';
import { escapeHtml } from '../board/view.js';
import { openModelNameSheet } from '../board/sheets.js';
import { nameModel } from '../board/command.js';
import { rememberPair, openComparePicker } from '../compare/view.js';
import { sourceSummary, repoUrl, repoName } from '../../core/source.js';
import { footMark, footIcon, locationText, shelfMenuOption, afterLibraryRender, openMissingBooks } from '../sync/view.js';
import { account, kept, canEdit, isKept, readyToChange, forgetHere, isReviewerAccount } from '../sync/client.js';
import { sharedOf, refreshShared } from '../shared/client.js';
import { verificationResults } from '../verify/command.js';
import { detailsOf } from '../editions/shelves.js';
import { publishRefusal, ordinal } from '../editions/rules.js';
import { publishEdition, startNextDraft } from '../editions/command.js';
import { bookshelfSections } from './sections.js';
import { openCatalog } from './catalogView.js';
import { toggleSection, jumpTo } from './folds.js';
import { showCompare, showBoard } from '../../ui/feed.js';
import { openReplay } from '../replay/replay.js';
import { chooseBookKind } from '../literature/command.js';
import { openBoardSheet } from '../board/sheets/shared.js';
import { editionsSection } from '../buildVersions/view.js';
import { readyToRetire } from '../retire/readyToRetire.read.js';
import { mountHouseSign } from '../house/index.js'; // feature: house
import { stampNewBook, stampOptionHtml, stampFromShelf, imprintColophonHtml } from '../imprint/index.js'; // feature: imprint
import { bookIdHtml, deleteQuestion } from '../bookId/index.js'; // feature: book-id
import { retireBox, retiredShelfBox, retireAnywaySheet } from '../retire/retire.parts.js';
import { retireAnywayConfirm } from '../retire/retireAnywayConfirm.read.js';
import { retirePlan, retirePlanAnyway } from '../retire/command.js';
import { usageSection } from '../usage/view.js';
import { pressSection } from '../press/view.js';
import { rejectMenuEntry } from '../rejectPlan/rejectMenuEntry.read.js'; // feature: reject-plan
import { rejectSection } from '../rejectPlan/rejectPlan.parts.js'; // feature: reject-plan
import { rejectPlan, reopenPlan } from '../rejectPlan/rejectPlan.command.js'; // feature: reject-plan
import { nickname } from '../comments/command.js'; // feature: reject-plan
import { supersedeMenuEntry } from '../supersede/supersedeMenuEntry.read.js'; // feature: supersede
import { supersedeChoices } from '../supersede/supersedeChoices.read.js'; // feature: supersede
import { supersedeButton, supersedeSheet } from '../supersede/supersede.parts.js'; // feature: supersede
import { markSuperseded } from '../supersede/supersede.command.js'; // feature: supersede
import { fillProductInsight } from '../productUsage/view.js';
import { isBuildBook, buildBookApp } from '../buildVersions/rules.js';
import { shelfTag, setShelfTag } from './tags.js';
import { velocitySummaries, velocityOpen, toggleVelocity } from '../velocity/view.js';
import { proppedUp, shelfEvents, propUpBook, putBookBack, isProppedUp } from './propUp.js';
import { libraryScreen, bookFacts, editionText, spineMeta } from './screen.js';
import { publicShelf, firstVisitScreen, publicBookButton, openPublicSheet, openAgentSheet, openDeclineSheet, initPublicLibrary, donationsWaitingCount, publicSamples } from '../publicLibrary/index.js'; // feature: public-library
import { timed } from '../../core/perf.js';
import { homePage } from '../home/home.screen.js'; // feature: home
import { homeTap } from '../home/home.tap.js'; // feature: home
import { homeFilter } from '../home/home.state.js'; // feature: home
import { ensureHomeStyles } from '../home/home.styles.js'; // feature: home
import { newBookButton } from '../home/newBookButton.read.js'; // feature: home
import { homeNewButton, homeEditorsTray } from '../home/home.parts.js'; // feature: home
import { editorsTray } from '../home/editorsTray.read.js'; // feature: home
import { summaryForBook, keepSummariesOf } from '../home/bookSummary.js'; // feature: home
import { retireCounts, fillRetire } from '../home/retireCheck.js'; // feature: home
import { boringOn } from '../boringMode/boring.state.js'; // feature: boring-mode
import { boringTap, quietSearchTap, syncBoringItem, redrawQuietTodo } from '../boringMode/boring.tap.js'; // feature: boring-mode
import { markNewBook } from '../openQuestions/openQuestions.js'; // feature: open-questions

function ago(iso) {
  if (!iso) return '';
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? 'yesterday' : `${days} days ago`;
}

const count = n => n.toLocaleString('en-US');

// What a book's details sheet says about its size and history
function bookMeta(model, state, events) {
  const history = historyOf(events);
  const f = bookFacts(state);
  return [
    f.literature ? `${f.slices} ${f.slices === 1 ? 'paragraph' : 'paragraphs'}` : `${f.slices} ${f.slices === 1 ? 'slice' : 'slices'}`,
    f.chapters ? `${f.chapters} ${f.chapters === 1 ? 'chapter' : 'chapters'}` : '',
    `edited ${ago(model?.updatedAt)}`,
    `<span class="lb-size">${formatBytes(modelSize(model.id))}</span>`,
    sourceSummary(state),
    history.snapshot
      ? `📸 snapshot${history.changes ? ` + ${count(history.changes)} ${history.changes === 1 ? 'change' : 'changes'}` : ''}`
      : `🕘 history · ${count(history.changes)} ${history.changes === 1 ? 'event' : 'events'}`,
    model.startIn === 'outline' ? '📋 plotted' : model.startIn === 'board' || model.startIn === 'pad' ? '🌀 pantsed' : ''
  ].filter(Boolean).join(' · ');
}

// Books that wrap onto a second row stand on a ledge of their own: the last book of every row grows
// to the shelf's edge so the ledge runs across, and the bottom row stands on the plank instead
export function markShelfRows(root = document) {
  root.querySelectorAll('.ed-shelf').forEach(shelf => {
    const books = [...shelf.children];
    books.forEach(b => b.classList.remove('row-end', 'last-row'));
    const bottoms = books.map(b => Math.round(b.offsetTop + b.offsetHeight));
    const last = Math.max(...bottoms, 0);
    books.forEach((b, i) => {
      if (bottoms[i + 1] === undefined || bottoms[i + 1] !== bottoms[i]) b.classList.add('row-end');
      if (bottoms[i] === last) b.classList.add('last-row');
    });
  });
}

// Spine titles are measured in the display font: once it has loaded, set them again
let fontsSettled = false;

// Every book on this device, as the screen takes them: each with its remembered summary (the facts the shelves and the home page draw
// from, kept until the book's events change: features/home/bookSummary.js). Its events and state are read only when something asks // feature: home
// for them (a getter): drawing the shelves from remembered summaries replays no book. (feature: home)
function bookOnDevice(m, stamp, worked = {}) {
  const book = { id: m.id, updatedAt: m.updatedAt, stamp, worked: worked[m.id] || null };
  let events, state;
  Object.defineProperty(book, 'events', { enumerable: true, get: () => events ||= readModelEvents(m.id) });
  Object.defineProperty(book, 'state', { enumerable: true, get: () => state ||= bookState(m.id) });
  book.summary = summaryForBook(m.id, stamp, () => ({ events: book.events, state: book.state }));
  return book;
}
const booksOnDevice = () => {
  const stamps = bookStamps(), models = listModels(), worked = workedOn();
  keepSummariesOf(models.map(m => m.id));
  return models.map(m => bookOnDevice(m, stamps.get(m.id), worked));
};

// The editor's tray again, once a plan's check against its app's newer build has finished (they run after the page is drawn)
function redrawTray() {
  if (!document.body.classList.contains('library-mode') || !document.querySelector('[data-home]')) return;
  const books = booksOnDevice();
  if (boringOn()) { redrawQuietTodo(editorsTray(books, { donations: donationsWaitingCount(), retire: retireCounts(books) })); return; } // feature: boring-mode
  const html = homeEditorsTray(editorsTray(books, { donations: donationsWaitingCount(), retire: retireCounts(books) }));
  const old = document.querySelector('[data-component="Home editor\'s tray"]');
  if (old) old.outerHTML = html; else document.querySelector('.hm-weektoggle')?.insertAdjacentHTML('beforebegin', html); // feature: home
}

// The Library screen for what is on this device now. tag: the shelves' tag chip (the device's, unless said);
// velocity: the books' summaries (null: not wanted, as in a picture)
function shelves({ tag = shelfTag(), velocity = velocitySummaries(), project = null, books = booksOnDevice() } = {}) {
  return libraryScreen(books, {
    kept: account() ? kept() : {}, signedIn: !!account(),
    shared: listModels().filter(m => sharedOf(m.id)).map(m => m.id),
    opened: openedAt(), propped: proppedUp(shelfEvents()), tag, references: listReferences(),
    velocity, velocityOpen: velocityOpen(), project // feature: home
  });
}

// What the shelves last drew, for the catalog's "which shelf"
let shelfOf = {};

// A link's do=retire-anyway (the book is open): the Retire anyway prompt, or a toast saying why there is none
export function openRetireAnyway(id) {
  const events = readModelEvents(id);
  const v = readyToRetire(events, id);
  if (isBuildBook(events)) { showToast("That book isn't a plan, so there is nothing to retire"); return; }
  if (v.retired) { showToast('That plan is already retired'); return; }
  if (!v.canAnyway) { showToast("It's being built right now: retire it when the build is done"); return; }
  if (v.ready) { showToast('Every slice is confirmed built: use Retire plan in its details'); return; }
  openBoardSheet(retireAnywaySheet(retireAnywayConfirm(events, id)));
}

export function renderLibrary() {
  const container = document.getElementById('libraryView');
  if (!container) return;
  if (!fontsSettled && document.fonts?.ready) {
    fontsSettled = true;
    document.fonts.ready.then(() => { if (document.body.classList.contains('library-mode')) renderLibrary(); });
  }
  // feature: public-library: a first visit starts from the public library, not from empty shelves
  const first = firstVisitScreen();   // feature: public-library
  if (first) { shelfOf = {}; container.classList.remove('is-home'); container.innerHTML = first; return; } // feature: home
  const books = timed('home:books', booksOnDevice); // feature: home
  const screen = timed('home:screen', () => shelves({ books, project: homeFilter().project })); // feature: home
  shelfOf = screen.shelfOf;
  // The foot mark (who has the book) is the sync's; the rest is drawn from the screen
  const ui = { foot: id => footMark(id) };
  const pub = publicShelf(); // feature: public-library
  container.classList.add('is-home'); // feature: home
  container.innerHTML = timed('home:page', () => homePage({ books, screen, ui, pub, donations: donationsWaitingCount(), samples: publicSamples(), retire: retireCounts(books), now: new Date() })); // feature: home // feature: public-library
  // The header's own ＋ New (not for a reviewer) and the Refresh of ☰ (when signed in)
  const newSlot = document.getElementById('homeNewSlot'); // feature: home
  if (newSlot) newSlot.innerHTML = homeNewButton(newBookButton({ reviewer: isReviewerAccount() })); // feature: home
  const refresh = document.getElementById('homeRefreshItem'); // feature: home
  if (refresh) refresh.hidden = !screen.signedIn; // feature: home
  syncBoringItem(); // feature: boring-mode
  afterLibraryRender();
  fillRetire(books, { onChange: redrawTray }); // feature: home: what the tray's Retire anyway counts is checked once the page is drawn
  mountHouseSign(container); // feature: house: the publishing house's sign (its own slot, or the top of the bookshelves)
  // The chips pin just under the pinned shelves header: how tall that is here
  const head = container.querySelector('.lb-head');
  if (head) document.documentElement.style.setProperty('--lb-head-h', `${head.offsetHeight}px`);
  else document.documentElement.style.removeProperty('--lb-head-h'); // the home page has no pinned shelves header
  markShelfRows(container);
  // Books shared with this account: fetched onto this device (removed ones taken off), then the shelves again
  refreshShared().then(changed => { if (changed && document.body.classList.contains('library-mode')) renderLibrary(); });
}

let menuModelId = null;

// A published book's next draft already on this device (a copy that says it came from it)
const nextDraftOf = id => listModels().find(m => readModelEvents(m.id).some(e => e.type === 'NextDraftStarted' && e.data?.fromModel === id)) || null;

// A book's tags on its card
const tagsRow = tags => tags?.length ? `<div class="lb-tag-row">${tags.map(t => `<span class="lb-tag">${escapeHtml(t)}</span>`).join('')}</div>` : '';

// Tap a book: what it is, where it lives, how far along, and what you can do with it
function openBookSheet(id) {
  menuModelId = id;
  const shared = sharedOf(id);
  if (shared) {
    const book = bookFacts(bookState(id));
    document.getElementById('boardSheetContent').innerHTML = `
      <div class="ed-sheet-card" data-book="${id}">
        <div class="ed-sheet-kicker">Shared with you</div>
        <div class="ed-sheet-title">${escapeHtml(book.name)}</div>
        <div class="ed-sheet-where">by ${escapeHtml(shared.owner || 'its owner')} · ${shared.role === 'editor' ? 'you can edit names and scenarios, and tick Refined' : shared.canAddScenarios ? 'you can comment and add scenarios' : 'you can comment'}</div>
        ${book.description ? `<p class="lb-info-text">${escapeHtml(book.description)}</p>` : ''}
        ${tagsRow(book.tags)}
        <div class="ed-actions"><button class="ed-btn primary" data-library-action="open" data-model="${id}">Open</button></div>
      </div>`;
    showSheet('boardSheet');
    return;
  }
  const events = readModelEvents(id);
  const state = bookState(id);
  const f = bookFacts(state);
  const d = detailsOf(state);
  const e = f.edition;
  const name = f.name;
  const why = publishRefusal(events, state);
  const mine = canEdit(id);
  const next = e.published ? nextDraftOf(id) : null;
  const build = isBuildBook(events);
  const kept = isKept(id) && account();
  const publish = e.published ? '' : `
      <button class="ed-btn" data-library-action="publish" data-model="${id}" ${why || !mine ? 'disabled' : ''}>Publish ${ordinal(e.edition || 1)} edition</button>`;
  const whyText = e.published ? '' : why ? (why === 'Not every slice is done' ? `${d.total - d.done} of ${d.total} slices aren’t done yet: confirm them in Compare` : why === 'No build compared yet' ? 'Compare a build first, then confirm the slices done' : why) : !mine ? 'Check it out to publish it' : '';
  document.getElementById('boardSheetContent').innerHTML = `
    <div class="ed-sheet-card" data-book="${id}">
      <div class="ed-sheet-kicker">${e.published ? 'Published' : 'Draft'}</div>
      <div class="ed-sheet-title">${escapeHtml(name)}</div>
      <div class="ed-sheet-where">${escapeHtml(locationText(id))}</div>
      ${bookIdHtml(id)}<!-- feature: book-id -->
      ${f.description ? `<p class="lb-info-text">${escapeHtml(f.description)}</p>` : ''}
      ${tagsRow(f.tags)}
      ${imprintColophonHtml(events, 'sheet')}<!-- feature: imprint -->
      <dl class="ed-facts">
        <dt>Slices</dt><dd class="ed-counts">${d.done} of ${d.total} done · ${d.ready} ready · ${d.sketched} sketched</dd>
        ${build && repoUrl(state) ? `<dt>Code</dt><dd class="ed-code"><a href="${escapeHtml(repoUrl(state))}" target="_blank" rel="noopener">${escapeHtml(repoName(state))} ↗</a></dd>` : ''}
        <dt>Last build</dt><dd class="ed-build">${d.lastBuild ? escapeHtml(String(d.lastBuild).slice(0, 7)) : 'not compared yet'}</dd>
        <dt>Edition</dt><dd class="ed-edition">${escapeHtml(editionText(e))}</dd>
        ${f.judged ? (r => `<dt>Verified</dt><dd class="ed-verified">✓ ${r.works} · ✗ ${r.fails} · ${r.untested} to try</dd>`)(verificationResults(state, e.edition)) : ''}
      </dl>
      <p class="lb-meta ed-meta">${bookMeta(listModels().find(m => m.id === id) || { id }, state, events)}</p>
      ${build ? '' : retireBox(readyToRetire(events, id))}
      ${usageSection(events)}
      ${build ? '' : pressSection(state, id)}
      ${build ? '' : replaceHistory(events, id)}
      ${build && buildBookApp(name) === 'eventpad' && account()?.admin ? '<div class="us-insight pu-insight" id="puInsight"></div>' : ''}
      ${editionsSection(events, id, booksOnDevice())}
      <div class="ed-actions ed-primary"><button class="ed-btn primary" data-library-action="open" data-model="${id}">Open</button></div>
      <div class="ed-actions ed-grid">
        <button class="ed-btn" data-library-action="compare-book" data-model="${id}">Compare…</button>
        ${stampOptionHtml(id, 'button')}<!-- feature: imprint -->
        ${!kept && !build ? `<button class="ed-btn" data-sync-action="keep" data-model="${id}">Keep on server (private)</button>` : ''}
        ${kept && !build ? `<button class="ed-btn" data-review-action="open" data-model="${id}">Review &amp; verify…</button>` : ''}
        ${kept && !build && !isReviewerAccount() ? `<button class="ed-btn" data-people-action="open" data-model="${id}">People…</button>` : ''}
        ${publicBookButton(id, { build })}<!-- feature: public-library: build books get none (the press makes them from tests; nobody donates one) -->
        ${build ? '' : publish}
        ${e.published && !build ? `<button class="ed-btn" data-library-action="next-draft" data-model="${id}" ${next ? 'disabled' : ''}>Start next draft</button>` : ''}
        <button class="ed-btn" data-library-action="${isProppedUp(id) ? 'put-back' : 'prop-up'}" data-model="${id}">${isProppedUp(id) ? 'Put back' : 'Prop up'}</button>
      </div>
      ${whyText ? `<p class="ed-why ed-caption">${escapeHtml(whyText)}</p>` : ''}
      <div class="ed-actions ed-quiet-row">
        ${build ? '' : rejectSection(rejectMenuEntry(state), id)}<!-- feature: reject-plan -->
        ${supersedeButton(supersedeMenuEntry(events, id))}<!-- feature: supersede -->
        <button class="ed-btn quiet" data-library-action="menu" data-model="${id}">More…</button>
      </div>
      ${next ? `<p class="ed-why">The ${ordinal(e.edition + 1)} edition is already a draft on your shelves.</p>` : ''}
    </div>`;
  showSheet('boardSheet');
  fillProductInsight(document.getElementById('puInsight'));
}

// Run a command on another book: it opens, the command runs, and the model you had open is open again
function onBook(id, fn) {
  const open = getCurrentModelId();
  if (open !== id) openModel(id);
  const result = fn();
  if (open !== id && listModels().some(m => m.id === open)) openModel(open);
  return result;
}


// ＋ New: a fact book (the model: board, stickies, scenarios) or literature (a story: paragraphs and sentences)
function openNewBookSheet() {
  const option = (action, icon, title, desc) => `
    <div class="sheet-option" data-library-action="${action}">
      <div class="sheet-option-icon" style="background: var(--surface-hover);">${icon}</div>
      <div class="sheet-option-text"><div class="sheet-option-title">${title}</div><div class="sheet-option-desc">${desc}</div></div>
    </div>`;
  openBoardSheet(`
    <div class="sheet-title">A new book</div>
    <div class="sheet-options">
      ${option('new-fact', '🟧', 'Fact book', 'An event model: board, stickies, scenarios and specs')}
      ${option('new-literature', '📖', 'Literature', 'A story: paragraphs and their sentences, read in order. No board, no scenarios')}
    </div>`);
}

function openShelfMenu(id) {
  menuModelId = id;
  const facts = bookFacts(bookState(id));
  document.getElementById('boardSheetContent').innerHTML = `
    <div class="sheet-title">${escapeHtml(facts.name)}</div>
    <div class="sheet-options">
      <div class="sheet-option" data-library-action="rename">
        <div class="sheet-option-icon" style="background: var(--surface-hover);">✏️</div>
        <div class="sheet-option-text"><div class="sheet-option-title">Name &amp; description</div></div>
      </div>
      <div class="sheet-option" data-library-action="share">
        <div class="sheet-option-icon" style="background: var(--surface-hover);">↗</div>
        <div class="sheet-option-text">
          <div class="sheet-option-title">Share…</div>
          <div class="sheet-option-desc">As a picture, slides or a link, without opening it</div>
        </div>
      </div>
      ${shelfMenuOption(id)}
      ${stampOptionHtml(id, 'option')}<!-- feature: imprint -->
      ${facts.literature ? '' : `<div class="sheet-option" data-library-action="compare-book" data-model="${id}">
        <div class="sheet-option-icon" style="background: var(--surface-hover);">↔</div>
        <div class="sheet-option-text">
          <div class="sheet-option-title">Compare with…</div>
          <div class="sheet-option-desc">This book beside another you pick</div>
        </div>
      </div>`}
      <div class="sheet-option" data-library-action="duplicate">
        <div class="sheet-option-icon" style="background: var(--surface-hover);">⧉</div>
        <div class="sheet-option-text">
          <div class="sheet-option-title">Duplicate</div>
          <div class="sheet-option-desc">A copy on a new shelf, to try ideas</div>
        </div>
      </div>
      ${isKept(id) && account() ? `
      <div class="sheet-option" data-library-action="return" style="border-top: 1px solid var(--border); margin-top: 8px; padding-top: 8px;">
        <div class="sheet-option-icon" style="background: var(--surface-hover);">↩</div>
        <div class="sheet-option-text">
          <div class="sheet-option-title">Return to library</div>
          <div class="sheet-option-desc">Checks it in and takes it off this device; it stays in your library to borrow again</div>
        </div>
      </div>` : `
      <div class="sheet-option" data-library-action="delete" style="border-top: 1px solid var(--border); margin-top: 8px; padding-top: 8px;">
        <div class="sheet-option-icon" style="background: #c0392b;">🗑️</div>
        <div class="sheet-option-text">
          <div class="sheet-option-title" style="color: #e74c3c;">Delete model</div>
          <div class="sheet-option-desc">Removes it from this device (export it first to keep a copy)</div>
        </div>
      </div>`}
    </div>`;
  showSheet('boardSheet');
}

// A model's description, from the ⓘ on its shelf label
function openShelfInfo(id) {
  menuModelId = id;
  const facts = bookFacts(bookState(id));
  document.getElementById('boardSheetContent').innerHTML = `
    <div class="sheet-title">${escapeHtml(facts.name)}</div>
    <p class="lb-info-text">${escapeHtml(facts.description)}</p>
    <div class="bd-move-row">
      <button class="sheet-btn secondary" data-library-action="open" data-model="${id}">Open</button>
      <button class="sheet-btn" data-library-action="close">Close</button>
    </div>`;
  showSheet('boardSheet');
}

// ---------- Sharing a shelf: its picture and a link to the model ----------

let shelfShare = null; // { id, name, blob, url, theme }
// The Light / Dark switch above a preview: this share's look, starting as the page's
const themeSwitch = (theme, action) => `<div class="share-theme-row">${shareThemeSwitchPart(shareThemeSwitch({ theme }), `data-library-action="${action}"`)}</div>`;

async function openShelfShare(id) {
  const name = bookFacts(bookState(id)).name;
  shelfShare = { id, name, blob: null, url: null, theme: lookNow() };
  document.getElementById('boardSheetContent').innerHTML = `
    <div class="sheet-title">Share shelf <span class="bd-sheet-sub">${escapeHtml(name)}</span></div>
    ${themeSwitch(shelfShare.theme, 'shelf-theme')}
    <div class="share-preview-wrap"><img id="shelfSharePreview" alt="The shelf of ${escapeHtml(name)}"></div>
    <button class="sheet-btn" data-library-action="shelf-share-go">Share picture + link</button>
    <div class="share-secondary">
      <button class="share-small" data-library-action="shelf-copy-link">🔗 Copy link</button>
      <button class="share-small" data-library-action="shelf-download">⬇ Download</button>
    </div>
    <div class="lb-share-link" id="shelfLinkBox" hidden></div>
    <button class="lb-share-more" data-library-action="share-more">More options: the board as a picture, slides, one chapter…</button>`;
  showSheet('boardSheet');
  await drawShelf();
}

async function drawShelf() {
  const share = shelfShare, theme = share.theme;
  share.blob = null;
  const canvas = await renderShelfImage(share.id, lookFor(theme));
  const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
  if (shelfShare !== share || share.theme !== theme) return; // another look (or sheet) took over
  share.blob = blob;
  const img = document.getElementById('shelfSharePreview');
  if (img) img.src = URL.createObjectURL(blob);
}

// The switch's tap, on either library sheet: mark it, then draw again in that look
function setShareTheme(share, theme, action, draw) {
  if (!share || share.theme === theme) return;
  share.theme = theme;
  document.querySelector('#boardSheetContent .share-theme-row').innerHTML = shareThemeSwitchPart(shareThemeSwitch({ theme }), `data-library-action="${action}"`);
  draw();
}

const shelfFileName = () => (shelfShare.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'model') + '-shelf.png';

// The link is made once per sheet (each one uploads a copy of the model)
async function shelfLink() {
  if (!shelfShare.url) {
    shelfShare.url = await createShareLink(readModelEvents(shelfShare.id), shelfShare.id);
    const box = document.getElementById('shelfLinkBox');
    if (box) { box.textContent = shelfShare.url; box.hidden = false; }
  }
  return shelfShare.url;
}

async function shareShelf() {
  if (!shelfShare?.blob) return;
  let url;
  try { url = await shelfLink(); } catch (e) { showToast(linkError(e)); return; }
  const file = new File([shelfShare.blob], shelfFileName(), { type: 'image/png' });
  const text = `${shelfShare.name}: an event model made with Event Book ${url}`;
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: shelfShare.name, text }); } catch (e) { /* dismissed */ }
  } else if (navigator.share) {
    try { await navigator.share({ title: shelfShare.name, text, url }); } catch (e) { /* dismissed */ }
  } else {
    downloadShelf();
    showToast(await copyText(url) ? 'Picture downloaded, link copied' : 'Picture downloaded');
  }
}

async function copyShelfLink() {
  try {
    const url = await shelfLink();
    showToast(await copyText(url) ? 'Link copied' : 'Link ready below');
  } catch (e) { showToast(linkError(e)); }
}

function downloadShelf() {
  if (!shelfShare?.blob) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(shelfShare.blob);
  a.download = shelfFileName();
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// ---------- Sharing the bookshelves: a picture of the whole bookcase ----------

const BOOKCASE_CHOICES = [['all', 'All shelves'], ['published', 'Published'], ['drafts', 'Drafts']];
let bookcaseShare = null; // { pick, blob, count }

// The shelves to draw: the published editions and the drafts (books shared with you aren't yours to show),
// each in alphabetical order, as plain specs for the picture
// The picture's shelves, as the bookshelves screen has them: a book checked out elsewhere is on
// the On loan shelf (there only when there are some), not among Published or Drafts
const loanedIds = models => new Set(bookshelfSections(models, account() ? kept() : {}).library
  .filter(b => b.status === 'on-loan' || b.status === 'on-loan-agent').map(b => b.id));

export function bookcaseSections(pick) {
  const placed = Object.fromEntries(shelves({ tag: null, velocity: null }).sections.map(sec => [sec.key, [...sec.propped, ...sec.recent, ...sec.standing]]));
  return [['published', 'Published'], ['drafts', 'Drafts'], ...(placed.onloan ? [['onloan', 'On loan']] : [])]
    .filter(([kind]) => placed[kind] && (pick === 'all' || pick === kind)).map(([kind, plaque]) => ({
      kind, plaque,
      books: placed[kind].map(b => ({ ...b, name: b.title, meta: spineMeta(b), mark: footIcon(b.id) }))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }))
    }));
}

async function openBookcaseShare() {
  bookcaseShare = { pick: 'all', format: 'tall', blob: null, count: 0, theme: lookNow() };
  document.getElementById('boardSheetContent').innerHTML = `
    <div class="sheet-title">Share the bookshelves</div>
    <div class="share-format bc-choices" role="group" aria-label="What to include">
      ${[...BOOKCASE_CHOICES, ...(loanedIds(listModels()).size ? [['onloan', 'On loan']] : [])].map(([k, l]) => `<button data-library-action="bookcase-pick" data-pick="${k}" class="${k === 'all' ? 'active' : ''}" aria-pressed="${k === 'all'}">${l}</button>`).join('')}
    </div>
    <div class="share-format bc-formats" role="group" aria-label="Shape">
      ${[['tall', 'Tall'], ['square', 'Square 1:1']].map(([k, l]) => `<button data-library-action="bookcase-format" data-format="${k}" class="${k === 'tall' ? 'active' : ''}" aria-pressed="${k === 'tall'}">${l}</button>`).join('')}
    </div>
    ${themeSwitch(bookcaseShare.theme, 'bookcase-theme')}
    <div class="share-preview-wrap"><img id="bookcasePreview" alt="The bookshelves"></div>
    <button class="sheet-btn" data-library-action="bookcase-share-go">Share picture</button>
    <div class="share-secondary">
      <button class="share-small" data-library-action="bookcase-download">⬇ Download</button>
    </div>`;
  showSheet('boardSheet');
  await drawBookcase();
}

function formatBookcase(format) {
  if (!bookcaseShare || bookcaseShare.format === format) return;
  bookcaseShare.format = format;
  document.querySelectorAll('[data-library-action=bookcase-format]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.format === format)); b.classList.toggle('active', b.dataset.format === format); });
  drawBookcase();
}

function pickBookcase(pick) {
  if (!bookcaseShare || bookcaseShare.pick === pick) return;
  bookcaseShare.pick = pick;
  document.querySelectorAll('[data-library-action=bookcase-pick]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.pick === pick)); b.classList.toggle('active', b.dataset.pick === pick); });
  drawBookcase();
}

async function drawBookcase() {
  const share = bookcaseShare, pick = share.pick, format = share.format, theme = share.theme;
  share.blob = null;
  const canvas = await renderBookcaseImage({ sections: bookcaseSections(pick), square: share.format === 'square', look: lookFor(theme) });
  const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
  if (bookcaseShare !== share || share.pick !== pick || share.format !== format || share.theme !== theme) return; // another choice (or sheet) took over
  share.blob = blob;
  const img = document.getElementById('bookcasePreview');
  if (img) img.src = URL.createObjectURL(blob);
}

const bookcaseFileName = () => `bookshelves-${new Date().toISOString().slice(0, 10)}.png`;

async function shareBookcase() {
  if (!bookcaseShare?.blob) return;
  const file = new File([bookcaseShare.blob], bookcaseFileName(), { type: 'image/png' });
  const text = 'My bookshelves, made with Event Book';
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Bookshelves', text }); } catch (e) { /* dismissed */ }
  } else {
    downloadBookcase();
    showToast('Picture downloaded');
  }
}

function downloadBookcase() {
  if (!bookcaseShare?.blob) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(bookcaseShare.blob);
  a.download = bookcaseFileName();
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// Long-press a spine: the book lifts off the shelf and its card opens (full title, edition, what
// you can do), as if you picked it up to browse. A move cancels it (that's a scroll); the tap that
// ends a long press doesn't also open the book.
const LIFT_MS = 450;
let lift = null, lifted = false;
function startLift(e) {
  // A new press: whatever the last long press's own release did (its card may have taken it)
  lifted = false;
  const spine = e.target.closest('.ed-spine[data-model]');
  if (!spine || e.button > 0) return;
  cancelLift();
  lift = { spine, x: e.clientX, y: e.clientY, timer: setTimeout(() => {
    lifted = true;
    spine.classList.add('lifted');
    navigator.vibrate?.(12);
    setTimeout(() => { spine.classList.remove('lifted'); openBookSheet(spine.dataset.model); }, 180);
  }, LIFT_MS) };
}
function moveLift(e) { if (lift && Math.hypot(e.clientX - lift.x, e.clientY - lift.y) > 8) cancelLift(); }
function cancelLift() { if (lift) clearTimeout(lift.timer); lift = null; }

// History: each time an import replaced this book, with a way back to how it was before
// (Replay, at the moment before the replace; ✕ comes back to now)
function replaceHistory(events, id) {
  const rows = events.map((e, i) => ({ e, i })).filter(x => x.e.type === 'BookReplacedFromImport').reverse();
  if (!rows.length) return '';
  return `<div class="ed-history">
    <div class="ed-sheet-kicker">History</div>
    ${rows.map(({ e, i }) => {
      // Before the replace: the events before its snapshot (written in the same breath, just before it)
      const at = events[i - 1]?.type === 'ModelSnapshot' ? i - 1 : i;
      const when = new Date(e.timestamp);
      return `<p class="ed-history-row">Replaced from ${escapeHtml(e.data?.fileName || 'an import')}${isNaN(when) ? '' : ` · ${escapeHtml(when.toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}`}
        <button class="ed-btn" data-library-action="before-replace" data-model="${id}" data-at="${at}">See it as it was before</button></p>`;
    }).join('')}
  </div>`;
}

// The catalog's books
function catalogBooks() {
  const worked = workedOn();   // feature: catalog recency (the same per-device times as Recent / On Your Desk)
  return shelves({ velocity: null }).books.map(b => ({ id: b.id, name: b.title, description: b.description, tags: b.tags,
    chapters: b.chapters, shelf: shelfOf[b.id] || 'Drafts', slices: b.slices, updatedAt: b.updatedAt, worked: worked[b.id] || null }));
}

function handleClick(e) {
  if (lifted) { lifted = false; if (e.target.closest('.ed-spine')) { e.preventDefault(); return; } }
  const t = e.target.closest('[data-library-action]');
  if (!t) return;
  const a = t.dataset.libraryAction;
  const id = t.dataset.model || menuModelId;
  if (homeTap(t, a, { render: renderLibrary, books: booksOnDevice, after: markShelfRows })) return; // feature: home
  if (boringTap(t, a, { render: renderLibrary })) return; // feature: boring-mode
  if (a === 'open') { hideAllSheets(); openModel(id); markOpened(id); window.EventPad.showStart(); }
  else if (a === 'catalog') openCatalog(catalogBooks());
  else if (a === 'missing-open') openMissingBooks();
  else if (a === 'velocity') { toggleVelocity(); renderLibrary(); }
  else if (a === 'prop-up' || a === 'put-back') {
    const why = a === 'prop-up' ? propUpBook(id) : putBookBack(id);
    hideAllSheets();
    if (why) { showToast(why); return; }
    renderLibrary();
    showToast(a === 'prop-up' ? 'Propped up at the front of its shelf' : 'Put back in line');
  }
  else if (a === 'tag') { setShelfTag(shelfTag() === t.dataset.tag ? null : t.dataset.tag); renderLibrary(); }
  else if (a === 'before-replace') {
    hideAllSheets();
    openModel(id);
    showBoard();
    setTimeout(() => openReplay(Number(t.dataset.at)), 150);
  }
  else if (a === 'info') openShelfInfo(id);
  else if (a === 'details') openBookSheet(id);
  else if (a === 'stamp-imprint') { hideAllSheets(); stampFromShelf(id); renderLibrary(); } // feature: imprint
  else if (a === 'compare-book') {
    hideAllSheets();
    // This book beside another you pick (no book is open on the shelves)
    setTimeout(() => openComparePicker(id, showCompare), 150);
  }
  else if (a === 'publish') {
    const why = onBook(id, () => publishEdition());
    if (why) { showToast(why); return; }
    hideAllSheets();
    showToast(`Published: ${ordinal(bookFacts(bookState(id)).edition.edition)} edition`);
    window.EventPad.showLibrary();
  }
  else if (a === 'retire') {
    // Retiring is a change to the plan: a library book is checked out here first; held elsewhere, it can't be
    readyToChange(id).then(why => {
      if (why) { showToast(why); return; }
      const refused = onBook(id, () => retirePlan());
      if (refused) { showToast(refused); return; }
      hideAllSheets();
      showToast('Retired: it moved to the Retired shelf');
      renderLibrary();
    });
  }
  else if (a === 'reject-plan' || a === 'reopen-plan') { // feature: reject-plan
    // Turning a plan down (or back) is a change to the plan: a library book is checked out here first; held elsewhere, it can't be
    const reason = a === 'reject-plan' ? (document.querySelector(`[data-reject-reason="${id}"]`)?.value || '') : ''; // feature: reject-plan
    readyToChange(id).then(why => { // feature: reject-plan
      if (why) { showToast(why); return; } // feature: reject-plan
      const by = nickname() || account()?.email || null; // feature: reject-plan
      const refused = onBook(id, () => a === 'reject-plan' ? rejectPlan({ reason, by }) : reopenPlan({ by })); // feature: reject-plan
      if (refused) { showToast(refused); return; } // feature: reject-plan
      showToast(a === 'reject-plan' ? 'Rejected: it stays on your shelves, set aside' : 'Reopened: a plan again'); // feature: reject-plan
      openBookSheet(id); // feature: reject-plan
      renderLibrary(); // feature: reject-plan
    }); // feature: reject-plan
  }
  else if (a === 'supersede') openBoardSheet(supersedeSheet(supersedeChoices(booksOnDevice(), id))); // feature: supersede
  else if (a === 'supersede-go') { // feature: supersede
    // Marking a build book is the one write it takes: a build is never checked out, so there is nothing to ask for first
    const picked = [...document.querySelectorAll('[data-supersede-pick]:checked')].map(x => x.dataset.supersedePick); // feature: supersede
    const reason = document.querySelector(`[data-supersede-reason="${id}"]`)?.value || ''; // feature: supersede
    const refused = onBook(id, () => markSuperseded({ bookId: id, successors: picked, reason, by: nickname() || account()?.email || null })); // feature: supersede
    if (refused) { showToast(refused); return; } // feature: supersede
    hideAllSheets(); // feature: supersede
    showToast('Superseded: it moved to the Retired shelf'); // feature: supersede
    renderLibrary(); // feature: supersede
  } // feature: supersede
  else if (a === 'open-by-name') { // feature: supersede
    const to = listModels().find(m => (bookState(m.id).modelName || '') === t.dataset.bookName); // feature: supersede
    if (to) { hideAllSheets(); openModel(to.id); window.EventPad.showStart(); } else showToast(`${t.dataset.bookName} isn't on this device yet`); // feature: supersede
  } // feature: supersede
  else if (a === 'retire-anyway') {
    // The owner's word: the app's own sheet lists what isn't confirmed, nothing happens until Retire
    openBoardSheet(retireAnywaySheet(retireAnywayConfirm(readModelEvents(id), id)));
  }
  else if (a === 'retire-anyway-go') {
    readyToChange(id).then(why => {
      if (why) { showToast(why); return; }
      const refused = onBook(id, () => retirePlanAnyway());
      if (refused) { showToast(refused); return; }
      hideAllSheets();
      showToast('Retired on your word: it moved to the Retired shelf');
      renderLibrary();
    });
  }
  else if (a === 'next-draft') {
    const inLibrary = document.body.classList.contains('library-mode');
    const open = getCurrentModelId();
    if (open !== id) openModel(id);
    const why = startNextDraft();
    if (why) { showToast(why); return; }
    hideAllSheets();
    if (inLibrary) { openModel(open); window.EventPad.showLibrary(); }
    else window.EventPad.showStart();
    showToast('Next draft started: a copy to change');
  }
  else if (a === 'reference') openReferenceBook(t.dataset.ref);
  else if (a === 'close') hideAllSheets();
  else if (a === 'new') openNewBookSheet();
  else if (a === 'new-fact' || a === 'new-literature') {
    hideAllSheets();
    const where = getNewModelStartIn();   // Pantser (the Pad) unless Plotter was the last pick
    const fresh = createModel();
    markNewBook(fresh);   // feature: open-questions
    stampNewBook();   // feature: imprint: a new book carries the press's mark
    setModelStartIn(fresh, where);
    chooseBookKind({ kind: a === 'new-fact' ? 'fact' : 'literature' });
    window.EventPad.showStart(where);
    openModelNameSheet({ isNew: true });
  }
  else if (a === 'public-sheet') openPublicSheet(id);   // feature: public-library
  else if (a === 'hand-over') openAgentSheet();   // feature: public-library
  else if (a === 'decline-donation') openDeclineSheet(t.dataset.donation);   // feature: public-library
  else if (a === 'menu') openShelfMenu(id);
  else if (a === 'share') { hideAllSheets(); setTimeout(() => openShelfShare(id), 150); }
  else if (a === 'share-bookcase') { hideAllSheets(); setTimeout(() => openBookcaseShare(), 150); }
  else if (a === 'bookcase-pick') pickBookcase(t.dataset.pick);
  else if (a === 'bookcase-format') formatBookcase(t.dataset.format);
  else if (a === 'bookcase-theme') setShareTheme(bookcaseShare, t.dataset.shareTheme, a, drawBookcase);
  else if (a === 'shelf-theme') setShareTheme(shelfShare, t.dataset.shareTheme, a, drawShelf);
  else if (a === 'bookcase-share-go') shareBookcase();
  else if (a === 'bookcase-download') downloadBookcase();
  else if (a === 'shelf-share-go') shareShelf();
  else if (a === 'shelf-copy-link') copyShelfLink();
  else if (a === 'shelf-download') downloadShelf();
  else if (a === 'share-more') { hideAllSheets(); setTimeout(() => openShareSheet(shelfShare.id), 150); }
  else if (a === 'rename') {
    // Named from the library, staying in the library: the model you had open is open again after Save.
    // A library book checked in is checked out here first (a rename is a change); held elsewhere, it can't be.
    const open = getCurrentModelId();
    hideAllSheets();
    readyToChange(id).then(why => {
      if (why) { showToast(why); return; }
      openModel(id);
      setTimeout(() => openModelNameSheet({ returnTo: open }), 150);
    });
  }
  // Always against the open board: it's the left side
  else if (a === 'fold') { toggleSection(t.dataset.section); markShelfRows(); }
  else if (a === 'jump') jumpTo(t.dataset.section);
  else if (a === 'duplicate') {
    // The copy goes on a new shelf; the model you had open stays open
    const open = getCurrentModelId();
    hideAllSheets();
    const name = bookState(id).modelName;
    duplicateModel(id);
    nameModel(`${name || 'Untitled model'} (copy)`);
    openModel(open);
    window.EventPad.showLibrary();
    showToast('Duplicated');
  }
  else if (a === 'return') {
    // A library book goes back: checked in with its last changes, off this device, still in the library
    hideAllSheets();
    forgetHere(id).then(() => {
      deleteModel(id);
      window.EventPad.showLibrary();
      showToast('Returned to your library');
    }, e => showToast(`Not returned: couldn't reach your library to send its last changes (${e.message})`));
  }
  else if (a === 'delete') {
    if (!confirm(deleteQuestion(bookState(id).modelName, id))) return; // feature: book-id
    hideAllSheets();
    deleteModel(id);
    window.EventPad.showLibrary();
    showToast('Model deleted');
  }
}

export function initLibrary() {
  initPublicLibrary(() => { if (document.body.classList.contains('library-mode')) renderLibrary(); }); // feature: public-library
  const shelves = document.getElementById('libraryView');
  shelves?.addEventListener('click', handleClick);
  ensureHomeStyles(); // feature: home
  syncBoringItem(); // feature: boring-mode
  // The header's ＋ New, and the share, catalog and refresh of ☰ (the Bookshelves' own buttons)
  document.getElementById('homeNewSlot')?.addEventListener('click', handleClick); // feature: home
  document.getElementById('burgerDropdown')?.addEventListener('click', e => { if (e.target.closest('.hm-only')) { if (e.target.closest('[data-library-action]')) handleClick(e); window.EventPad.toggleBurger(); } }); // feature: home
  ['focusin', 'input', 'focusout'].forEach(t => shelves?.addEventListener(t, e => quietSearchTap(e, query => openCatalog(catalogBooks(), { query })))); // feature: boring-mode
  shelves?.addEventListener('pointerdown', startLift);
  shelves?.addEventListener('pointermove', moveLift);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => shelves?.addEventListener(t, cancelLift));
  // Rows of books wrap with the width: each gets its ledge again
  let rowTimer;
  window.addEventListener('resize', () => { clearTimeout(rowTimer); rowTimer = setTimeout(() => markShelfRows(), 80); });
  // A long press would also bring up the phone's own menu over a spine
  shelves?.addEventListener('contextmenu', e => { if (e.target.closest('.ed-spine')) e.preventDefault(); });
  // The shelf menu lives in the shared board sheet
  document.getElementById('boardSheetContent')?.addEventListener('click', handleClick);
  // On the shelves, / looks a book up (not while typing somewhere)
  document.addEventListener('keydown', e => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || !document.body.classList.contains('library-mode')) return;
    if (e.target.closest?.('input, textarea, [contenteditable="true"]')) return;
    e.preventDefault();
    openCatalog(catalogBooks());
  });
}
