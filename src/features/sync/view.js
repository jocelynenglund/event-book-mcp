// ===========================================
// SYNC - Signing in, the account, invites, and ☁ on the library's shelves
// ===========================================

import { takeLinkTarget, landOnLink, bookOnThisDevice } from '../chapterLinks/chapterLinks.wire.js'; // feature: chapter-links
import { account, kept, isKept, shelfStatus, startSignIn, verifySignIn, signOut, listDevices, revokeDevice, createInvite,
  serverLibrary, learnHolders, keepOnServer, download, onSyncChange, onPulled, syncAll, serverIds,
  holderOf, agentDeviceName, checkOut, checkIn, takeOver, onEditBlocked, isBuildShelf, syncModel, saveFacts } from './client.js';
import { getCurrentModelId, isPreviewing, isFrozenCurrent, canEditCurrent, canArrangeCurrent, openModel } from '../../core/eventStore.js';
import { openBoardSheet } from '../board/sheets/shared.js';
import { hideAllSheets } from '../../ui/sheets.js';
import { escapeHtml } from '../board/view.js';
import { showToast } from '../../ui/toast.js';
import { copyText } from '../../ui/clipboard.js';
import { setReadOnly } from '../readOnly/sheet.js';
import { isAgent } from '../library/sections.js';
import { itsybitMark } from '../../ui/itsybitMark.js';
import { byName } from '../../ui/byName.js';
import { librarySignIn } from './librarySignIn.read.js';
import { librarySignInPill, saveChipButton, checkoutChipButton, missingBookFilterBar, missingBookList as missingBookListPart, missingBooksRowPart, missingBooksSheetPart } from './sync.parts.js';
import { missingBookFilter } from './missingBookFilter.read.js';
import { missingBooksRow } from './missingBooksRow.read.js';
import { missingBooksSheet } from './missingBooksSheet.read.js';
import { missingBookList } from './missingBookList.read.js';
import { saveChip } from './saveChip.read.js';
import { checkoutChip } from './checkoutChip.read.js';
import { reviewOf } from '../review/client.js';
import { liveChipForBook } from '../liveBooks/view.js'; // feature: live-books
import { liveChipButton } from '../liveBooks/liveBooks.parts.js'; // feature: live-books
import { drawLinkLoader, closeLinkLoader } from '../linkLoading/loader.js';
import { linkProblem } from '../linkLoading/linkLoadingState.read.js';

const APP_URL = 'https://eventbook.itsybit.se/';

// The pill beside the ☰ menu: sign in, or who's signed in. Drawn into #syAccount (index.html) and again when the account changes
// Inside a book the pill also carries the book's status: a ring (synced, saving, not saved) and a ✎ when it is checked out here.
export const accountPill = () => librarySignInPill(librarySignIn(account(), bookStatus()));
export function drawAccountPill() { const el = document.getElementById('syAccount'); if (el) el.outerHTML = accountPill(); }

// What the three chips (who has the book, whether it is saved, whether it hears changes live) say about the open book.
// None of it is in the header now: the pill beside ☰ shows the gist, and its sheet shows each as a row you can tap.
function bookStatus() {
  const id = getCurrentModelId();
  if (document.body.classList.contains('library-mode')) return null;
  if (isPreviewing()) return { viewing: true };   // a public or shared copy you only look at: nothing about saving
  const save = saveChip({ ...saveFacts(id), reviewing: !!reviewOf(id) });
  const show = account() && isKept(id) && !isBuildShelf(id);
  const checkout = show ? checkoutChip(holderOf(id)) : null;
  let live = { state: 'hidden' };
  live = liveChipForBook(); // feature: live-books
  return { save, live, checkout };
}

// The rows of the account sheet's "This book" part: who has it (tap to check out or in), saved or not (tap to save now), live or polling
function bookRows() {
  const s = bookStatus();
  if (!s || s.viewing) return '';
  const rows = [s.checkout ? checkoutChipButton(s.checkout, { mark: itsybitMark({ size: 13 }) }) : '', saveChipButton(s.save)];
  rows.push(liveChipButton(s.live)); // feature: live-books
  const html = rows.filter(Boolean).join('');
  return html ? `<div class="bd-sheet-label">This book</div><div class="sy-book-rows">${html}</div>` : '';
}
// Drawn again when the account sheet is open and the rows changed (the same rows are left alone, so a tap is never swallowed)
export function drawBookRows() {
  const slot = document.getElementById('syBookSlot');
  if (!slot) return;
  const html = bookRows();
  if (slot.dataset.drawn !== html) { slot.dataset.drawn = html; slot.innerHTML = html; }
}

