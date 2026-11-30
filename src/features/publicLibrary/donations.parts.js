// ===========================================
// PUBLIC LIBRARY - the donation components. Each draws only from the view it is handed (My Donations, Donations Waiting,
// Public Library Shelves, Donation Form, Decline Donation Form) and marks its root with data-component and data-key.
// (feature: public-library, see README.md)
// ===========================================

import { publicShelfCase } from './publicLibrary.parts.js';

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// A donor's stamp: the credit's words, and the small seal in the donor's house colours when they named a house (plain "Donated": no seal).
// Drawn inside the components that show one (the Donate sheet's preview, the librarian's cards, the donated shelf, the read-only bar).
export function stampHtml(stamp) {
  if (!stamp) return '';
  const seal = stamp.seal;
  return `<span class="pl-stamp${stamp.plain ? ' pl-stamp-plain' : ''}">${seal
    ? `<span class="pl-seal pl-seal-${seal.style}" style="--sb:${seal.bg};--si:${seal.ink};--sr:${seal.ring}" aria-hidden="true">${escapeHtml(seal.initials)}</span>` : ''}<span class="pl-stamp-text">${escapeHtml(stamp.text)}</span></span>`;
}

// The public library's shelves, one under the other: from the librarian, and donated (each book credited on its spine, and stamped
// beneath the shelf: "Shared expenses · Donated by Anna · Lantern Lane Press")
export function publicLibraryShelvesPart(view) {
  if (!view.shown) return '';
  const stamped = s => s.key === 'donated' && s.books.some(b => b.stamp)
    ? `<ul class="pl-stamps" aria-label="Who donated these books">${s.books.filter(b => b.stamp).map(b => `<li><b>${escapeHtml(b.title)}</b>${stampHtml(b.stamp)}</li>`).join('')}</ul>` : '';
  return `<div class="pl-shelves" data-component="Public library shelves" data-key="public-shelves">${view.shelves.map(s => publicShelfCase(s, `data-shelf="${s.key}"`) + stamped(s)).join('')}</div>`;
}

// The donor's list: each book they offered and what became of it. Tap the title to read it; Take down for one that is on the shelf.
export function myDonationsPart(view) {
  if (!view.shown) return '';
  const row = r => `<li class="pl-don pl-don-${r.key}" data-donation="${escapeHtml(r.id)}">
      ${r.canOpen ? `<button class="pl-don-title" data-donation-action="open" data-donation-id="${escapeHtml(r.id)}" data-share-id="${escapeHtml(r.shareId)}" data-public-id="${escapeHtml(r.publicId || '')}">${escapeHtml(r.title)}</button>` : `<span class="pl-don-title">${escapeHtml(r.title)}</span>`}
      <span class="pl-don-status">${escapeHtml(r.status)}${r.reason ? ` · ${escapeHtml(r.reason)}` : ''}</span>
      ${r.canTakeDown ? `<button class="ed-btn pl-don-act" data-donation-action="take-down" data-donation-id="${escapeHtml(r.publicId)}">Take down</button>` : ''}
    </li>`;
  return `<div class="pl-dons" data-component="My donations shelf" data-key="my-donations">
    <h3 class="pl-dons-head">${escapeHtml(view.title)} <i>${view.count}</i></h3>
    <ul class="pl-don-list">${view.rows.map(row).join('')}</ul>
  </div>`;
}

