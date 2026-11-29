// ===========================================
// HOUSE - what the rest of the app uses: the sign on the bookshelves, the phone's banner and the deed that names the house
// (feature: house, see README.md)
// ===========================================

import { listModels } from '../../core/eventStore.js';
import { houseEvents, establishHouse } from './house.command.js';
import { syncHouse, pushHouse } from './accountStream.js';
import { account } from '../sync/client.js';
import { cleanLetters } from './house.rules.js';
import { houseSign } from './houseSign.read.js';
import { houseBanner } from './houseBanner.read.js';
import { deedForm } from './deedForm.read.js';
import { houseSignPart, houseBannerPart, deedPart } from './house.parts.js';
import { ensureHouseStyles, ensureDeedFonts, ensureSignFonts } from './styles.js';

const pad = n => String(n).padStart(2, '0');
const todayText = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

// The year of the oldest book on this device (null when none says)
const oldestBookYear = () => {
  const years = listModels().map(m => new Date(m.createdAt).getFullYear()).filter(Number.isFinite);
  return years.length ? Math.min(...years) : null;
};

// ---------- Sign and banner ----------

// The sign must fit its words, never cut: the seal's arc, the top lines and the names are measured once the fonts are there.
// Each is put back to its drawn size first, so that a font arriving later can only make the words fit better.
function fitWords(root) {
  root.querySelectorAll('.hs-arc-top').forEach(t => {
    let size = parseFloat(t.dataset.base || t.getAttribute('font-size'));
    t.dataset.base = size;
    t.setAttribute('font-size', size);
    while (t.getComputedTextLength() > 240 && size > 5) { size -= 0.25; t.setAttribute('font-size', size); }
  });
  root.querySelectorAll('.hs-fit').forEach(t => {         // the iron and bronze plates' words (SVG)
    let size = parseFloat(t.dataset.base || t.getAttribute('font-size'));
    t.dataset.base = size;
    t.setAttribute('font-size', size);
    const max = parseFloat(t.dataset.maxw);
    while (t.getComputedTextLength() > max && size > 6) { size -= 0.5; t.setAttribute('font-size', size); }
  });
  root.querySelectorAll('.hs-fitline').forEach(t => {     // the board's top line and the stone's lines (HTML)
    if (!t.dataset.base) t.dataset.base = parseFloat(t.style.getPropertyValue('--fit')) || 1;
    let scale = parseFloat(t.dataset.base);
    t.style.setProperty('--fit', scale);
    while (t.scrollWidth > t.clientWidth + 1 && scale > 0.3) { scale -= 0.04; t.style.setProperty('--fit', scale.toFixed(2)); }
  });
}

// The banner shows on a phone once the big sign has gone up behind the header
function syncBanner() {
  const sign = document.querySelector('#libraryView .hs-face, [data-slot="house-sign"] .hs-face');
  const banner = document.querySelector('.hs-banner');
  if (!sign || !banner) { document.body.classList.remove('hs-banner-on'); return; }
  if (!sign.offsetParent) { banner.classList.remove('hs-on'); document.body.classList.remove('hs-banner-on'); return; }   // the bookshelves are not showing
  const header = document.querySelector('.header')?.getBoundingClientRect().bottom || 56;
  // The shelves' header only counts while it is really stuck under the app header (on the home page it scrolls away with its block)
  const head = document.querySelector('.lb-head')?.getBoundingClientRect();
  const pinned = head && head.top <= header + 1 && head.bottom > header ? head.bottom - header : 0;
  // The banner sits flush under whatever is pinned above it: the header's real bottom (and the shelves' pinned head, when this screen has one)
  document.documentElement.style.setProperty('--hs-banner-top', `${Math.round(header + pinned)}px`);
  const on = sign.getBoundingClientRect().bottom < header + pinned;
  banner.classList.toggle('hs-on', on);
  document.body.classList.toggle('hs-banner-on', on);
}
let watching = false;
function watchScroll() {
  if (watching) return;
  watching = true;
  window.addEventListener('scroll', syncBanner, { passive: true, capture: true });
  window.addEventListener('resize', syncBanner, { passive: true });
}

function drawHouse(slot) {
  const history = houseEvents();
  slot.innerHTML = houseSignPart(houseSign(history, { today: todayText() })) + houseBannerPart(houseBanner(history));
  if (slot.querySelector('[data-style]:not([data-style="hanging"])')) ensureSignFonts().then(() => { if (slot.isConnected) { fitWords(slot); syncBanner(); } });   // iron, stone and bronze are set in Cinzel
  fitWords(slot);
  document.fonts?.ready?.then(() => { if (slot.isConnected) { fitWords(slot); syncBanner(); } });
  syncBanner();
}

// Mounts the sign in the bookshelves' house-sign slot, or at the top of the bookshelves when the screen has none
export function mountHouseSign(container) {
  ensureHouseStyles();
  let slot = container.querySelector('[data-slot="house-sign"]');
  if (!slot) {
    slot = Object.assign(document.createElement('div'), { className: 'hs-slot-auto' });
    slot.dataset.slot = 'house-sign';
    container.prepend(slot);
  }
  drawHouse(slot);
  followAccount();
  watchScroll();
  slot.addEventListener('click', e => {
    if (e.target.closest('[data-house-action="open-deed"]')) openDeed();
  });
}