// Where a kept shelf is checked out: here (✏️), on another device (🔒), to an agent
// (the itsyBIT mark), or nowhere (☁). icon is HTML.
function holderLabel(modelId) {
  const h = holderOf(modelId);
  if (!h) return { icon: '☁', text: 'Checked in', cls: 'in' };
  if (h.you) return { icon: '✏️', text: 'Checked out here', cls: 'here' };
  if (isAgent(h)) return { icon: itsybitMark({ size: 13 }), text: `On loan to ${h.deviceName || 'an agent'}`, cls: 'away agent' };
  return { icon: '🔒', text: `On loan to ${h.deviceName || 'another device'}`, cls: 'away' };
}

// Who the banner says is editing: "ItsyBOT · Harry" (an old "Claude on <host>" reads as ItsyBOT · <host>)
const agentName = h => agentDeviceName(h?.deviceName).trim() || 'An agent';

// On a library book: borrowed here, checked in, or on loan to another device, plus
// syncing or couldn't (and why). A private book needs none: its section says so.
export function shelfBadge(modelId) {
  const s = shelfStatus(modelId);
  if (!s) return '';
  // Who has it stays readable when a sync fails: the ! says why (offline, …)
  const l = holderLabel(modelId);
  const bad = s.startsWith('error');
  const title = bad ? `Couldn't sync: ${s.replace(/^error: /, '')}` : s === 'syncing' ? 'Syncing' : 'A library book: kept on the server';
  return `<span class="sy-badge ${l.cls}${bad ? ' bad' : ''}" title="${escapeHtml(title)}">${l.icon}${l.cls.includes('agent') ? '' : ' '}${escapeHtml(l.text)}${s === 'syncing' ? ' …' : ''}${bad ? ' <b>!</b>' : ''}</span>`;
}

