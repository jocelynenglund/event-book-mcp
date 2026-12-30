// ===========================================
// PUBLIC LIBRARY - What the rest of the app uses of this feature, and its taps. (feature: public-library, see README.md)
// The books anyone may read: a shelf on the Bookshelves, the first visit that starts from it, and the sheet that puts one
// of your own books there (a snapshot: the model, never comments or names).
// To remove the feature: see README.md.
// ===========================================

import { listModels, openModel, createModel, deleteModel, setModelStartIn, isPreviewing } from '../../core/eventStore.js';
import { bookState } from '../../core/projections.js';
import { account, kept, isKept, syncModel, isReviewerAccount, holderOf, keepOnServer, checkOut } from '../sync/client.js';
import { openBoardSheet } from '../board/sheets/shared.js';
import { bookFacts } from '../library/screen.js';
import { openSharedLinkFromUrl } from '../shareLink/link.js';
import { hideAllSheets } from '../../ui/sheets.js';
import { showToast } from '../../ui/toast.js';
import { publicLibraryShelf } from './publicLibraryShelf.read.js';
import { firstVisitStart } from './firstVisitStart.read.js';
import { welcomePage } from './welcomePage.read.js';
import { publicBookStatus } from './publicBookStatus.read.js';
import { publicBookButton as publicBookButtonView } from './publicBookButton.read.js';
import { publicBookStep } from './publicBookStep.read.js';
import { agentHandover } from './agentHandover.read.js';
import { publicLibraryShelves } from './publicLibraryShelves.read.js';
import { myDonations } from './myDonations.read.js';
import { donationsWaiting } from './donationsWaiting.read.js';
import { donationForm } from './donationForm.read.js';
import { declineDonationForm } from './declineDonationForm.read.js';
import { publicLibraryShelvesPart, myDonationsPart, donationsWaitingPart, donateSheetPart, declineSheetPart } from './donations.parts.js';
import { publicLibraryShelfPart, firstVisitStartPart, welcomePageSectionsPart, publicBookSheetPart, agentHandoverPart, publicBookButtonPart, publicBookStepPart } from './publicLibrary.parts.js';
import { fetchPublicLibrary, fetchPublicStatus, publishPublic, takeDownPublic, takeDownPublicById, donateBook, fetchMyDonations, fetchWaitingDonations, acceptDonation, declineDonation } from './client.js';
import { ensurePublicLibraryStyles } from './publicLibrary.styles.js';
import { isBlankBook, dropUnusedStart, rememberStart } from './startedBook.js';
import { markNewBook } from '../openQuestions/openQuestions.js'; // feature: open-questions
import { theHouse } from '../house/house.command.js'; // feature: house
import { openDeed } from '../house/index.js'; // feature: house
import { stampNewBook } from '../imprint/imprint.command.js'; // feature: imprint
import { pictureCountOf } from '../screenPictures/pictureCount.read.js'; // feature: screen-pictures

export { publicCopyName } from './publicCopyName.rules.js';
export { donorStamp } from './donorStamp.rules.js';
export { stampHtml } from './donations.parts.js';
export { fetchPublicBook } from './client.js';

// The list, fetched once a visit (undefined: not yet; null: not reached)
let entries;
// The donor's donations and the librarian's waiting list (null: none to show or not reached), read with the list
let mine = null, waitingRows = null, loadedFor = '';
let fetching = false;
let draw = () => {};
let sheetFor = null;
// A book was published or taken down: ask for the list again
const refresh = () => { entries = undefined; fetching = false; draw(); };

function load() {
  const who = account()?.token || '';
  if (who !== loadedFor) { loadedFor = who; entries = undefined; mine = waitingRows = null; fetching = false; }
  if (entries !== undefined || fetching) return;
  fetching = true;
  const donations = who ? Promise.all([fetchMyDonations(), account()?.admin ? fetchWaitingDonations() : null]) : Promise.resolve([null, null]);
  Promise.all([fetchPublicLibrary(), donations]).then(([list, [donated, waiting]]) => { entries = list; mine = donated; waitingRows = waiting; fetching = false; draw(); });
}

// ---------- The Bookshelves ----------