const redrawHouse = () => {
  document.querySelectorAll('[data-slot="house-sign"]').forEach(drawHouse);
  document.dispatchEvent(new CustomEvent('eventpad:house-changed'));   // what shows the house (a donor's credit) draws it again
};

// Signed in, the house follows the account: read it when the bookshelves are shown (once a half minute, and again for another account)
let syncedAt = 0, syncedFor = '';
function followAccount() {
  const who = account()?.token || '';
  if (!who || (who === syncedFor && Date.now() - syncedAt < 30000)) return;
  syncedFor = who;
  syncedAt = Date.now();
  syncHouse().then(changed => { if (changed) redrawHouse(); });
}

// ---------- The deed ----------

let overlay = null, draft = {}, closing = null;
const viewNow = () => deedForm(houseEvents(), { today: todayText(), oldestBookYear: oldestBookYear(), draft });

function drawDeed() {
  const active = document.activeElement && overlay.contains(document.activeElement) ? document.activeElement : null;
  const key = active?.dataset?.deedField, pos = active?.selectionStart;
  const view = viewNow();
  overlay.innerHTML = deedPart(view);
  if (view.style !== 'hanging') ensureSignFonts().then(() => { if (overlay) fitWords(overlay); });
  if (key) {
    const again = overlay.querySelector(`[data-deed-field="${key}"]`);
    if (again && !again.disabled) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) { /* not a text field */ } }
  }
  fitWords(overlay);
}

function closeDeed() {
  clearTimeout(closing);
  overlay?.remove();
  overlay = null;
  document.body.style.overflow = '';
  document.removeEventListener('keydown', onKey);
}

const onKey = e => { if (e.key === 'Escape') closeDeed(); };

function sign() {
  const v = viewNow();
  if (!v.canSign) return;
  const refused = establishHouse({ name: v.fields.name, topLine: v.fields.topLine, tradeLine: v.fields.tradeLine, established: v.fields.established, mark: v.mark, style: v.style, colour: v.colour, signedBy: v.fields.signedBy });
  if (refused) return;
  pushHouse(houseEvents().at(-1));   // the account takes it too; offline, the next visit does
  draft.signed = true;
  drawDeed();
  closing = setTimeout(() => { closeDeed(); redrawHouse(); }, 1400);
}

function onTap(e) {
  if (e.target === overlay) { closeDeed(); return; }
  const action = e.target.closest('[data-house-action]')?.dataset.houseAction;
  if (action === 'close') { closeDeed(); return; }
  if (action === 'sign') { sign(); return; }
  const style = e.target.closest('[data-deed-style]');
  if (style) { draft.style = style.dataset.deedStyle; drawDeed(); return; }
  const colour = e.target.closest('[data-deed-colour]');
  if (colour) { draft.colour = colour.dataset.deedColour; drawDeed(); }
}

// Typing redraws only what follows the words (the preview, the letters if they were not typed, the hint, Sign), never
// the field being typed in: a field drawn anew on each key makes a phone's keyboard bar blink and loses its word
function refreshDeed() {
  const fresh = document.createElement('div');
  fresh.innerHTML = deedPart(viewNow());
  for (const sel of ['.dd-preview', '.dd-why', '.dd-acts']) {
    const now = overlay.querySelector(sel), next = fresh.querySelector(sel);
    if (now && next) now.replaceWith(next);
    else if (next) overlay.querySelector('.dd-sig')?.after(next);
    else now?.remove();
  }
  overlay.querySelectorAll('[data-deed-field]').forEach(input => {
    if (input === document.activeElement) return;
    const next = fresh.querySelector(`[data-deed-field="${input.dataset.deedField}"]`);
    if (next && input.value !== next.value) input.value = next.value;
  });
  if (overlay.querySelector('.dd-preview [data-style]')?.dataset.style !== 'hanging') ensureSignFonts().then(() => { if (overlay) fitWords(overlay); });
  fitWords(overlay);
}

function onInput(e) {
  const f = e.target.dataset?.deedField;
  if (!f) return;
  if (f === 'letters') {
    const letters = cleanLetters(e.target.value);
    draft.mark = { kind: 'letters', letters };
    if (e.target.value !== letters) e.target.value = letters;
  } else draft[f] = e.target.value;
  refreshDeed();
}

// Opens the deed: a sheet of paper over the bookshelves, with the house's present words (or the defaults) typed in
export function openDeed() {
  if (overlay) return;
  ensureHouseStyles();
  ensureDeedFonts();
  draft = {};
  overlay = Object.assign(document.createElement('div'), { className: 'dd-scrim', id: 'houseDeed' });
  document.body.append(overlay);
  document.body.style.overflow = 'hidden';
  overlay.addEventListener('click', onTap);
  overlay.addEventListener('input', onInput);
  document.addEventListener('keydown', onKey);
  drawDeed();
  document.fonts?.ready?.then(() => { if (overlay) fitWords(overlay); });
}