// The one tiny mark at a book's foot, only when it matters: none = yours to edit (private
// or borrowed), ☁ checked in (read only), 🔒 on loan to a device, the itsyBIT mark on loan
// to Claude. A failed sync adds a !.
// A library book's foot mark, coloured by who has it: ✏️ checked out here (green), ☁ checked in,
// 🔒 or the itsyBIT mark on loan (amber). label: a few words after it, for a book lying flat.
export function footMark(modelId, { label = false } = {}) {
  if (!account() || !isKept(modelId)) return '';
  const h = holderOf(modelId);
  const l = holderLabel(modelId);
  const s = shelfStatus(modelId) || '';
  const bad = s.startsWith('error');
  const words = !h ? 'checked in' : h.you ? 'out here' : isAgent(h) ? agentName(h) : (h.deviceName || 'another device');
  return `<span class="ed-foot-mark ${l.cls}${bad ? ' bad' : ''}" title="${escapeHtml(l.text)}${bad ? ` (couldn't sync: ${escapeHtml(s.replace(/^error: /, ''))})` : ''}" aria-label="${escapeHtml(l.text)}">${l.icon}${label ? `<span class="ed-foot-words">${escapeHtml(words)}</span>` : ''}</span>`;
}

// Just the icon of the foot mark, as text (for the bookcase picture, which names no devices)
export function footIcon(modelId) {
  if (!account() || !isKept(modelId)) return '';
  const h = holderOf(modelId);
  return !h ? '☁' : h.you ? '✏️' : isAgent(h) ? '✦' : '🔒';
}

// Where a book lives, in words, for its details sheet
export function locationText(modelId) {
  if (!account() || !isKept(modelId)) return 'only on this device';
  return holderLabel(modelId).text;
}

// For the shelf's ⋯ menu
export function shelfMenuOption(modelId) {
  const keptHere = isKept(modelId);
  if (keptHere) return account() && !isBuildShelf(modelId) ? checkoutOption(modelId) : '';
  return `
    <div class="sheet-option" data-sync-action="keep" data-model="${modelId}">
      <div class="sheet-option-icon" style="background: var(--surface-hover);">☁</div>
      <div class="sheet-option-text">
        <div class="sheet-option-title">Keep on the server</div>
        <div class="sheet-option-desc">${account() ? 'Syncs with your other devices' : 'Sign in first (email, invite only)'}</div>
      </div>
    </div>`;
}

function checkoutOption(modelId) {
  const h = holderOf(modelId);
  const [action, icon, title, desc] = !h ? ['checkout', '✏️', 'Check out to edit', 'Your other devices can look but not change it']
    : h.you ? ['checkin', '☁', 'Check in', 'Sends your changes; then any device can check it out']
    : ['takeover', '🔒', 'Take over', `Checked out on ${escapeHtml(h.deviceName || 'another device')}`];
  return `
    <div class="sheet-option" data-sync-action="${action}" data-model="${modelId}">
      <div class="sheet-option-icon" style="background: var(--surface-hover);">${icon}</div>
      <div class="sheet-option-text"><div class="sheet-option-title">${title}</div><div class="sheet-option-desc">${desc}</div></div>
    </div>`;
}

// Taking over from another device: what they haven't sent yet stays there.
// From an agent it's taking it back: the agent's next change is refused.
function openTakeOver(modelId) {
  const h = holderOf(modelId);
  if (isAgent(h)) return openBoardSheet(`
    <div class="sheet-title">Take back from ${escapeHtml(h.deviceName || 'the agent')}?</div>
    <p class="sy-p">${escapeHtml(agentName(h))} has it checked out; you'll see their changes as they come. Its next change will be refused. What it sent already is here.</p>
    <button class="sheet-btn" data-sync-action="takeover-yes" data-model="${modelId}">Take back</button>
    <button class="sheet-btn secondary" data-sync-action="close">Not now</button>`);
  openBoardSheet(`
    <div class="sheet-title">Take over from ${escapeHtml(h?.deviceName || 'the other device')}?</div>
    <p class="sy-p">${escapeHtml(h?.deviceName || 'The other device')} has it checked out; you'll see their changes as they come. It's checked out there${h?.since ? ` since ${escapeHtml(new Date(h.since).toLocaleString())}` : ''}. Changes made there that haven't reached the server yet stay on that device and won't come here.</p>
    <button class="sheet-btn" data-sync-action="takeover-yes" data-model="${modelId}">Take over</button>
    <button class="sheet-btn secondary" data-sync-action="close">Not now</button>`);
}

// Read-only, tried to change it: offer to check it out
function openBlocked(modelId) {
  if (isBuildShelf(modelId)) return openBoardSheet(`
    <div class="sheet-title">A build is read only</div>
    <p class="sy-p">It is what the app was built as. Start a plan from it and edit that.</p>
    <button class="sheet-btn" data-title-action="plan" data-model="${modelId}">Start a plan from this build</button>
    <button class="sheet-btn secondary" data-sync-action="close">Not now</button>`);
  const h = holderOf(modelId);
  if (h && !h.you) return openTakeOver(modelId);
  openBoardSheet(`
    <div class="sheet-title">Check it out to edit</div>
    <p class="sy-p">This model is kept on the server, and one device edits it at a time. Check it out here; your other devices can still look at it.</p>
    <button class="sheet-btn" data-sync-action="checkout" data-model="${modelId}">Check out</button>
    <button class="sheet-btn secondary" data-sync-action="close">Not now</button>`);
}

// The book kept on the server: who has it. The chip itself is a row in the account sheet (✎ on the pill beside ☰ says it is yours);
// here: the agent's banner under the header, and the read-only taps' way out (features/readOnly).
export function updateCheckoutBanner() {
  const id = getCurrentModelId();
  const show = account() && !isPreviewing() && isKept(id) && !isBuildShelf(id) && !document.body.classList.contains('library-mode');
  // A published edition is frozen, kept on the server or not
  if (!show) { agentBanner(null, id); setReadOnly(!canEditCurrent() && !document.body.classList.contains('library-mode')); drawBookStatus(); return; }
  const h = holderOf(id);
  const v = checkoutChip(h);
  agentBanner(h, id);
  // Not checked out here: taps only read (features/readOnly)
  setReadOnly(!h?.you || isFrozenCurrent(), v.action, h && !h.you && isAgent(h) ? agentName(h) : null);
  drawBookStatus();
}

// The pill beside ☰ (a ring, ✎) and, while the account sheet is open, its "This book" rows: drawn again when a screen is and when the sync's
// status changes (and when the live link does).
export function drawBookStatus() {
  drawAccountPill();
  drawBookRows();
}

// What a tap on a read-only book's "check it out" does without the chip: the action it would have, and doing it
export const bookHolderAction = () => { const id = getCurrentModelId(); return account() && isKept(id) && !isBuildShelf(id) ? checkoutChip(holderOf(id)).action : null; };
export const checkOutHere = () => checkOut(getCurrentModelId());

// Every screen's draw calls this: the status of the open book, on the pill and in the sheet
export function updateSaveChip() { drawBookStatus(); }

// A tap: keep a book only here in the library, or send a kept one now (at most one tap in 2 s; a running sync is shared)
let lastChipTap = 0;
async function onChipTap(a) {
  if (Date.now() - lastChipTap < 2000) return;
  lastChipTap = Date.now();
  const id = getCurrentModelId();
  try {
    if (a === 'chip-keep') await keepOnServer(id);
    else await syncModel(id, { force: true });
  } catch (e) { showToast(e.message || 'Could not save it: try again'); }
}

// An agent has it checked out: a banner under the header says so, with Take back
function agentBanner(h, modelId) {
  let el = document.getElementById('syAgentBanner');
  if (!h || h.you || !isAgent(h)) { el?.remove(); return; }
  if (!el) {
    el = document.createElement('div'); el.id = 'syAgentBanner'; el.className = 'sy-agent-banner'; el.setAttribute('role', 'status');
    document.querySelector('.header')?.append(el);
  }
  el.innerHTML = `${itsybitMark({ size: 22 })}<span class="sy-agent-text"><b>${escapeHtml(agentName(h))} is editing</b>, read only here</span>
    <button class="sy-agent-back" data-sync-action="takeover" data-model="${escapeHtml(modelId)}">Take back</button>`;
}

// The books not on this device, as the server listed them, and what is picked to narrow them (this visit only)
let missingRows = [];
let missingPick = { q: '', tags: [] };
// The filter bar (search, tag chips) and the list under it, each drawn from its own view
function drawMissingFilter() {
  const slot = document.getElementById('syMissingFilterSlot');
  if (slot) slot.innerHTML = missingBookFilterBar(missingBookFilter(missingRows, missingPick));
}
function drawMissingList() {
  const slot = document.getElementById('syMissingListSlot');
  if (slot) slot.innerHTML = missingBookListPart(missingBookList(missingRows, missingPick));
}
function pickMissingTag(tag) {
  const on = missingPick.tags.includes(tag);
  missingPick = { ...missingPick, tags: on ? missingPick.tags.filter(t => t !== tag) : [...missingPick.tags, tag] };
  drawMissingFilter(); drawMissingList();
}

// After the library is drawn: the shelves on the server that this device doesn't have
async function fillServerOnly() {
  if (!document.getElementById('syMissing') || !account()) return;
  try {
    // On this device already: kept here, by their server id. A private book that happens to
    // have the same id (an old import) isn't it: downloading gives the shelf a book of its own
    const here = new Set(serverIds());
    const rows = await serverLibrary();
    learnHolders(rows);   // the same answer says who holds the books that are here
    const missing = rows.filter(m => !here.has(m.modelId)).sort(byName);
    missingRows = missing;
    // A tag that no book wears any more can't be picked: leave it out
    const wearing = new Set(missing.flatMap(m => m.tags || []));
    missingPick = { ...missingPick, tags: missingPick.tags.filter(t => wearing.has(t)) };
    const box = document.getElementById('syMissing');
    if (box) {
      // One dashed row on the home page; the list itself (search, tags, Download all) opens on its own sheet
      box.innerHTML = missingBooksRowPart(missingBooksRow(missing));
      drawMissingFilter(); drawMissingList();
    }
  } catch (e) { /* offline: the bar still works */ }
}
// The home page's dashed row opens the list of the books not on this device on its own sheet
export function openMissingBooks() {
  openBoardSheet(missingBooksSheetPart(missingBooksSheet(missingRows)));
  drawMissingFilter(); drawMissingList();
}
export function afterLibraryRender() { drawAccountPill(); fillServerOnly(); }

// ---------- Sheets ----------

let pendingEmail = null;
let inviteFromLink = null;

function openSignIn(invite = inviteFromLink) {
  openBoardSheet(`
    <div class="sheet-title">Sign in <span class="bd-sheet-sub">keep models on the server</span></div>
    <p class="sy-p">We email you a 6-digit code. New here? You need an invite code from Jocelyn.</p>
    <label class="ol-add-label" for="syEmail">Email</label>
    <input class="sheet-input" id="syEmail" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com">
    <label class="ol-add-label" for="syInvite">Invite code <span class="ol-add-note">only the first time</span></label>
    <input class="sheet-input" id="syInvite" autocomplete="off" autocapitalize="characters" value="${escapeHtml(invite || '')}" placeholder="e.g. K7M2QX9PRT">
    <button class="sheet-btn" data-sync-action="send">Email me a code</button>`, 'syEmail');
}

function openCode(email) {
  pendingEmail = email;
  openBoardSheet(`
    <div class="sheet-title">Check your email</div>
    <p class="sy-p">A 6-digit code is on its way to <b>${escapeHtml(email)}</b>. It works for 15 minutes.</p>
    <input class="sheet-input sy-code" id="syCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456">
    <button class="sheet-btn" data-sync-action="verify">Sign in</button>
    <button class="sheet-btn secondary" data-sync-action="signin">Use another email</button>`, 'syCode');
}

async function openAccount() {
  const a = account();
  if (!a) return openSignIn();
  openBoardSheet(`
    <div class="sheet-title">☁ ${escapeHtml(a.email)}</div>
    <div id="syBookSlot" class="sy-book"></div>
    <p class="sy-p">Shelves marked “Keep on the server” sync with your other devices.</p>
    ${a.admin ? '<button class="sheet-btn" data-sync-action="invite">Invite someone</button>' : ''}
    <button class="sheet-btn secondary" data-sync-action="sync">Sync now</button>
    <div class="bd-sheet-label">Signed-in devices</div>
    <div id="syDevices" class="sy-devices"><span class="sy-p">Loading…</span></div>
    <button class="sheet-btn secondary sy-signout" data-sync-action="signout">Sign out on this device</button>`);
  drawBookRows();
  try {
    const devices = await listDevices();
    const box = document.getElementById('syDevices');
    if (box) box.innerHTML = devices.map(d => `
      <div class="sy-device"><span>${escapeHtml(d.deviceName || 'Device')}${d.current ? ' <b>(this one)</b>' : ''}<small>${new Date(d.signedInAt).toLocaleDateString()}</small></span>
        ${d.current ? '' : `<button data-sync-action="revoke" data-device="${escapeHtml(d.deviceId)}">Sign out</button>`}</div>`).join('');
  } catch (e) { const box = document.getElementById('syDevices'); if (box) box.innerHTML = `<span class="sy-p">${escapeHtml(e.message)}</span>`; }
}

async function openInvite() {
  try {
    const { code, expiresAt } = await createInvite();
    const link = `${APP_URL}?invite=${encodeURIComponent(code)}`;
    openBoardSheet(`
      <div class="sheet-title">An invite</div>
      <p class="sy-p">Works once, until ${new Date(expiresAt).toLocaleDateString()}. Send the link (or the code).</p>
      <div class="sy-invite-code">${escapeHtml(code)}</div>
      <input class="sheet-input" id="syInviteLink" readonly value="${escapeHtml(link)}">
      <button class="sheet-btn" data-sync-action="copy-invite">Copy the link</button>
      ${navigator.share ? '<button class="sheet-btn secondary" data-sync-action="share-invite">Share…</button>' : ''}`);
  } catch (e) { showToast(e.status === 403 ? 'Only Jocelyn can invite people' : e.message); }
}

async function handle(t) {
  const a = t.dataset.syncAction;
  const model = t.dataset.model || getCurrentModelId();   // the chips in the account sheet name no book: it is the open one
  try {
    if (a === 'chip-keep' || a === 'chip-save') onChipTap(a);
    else if (a === 'signin') openSignIn();
    else if (a === 'account') openAccount();
    else if (a === 'send') {
      const email = document.getElementById('syEmail').value.trim();
      const invite = document.getElementById('syInvite').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) { showToast('That email doesn’t look right'); return; }
      t.disabled = true;
      await startSignIn(email, invite || null);
      openCode(email);
    }
    else if (a === 'verify') {
      const code = document.getElementById('syCode').value.trim();
      t.disabled = true;
      const r = await verifySignIn(pendingEmail, code);
      inviteFromLink = null;
      hideAllSheets();
      showToast(`Signed in as ${r.email || pendingEmail}`);
      window.EventPad.showLibrary();
    }
    else if (a === 'signout') { await signOut(); hideAllSheets(); showToast('Signed out on this device'); }
    else if (a === 'revoke') { await revokeDevice(t.dataset.device); openAccount(); }
    else if (a === 'invite') await openInvite();
    else if (a === 'copy-invite') { const ok = await copyText(document.getElementById('syInviteLink').value); showToast(ok ? 'Invite link copied' : 'Copy it from the box'); }
    else if (a === 'share-invite') navigator.share({ title: 'Event Book invite', url: document.getElementById('syInviteLink').value }).catch(() => {});
    else if (a === 'sync') {
      t.classList.add('spinning');
      await syncAll({ force: true });
      showToast('In step with your library');
      if (document.body.classList.contains('library-mode')) window.EventPad.showLibrary();
    }
    else if (a === 'missing-tag') pickMissingTag(t.dataset.tag);
    else if (a === 'missing-clear') { missingPick = { q: '', tags: [] }; drawMissingFilter(); drawMissingList(); }
    else if (a === 'download-all' || a === 'download-builds') {
      // Every book in the library that isn't here yet (or only its build books), one after another
      const builds = a === 'download-builds';
      const ids = [...document.querySelectorAll(`.sy-missing[data-sync-action=download]${builds ? '[data-build]' : ''}`)].map(b => b.dataset.model);
      const what = n => builds ? (n === 1 ? 'build book' : 'build books') : (n === 1 ? 'book' : 'books');
      t.disabled = true;
      let done = 0;
      for (const id of ids) {
        t.textContent = `⬇ Downloading ${done + 1} of ${ids.length}…`;
        try { await download(id); done++; } catch (e) { /* the rest still come */ }
      }
      showToast(done === ids.length ? `Downloaded ${done} ${what(done)}` : `Downloaded ${done} of ${ids.length}: try again for the rest`);
      window.EventPad.showLibrary();
    }
    else if (a === 'keep') {
      if (!account()) { openSignIn(); return; }
      hideAllSheets();
      const r = await keepOnServer(t.dataset.model);
      showToast(`Donated to your library: borrowed here${r?.up ? ` (${r.up} events sent)` : ''}`);
    }
    else if (a === 'checkout') { hideAllSheets(); await checkOut(model); showToast('Checked out here: edit away'); }
    else if (a === 'checkin') { hideAllSheets(); await checkIn(model); showToast('Checked in: any device can check it out'); }
    else if (a === 'takeover') { openTakeOver(model); return; }
    else if (a === 'takeover-yes') { hideAllSheets(); await takeOver(t.dataset.model); showToast('Checked out here'); }
    else if (a === 'close') hideAllSheets();
    else if (a === 'download') {
      // One book: it opens straight away (no scrolling the shelves to find it)
      await download(t.dataset.model);
      hideAllSheets();
      openModel(t.dataset.model);
      window.EventPad.showStart();
      showToast('Downloaded to this device');
    }
  } catch (e) {
    t.disabled = false;
    const triesLeft = e.body?.triesLeft;
    showToast(e.status === 409 && a === 'checkout' ? `Checked out on ${e.body?.holder?.deviceName || 'another device'}`
      : e.status === 404 && a === 'send' ? 'Keeping models on the server isn’t switched on yet'
      : e.status === 429 ? 'Too many tries: wait a little and try again'
      : e.status === 403 ? (e.body?.error || 'That invite code doesn’t work')
      : triesLeft !== undefined ? `Wrong code (${triesLeft} ${triesLeft === 1 ? 'try' : 'tries'} left)`
      : e.message);
  }
}