// The shelf for the Bookshelves: { section, body } for libraryScreen's section component, or null when there is nothing to show
export function publicShelf() {
  ensurePublicLibraryStyles();
  load();
  const shelves = publicLibraryShelves(entries), donated = myDonations(mine), waiting = donationsWaiting(waitingRows);
  const shown = shelves.count + donated.count + waiting.count;
  if (!shown) return null;
  // The librarian's waiting list first (it wants an answer), then the shelves, then the donor's own list
  return {
    section: { key: 'public', title: shelves.title, count: shown, countText: String(shelves.count), noun: 'book' },
    body: `${donationsWaitingPart(waiting)}${publicLibraryShelvesPart(shelves)}${myDonationsPart(donated)}`,
    rows: shelves.shelves.flatMap(s => s.books), extra: `${donationsWaitingPart(waiting)}${myDonationsPart(donated)}` // feature: boring-mode: the quiet look's table and the lists beside it
  };
}

// What the home page asks of the feature: the books waiting for the librarian (0 for anyone else), and the first books of the public
// library, for a new person's "Open a sample" ([] until the list has come, or when it could not be reached)
export const donationsWaitingCount = () => donationsWaiting(waitingRows).count;
export const publicSamples = (n = 2) => publicLibraryShelf(entries).books.slice(0, n);

// The welcome page opened on purpose (About -> Welcome page, or ?welcome): it stands in for the Bookshelves until they are asked for
let welcome = false;
const bookCounts = () => listModels().map(m => ({ id: m.id, events: isBlankBook(m.id) ? 0 : 1 }));

function leaveWelcome() {
  welcome = false;
  const url = new URL(location.href);
  if (url.searchParams.has('welcome')) { url.searchParams.delete('welcome'); history.replaceState(null, '', url.pathname + url.search + url.hash); }
}

export function openWelcome() {
  welcome = true;
  window.EventPad.hideSheets();
  window.EventPad.showLibrary();
  draw();
  window.scrollTo?.(0, 0);
}

// The first visit in place of the Bookshelves (or the welcome page, when asked for): html, or null when this visitor has books of their own (or an account)
export function firstVisitScreen() {
  ensurePublicLibraryStyles();
  load();
  dropUnusedStart(deleteModel);   // a start card's book left untouched never reaches the shelves
  // An untouched "Untitled model" is not a book of their own; stored events are looked at, not copied
  const view = firstVisitStart({ books: bookCounts(), signedIn: !!account(), welcome });
  if (!view.first && !welcome) return null;
  return firstVisitStartPart({ ...view, shelf: publicLibraryShelfPart(publicLibraryShelf(entries, { tryFirst: true })) })
    + welcomePageSectionsPart(welcomePage());
}

// Whether the Bookshelves are the first visit's (they hide their own header and chips then)
export const isFirstVisit = () => firstVisitStart({
  books: bookCounts(), signedIn: !!account()
}).first;

// ---------- A public book, read only ----------

// Opens a public book: read only, with "Take a copy". By its public id (?pub=, the address that always opens the newest
// version); a donation still waiting has no public id yet, and opens its snapshot (?m=) directly.
export function openPublicBook({ publicId, shareId }) {
  leaveWelcome();
  history.replaceState(null, '', publicId
    ? `${location.pathname}?pub=${encodeURIComponent(publicId)}`
    : `${location.pathname}?m=${encodeURIComponent(shareId)}&from=public`);
  openSharedLinkFromUrl();
}

// A look at a public book is on screen (link.js says so when it opens one, and it ends with the look)
let publicPreview = false;
export const markPublicPreview = on => { publicPreview = !!on; };
export const isPublicPreview = () => publicPreview && isPreviewing();
// What the read-only view calls its way in: a public book is copied, a shared link is added
export const takeCopyLabel = () => (isPublicPreview() ? 'Take a copy' : 'Add to my bookshelves');

// ---------- Starting ----------

// Starts a book of their own where they chose, with no form first: it is "Untitled model" until named (tap its name).
// Nothing is recorded in it, so an untouched one is used again, and is gone once the bookshelves show (startedBook.js).
function startBook(where) {
  const blank = listModels().find(m => isBlankBook(m.id));
  let id;
  if (blank) { openModel(blank.id); id = blank.id; } else id = createModel();
  markNewBook(id);   // feature: open-questions
  stampNewBook();   // feature: imprint
  rememberStart(id);
  leaveWelcome();
  setModelStartIn(id, where);
  window.EventPad.showStart(where);
}

// "Hand it to your AI agent": the sheet with the download, the way to connect an agent, and the import
export function openAgentSheet() {
  openBoardSheet(agentHandoverPart(agentHandover({ hasBook: !isFirstVisit() })));
}

// ---------- The sheet: put one of your books in the public library ----------