// What the librarian has to decide: each donation, to read, accept or decline
export function donationsWaitingPart(view) {
  if (!view.shown) return '';
  const row = r => `<li class="pl-don pl-don-waiting" data-donation="${escapeHtml(r.id)}">
      <b class="pl-don-title">${escapeHtml(r.title)}</b>
      <span class="pl-don-status">from ${escapeHtml(r.donorName)} · ${escapeHtml(r.size)}</span>
      ${r.note ? `<span class="pl-don-note">${escapeHtml(r.note)}</span>` : ''}
      ${r.stamp ? `<span class="pl-don-stamp">${stampHtml(r.stamp)}</span>` : ''}
      <span class="pl-don-acts">
        <button class="ed-btn pl-don-act" data-donation-action="open" data-donation-id="${escapeHtml(r.id)}" data-share-id="${escapeHtml(r.shareId)}" data-public-id="${escapeHtml(r.publicId || '')}">Open</button>
        <button class="ed-btn primary pl-don-act" data-donation-action="accept" data-donation-id="${escapeHtml(r.id)}">Accept</button>
        ${r.canSkipCredit ? `<button class="ed-btn pl-don-act" data-donation-action="accept-plain" data-donation-id="${escapeHtml(r.id)}">Accept without credit</button>` : ''}
        <button class="ed-btn pl-don-act" data-library-action="decline-donation" data-donation="${escapeHtml(r.id)}">Decline</button>
      </span>
    </li>`;
  return `<div class="pl-dons pl-dons-waiting" data-component="Waiting for you shelf" data-key="waiting-for-you">
    <h3 class="pl-dons-head">${escapeHtml(view.title)} <i>${view.count}</i></h3>
    <ul class="pl-don-list">${view.rows.map(row).join('')}</ul>
  </div>`;
}

// The sheet that offers a book to the librarian, or says why it can't be offered now
export function donateSheetPart(view) {
  const head = `<div class="sheet-title">Donate to the public library <span class="bd-sheet-sub">${escapeHtml(view.name || 'this book')}</span></div>`;
  const key = 'data-component="Donate sheet" data-key="donate"';
  if (view.state !== 'ready') {
    return `<div class="pl-sheet" ${key}>${head}<p class="pl-line">${escapeHtml(view.line)}</p>
      <button class="sheet-btn secondary" data-public-action="close">Close</button></div>`;
  }
  return `<div class="pl-sheet" ${key}>${head}
    ${view.line ? `<p class="pl-line pl-in">${escapeHtml(view.line)}</p>` : ''}
    <p class="pl-warn" role="note">${escapeHtml(view.warning)}</p>
    <p class="pl-goes"><b>What goes public</b> ${escapeHtml(view.goesPublic)}</p>
    ${view.picturesNote ? `<p class="pl-goes" role="note">${escapeHtml(view.picturesNote)}</p>` : ''}<!-- feature: screen-pictures -->
    <label class="pl-label" for="dnTitle">Title</label>
    <input class="sheet-input" id="dnTitle" maxlength="${view.limits.title}" value="${escapeHtml(view.title)}">
    <label class="pl-label" for="dnNote">A note for the librarian</label>
    <input class="sheet-input" id="dnNote" maxlength="${view.limits.note}" value="${escapeHtml(view.note)}" placeholder="What is this book about?">
    <fieldset class="pl-credit">
      <legend class="pl-label">${escapeHtml(view.credit.label)}</legend>
      ${view.credit.options.map(o => `<label class="pl-opt${o.enabled ? '' : ' pl-opt-off'}"><input type="radio" name="dnCredit" value="${o.key}"${o.checked ? ' checked' : ''}${o.enabled ? '' : ' disabled'}> <span>${escapeHtml(o.label)}</span></label>`).join('')}
      <div class="pl-stampbox" aria-live="polite">${stampHtml(view.credit.stamp)}</div>
      ${view.credit.nudge ? `<button class="ed-btn pl-nudge" data-donation-action="name-house">${escapeHtml(view.credit.nudge.label)}</button>` : ''}
    </fieldset>
    <div class="pl-actions">
      <button class="sheet-btn" data-donation-action="donate">${escapeHtml(view.button)}</button>
      <button class="sheet-btn secondary" data-public-action="close">Not now</button>
    </div>
  </div>`;
}

// The sheet that sends a donation back: the librarian says why
export function declineSheetPart(view) {
  return `<div class="pl-sheet" data-component="Decline donation sheet" data-key="decline-donation">
    <div class="sheet-title">${escapeHtml(view.heading)}</div>
    <p class="pl-line">${escapeHtml(view.donorLine)}</p>
    <label class="pl-label" for="dnReason">${escapeHtml(view.reasonLabel)}</label>
    <textarea class="sheet-input" id="dnReason" rows="3" maxlength="${view.limit}"></textarea>
    <div class="pl-actions">
      <button class="sheet-btn" data-donation-action="send-decline">Decline</button>
      <button class="sheet-btn secondary" data-public-action="close">Not now</button>
    </div>
  </div>`;
}