export function initSyncView() {
  const params = new URLSearchParams(location.search);
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-sync-action]');
    if (t) handle(t);
  });
  // The search above the books not on this device: the list narrows as it is typed in (the box itself stays)
  document.addEventListener('input', e => {
    if (e.target?.dataset?.syncInput !== 'missing-q') return;
    missingPick = { ...missingPick, q: e.target.value };
    drawMissingList();
  });
  onEditBlocked(id => openBlocked(id));
  // Which section each book is in (private or library) and who has it: a change
  // redraws the bookshelves; otherwise the badges update in place
  const sectionsKey = () => account() ? JSON.stringify(Object.entries(kept()).map(([id, k]) => [id, k.holder ? (k.holder.you ? 'you' : `${k.holder.deviceKind || ''}:${k.holder.deviceName}`) : null])) : '';
  let lastSections = sectionsKey();
  // The board's grips are drawn only where chapters can be arranged: checking a book out (or in) redraws it
  // (unknown until the first change, and per open book: the start-up sync used to settle it, now a quiet start-up doesn't)
  let lastArrangeable = null, lastBook = null;
  drawAccountPill();
  onSyncChange(() => {
    drawAccountPill();
    updateCheckoutBanner();
    updateSaveChip();
    const arrangeable = canArrangeCurrent(), book = getCurrentModelId();
    if ((arrangeable !== lastArrangeable || book !== lastBook) && !document.body.classList.contains('library-mode')) import('../../ui/feed.js').then(m => m.render());
    lastArrangeable = arrangeable; lastBook = book;
    const now = sectionsKey();
    const moved = now !== lastSections;
    lastSections = now;
    if (document.body.classList.contains('library-mode')) {
      if (moved) { window.EventPad.showLibrary(); return; }
      document.querySelectorAll('[data-sync-shelf]').forEach(el => { el.innerHTML = footMark(el.dataset.syncShelf); });
    }
  });
  // Events came down for the open book (another device wrote while it was open here): draw it again
  onPulled(id => { if (id === getCurrentModelId() && !document.body.classList.contains('library-mode')) import('../../ui/feed.js').then(m => m.render()); });
  // An invite link: open sign-in with the code filled in
  if (params.get('invite')) {
    inviteFromLink = params.get('invite');
    params.delete('invite');
    history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash);
    setTimeout(() => openSignIn(inviteFromLink), 300);
  }
  // A book link (?book=<its id in the library>): the book itself, not a copy. Downloaded if it
  // isn't here yet and opened, to read or check out as from the bookshelves
  const book = params.get('book');
  if (book) {
    // do=retire-anyway: the link lands on that book's Retire anyway prompt (an agent sends it when it can't retire a plan itself)
    const then = params.get('do');
    let aim = null;   // &chapter= / &slice=: where in the book the link lands
    aim = takeLinkTarget(params); // feature: chapter-links
    params.delete('book'); params.delete('do');
    history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash);
    setTimeout(() => openBookLink(book, then, aim), 300);
  }
}

async function openBookLink(serverId, then = null, aim = null) {
  // The loader (index.html) has covered the screen since the first paint: it either gives way to the book or says why not
  let id = null;
  id = bookOnThisDevice(serverId); // feature: chapter-links: a book only on this device opens from here, no sign-in
  if (!id && !account()) { drawLinkLoader({ kind: 'book', problem: linkProblem('book', { signedOut: true }) }); openSignIn(); return; }
  try { id = id || await download(serverId); }
  catch (e) { drawLinkLoader({ kind: 'book', problem: linkProblem('book', e) }); return; }
  hideAllSheets();
  openModel(id);
  let landed = false;
  landed = landOnLink(aim); // feature: chapter-links: the chapter or slice the link names
  if (!landed) window.EventPad.showStart();
  closeLinkLoader();
  if (then === 'retire-anyway') window.EventPad.openRetireAnyway(id);
}