// The button on a book's details sheet: always there for a book of your own (the sheet it opens says what is missing).
// Not for a build book (the press makes it from tests: nobody donates one) nor a reviewer's copy.
// (the librarian puts a book there; everyone else donates it)
export const publicBookButton = (id, { build }) =>
  publicBookButtonPart(publicBookButtonView({ id, build, reviewer: isReviewerAccount(), admin: !!account()?.admin }), id);

const serverId = id => kept()[id]?.serverId || id;

// The donor's publishing house, for the credit on a donation (none when the house feature is gone or no house is named yet)
let houseNow = () => null, nameYourHouse = null;
houseNow = theHouse;   // feature: house
nameYourHouse = openDeed;   // feature: house

// The donate sheet: what the donor has typed and picked so far is kept when it is drawn again (a new credit choice, a house just named)
let donateDraft = {}, donateMine = null;
const drawDonate = id => {
  const name = bookState(id).modelName || '';
  const heldHere = !!account() && isKept(id);
  openBoardSheet(donateSheetPart(donationForm({ name, kept: heldHere, signedIn: !!account(), serverId: serverId(id), house: houseNow(), canNameHouse: !!nameYourHouse, ...donateDraft, mine: donateMine || [], pictures: pictureCountOf(id) })));  // feature: screen-pictures
};
const readDonateDraft = () => ({
  ...(document.getElementById('dnTitle') ? { title: document.getElementById('dnTitle').value } : {}),
  ...(document.getElementById('dnNote') ? { note: document.getElementById('dnNote').value } : {}),
  choice: document.querySelector('#boardSheetContent input[name="dnCredit"]:checked')?.value || donateDraft.choice
});

async function openDonateSheet(id) {
  donateDraft = {};
  donateMine = null;
  const heldHere = !!account() && isKept(id);
  if (!heldHere) { drawDonate(id); return; }
  donateMine = await fetchMyDonations();
  drawDonate(id);
}

// The house was named or signed again (the deed closed): the open donate sheet shows the new credit
document.addEventListener('eventpad:house-changed', () => { if (sheetFor && document.querySelector('[data-component="Donate sheet"] #dnTitle')) { donateDraft = { ...donateDraft, ...readDonateDraft(), choice: '' }; drawDonate(sheetFor); } });   // feature: house

// What is in the way of this book going public here, as a Public Book Step view
const stepOf = id => publicBookStep({ id, signedIn: !!account(), kept: !!account() && isKept(id), holder: holderOf(id), admin: !!account()?.admin });

export async function openPublicSheet(id) {
  sheetFor = id;
  const step = stepOf(id);
  if (step.step !== 'ready') { openBoardSheet(publicBookStepPart(step)); return; }
  if (!account()?.admin) { openDonateSheet(id); return; }
  const name = bookState(id).modelName || '';
  const heldHere = !!account() && isKept(id);
  const show = answer => openBoardSheet(publicBookSheetPart(publicBookStatus({ name, kept: heldHere, signedIn: !!account(), answer, address: location.origin + location.pathname, pictures: pictureCountOf(id) })));  // feature: screen-pictures
  if (!heldHere) { show(null); return; }
  show(await fetchPublicStatus(serverId(id)));
}

async function copyPublicLink(url) {
  try { await navigator.clipboard.writeText(url); showToast('Link copied'); }
  catch (e) {
    document.getElementById('plLink')?.select();
    showToast('Select the link and copy it');
  }
}

async function publish(id) {
  const title = document.getElementById('plTitle')?.value || '';
  const blurb = document.getElementById('plBlurb')?.value || '';
  const facts = bookFacts(bookState(id));
  try {
    // The snapshot is made from the server's copy: send what this device has first
    try { await syncModel(id, { force: true }); } catch (e) { /* it is the server's copy that is published */ }
    await publishPublic(serverId(id), { title, blurb, slices: facts.slices, scenarios: facts.scenarios });
    showToast('In the public library');
    refresh();
    await openPublicSheet(id);
  } catch (e) { showToast(e.message || 'Couldn\'t publish it'); }
}

async function takeDown(id) {
  try {
    await takeDownPublic(serverId(id));
    showToast('Taken down');
    refresh();
    await openPublicSheet(id);
  } catch (e) { showToast(e.message || 'Couldn\'t take it down'); }
}

async function donate(id) {
  const facts = bookFacts(bookState(id));
  const form = donationForm({ name: bookState(id).modelName || '', kept: true, signedIn: true, house: houseNow(), ...readDonateDraft() });
  try {
    try { await syncModel(id, { force: true }); } catch (e) { /* it is the server's copy that is offered */ }
    await donateBook(serverId(id), {
      title: document.getElementById('dnTitle')?.value || '', note: document.getElementById('dnNote')?.value || '',
      donorName: form.credit.donorName, credit: form.credit.payload, slices: facts.slices, scenarios: facts.scenarios
    });
    showToast('Donated: the librarian will take a look');
    hideAllSheets();
    refresh();
  } catch (e) { showToast(e.message || 'Couldn\'t donate it'); }
}

// The librarian's reason for sending a donation back: asked on a sheet (the Decline button opens it)
let decliningId = null;
export function openDeclineSheet(donationId) {
  const row = (waitingRows || []).find(d => d.donationId === donationId);
  if (!row) return;
  decliningId = donationId;
  openBoardSheet(declineSheetPart(declineDonationForm(row)));
}

// One tap on a donation: read it, donate, take it down, accept it, send a decline
async function handleDonationTap(t) {
  const a = t.dataset.donationAction, id = t.dataset.donationId;
  try {
    if (a === 'open') openPublicBook({ publicId: t.dataset.publicId, shareId: t.dataset.shareId });
    else if (a === 'donate') await donate(sheetFor);
    else if (a === 'take-down') { await takeDownPublicById(id); showToast('Taken down'); refresh(); }
    else if (a === 'accept') { await acceptDonation(id); showToast('On the Donated shelf'); refresh(); }
    else if (a === 'accept-plain') { await acceptDonation(id, { withoutCredit: true }); showToast('On the Donated shelf, without credit'); refresh(); }
    else if (a === 'name-house') nameYourHouse?.();
    else if (a === 'send-decline') {
      const reason = document.getElementById('dnReason')?.value || '';
      await declineDonation(decliningId, reason);
      hideAllSheets();
      showToast('Sent back, with your reason');
      refresh();
    }
  } catch (e) { showToast(e.message || 'That didn\'t work'); }
}

// The step's button: keep it, or check it out; then the sheet carries on (with the next step, or the form)
async function takeStep(id, doIt) {
  try { await doIt(id); }
  catch (e) { showToast(e.status === 409 ? `On loan to ${e.body?.holder?.deviceName || 'another device'}` : e.message || 'That didn\'t work'); }
  await openPublicSheet(id);
}

function handleTap(e) {
  const don = e.target.closest('[data-donation-action]');
  if (don) { handleDonationTap(don); return; }
  const t = e.target.closest('[data-public-action]');
  if (!t) return;
  const a = t.dataset.publicAction;
  if (a === 'open') openPublicBook({ publicId: t.dataset.publicId, shareId: t.dataset.shareId });
  else if (a === 'start') {
    const key = t.dataset.start;
    startBook(key === 'board' ? 'board' : 'pad');
  }
  else if (a === 'agent-download') { hideAllSheets(); window.EventPad.exportModelMd(); }   // feature: model-md
  else if (a === 'agent-import') window.EventPad.openModelMdImport();   // feature: model-md
  else if (a === 'step-keep') takeStep(t.dataset.model, keepOnServer);
  else if (a === 'step-check-out') takeStep(t.dataset.model, checkOut);
  else if (a === 'publish' || a === 'update') publish(sheetFor);
  else if (a === 'copy-link') copyPublicLink(t.dataset.link);
  else if (a === 'take-down') takeDown(sheetFor);
  else if (a === 'bookshelves') { leaveWelcome(); draw(); window.scrollTo?.(0, 0); }
  else if (a === 'close') hideAllSheets();
}
// rerender: draws the Bookshelves again (when the list arrives, or a book is published or taken down)
export function initPublicLibrary(rerender) {
  draw = rerender;
  ensurePublicLibraryStyles();
  document.getElementById('libraryView')?.addEventListener('click', handleTap);
  document.getElementById('boardSheetContent')?.addEventListener('click', handleTap);
  // A new credit choice shows its stamp at once (the sheet is drawn again with what was typed)
  document.getElementById('boardSheetContent')?.addEventListener('change', e => {
    if (e.target?.name === 'dnCredit' && sheetFor) { donateDraft = { ...donateDraft, ...readDonateDraft() }; drawDonate(sheetFor); }
  });
  // Esc goes back to the bookshelves; so does the header's own Bookshelves button
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && welcome && document.body.classList.contains('library-mode') && !document.querySelector('.sheet-overlay.active')) { leaveWelcome(); draw(); } });
  document.getElementById('libraryBtn')?.addEventListener('click', () => { if (welcome) { leaveWelcome(); draw(); } });
}
