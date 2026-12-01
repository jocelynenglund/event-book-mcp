// ===========================================
// HOUSE - what the rest of the app uses: the sign on the bookshelves, the phone's banner, the deed that names the house, and the sheet that changes it
// (feature: house, see README.md)
// ===========================================

import { listModels } from '../../core/eventStore.js';
import { houseEvents, theHouse, establishHouse, rehangSign, renameHouse, changeSignWording } from './house.command.js';
import { syncHouse, pushHouse } from './accountStream.js';
import { account } from '../sync/client.js';
import { cleanLetters } from './house.rules.js';
import { houseSign } from './houseSign.read.js';
import { houseBanner } from './houseBanner.read.js';
import { deedForm } from './deedForm.read.js';
import { amendmentForm } from './amendmentForm.read.js';
import { signPicker } from './signPicker.read.js';
import { houseRegister } from './houseRegister.read.js';
import { houseSignPart, houseBannerPart, deedPart } from './house.parts.js';
import { signPickerPart, amendmentPart } from './amend.parts.js';
import { houseRegisterPart } from './register.parts.js';
import { ensureHouseStyles, ensureDeedFonts, ensureSignFonts } from './styles.js';
import { quietHeading } from '../boringMode/quietHeading.read.js'; // feature: boring-mode
import { quietHeadingPart } from '../boringMode/quiet.parts.js'; // feature: boring-mode

const pad = n => String(n).padStart(2, '0');
const todayText = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

// The year of the oldest book on this device (null when none says)
const oldestBookYear = () => {
  const years = listModels().map(m => new Date(m.createdAt).getFullYear()).filter(Number.isFinite);
  return years.length ? Math.min(...years) : null;
};

// ---------- Sign and banner ----------

// A monogram is centred by its ink, not by its advance box: an italic letter leans to the right of its box, a spaced line carries
// trailing space, and two interlocked letters are placed by their starts. The ink of each text is measured on a canvas in its own
// font (the same one the page draws it in), and the monogram is slid so the middle of its ink is the ring's middle.
let inkCtx = null;
function inkSpan(t) {
  inkCtx = inkCtx || document.createElement('canvas').getContext('2d');
  const cs = getComputedStyle(t);
  inkCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize)}px ${cs.fontFamily}`;
  inkCtx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
  inkCtx.textAlign = 'left';
  const text = t.textContent, m = inkCtx.measureText(text);
  const fixed = parseFloat(t.getAttribute('textLength')), k = fixed > 0 && m.width > 0 ? fixed / m.width : 1;   // textLength stretches the glyphs too
  const x = parseFloat(t.getAttribute('x')) || 0, w = m.width * k;
  const start = t.getAttribute('text-anchor') === 'middle' ? x - w / 2 : x;
  return { left: start - m.actualBoundingBoxLeft * k, right: start + m.actualBoundingBoxRight * k };
}
function centreMarks(root) {
  root.querySelectorAll('.hs-roundel .hs-m, text.hs-init').forEach(el => {
    el.removeAttribute('transform');
    const texts = el.tagName.toLowerCase() === 'g' ? [...el.querySelectorAll('text')] : [el];
    if (!texts.length || !texts[0].textContent) return;
    const spans = texts.map(inkSpan);
    const middle = (Math.min(...spans.map(s => s.left)) + Math.max(...spans.map(s => s.right))) / 2;
    const target = el.tagName.toLowerCase() === 'g' ? 100 : parseFloat(el.getAttribute('x'));
    const dx = target - middle;
    if (Number.isFinite(dx) && Math.abs(dx) > 0.05) el.setAttribute('transform', `translate(${dx.toFixed(2)} 0)`);
  });
}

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
  centreMarks(root);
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
  if (slot.dataset.look === 'boring') { slot.innerHTML = quietHeadingPart(quietHeading(history)); return; } // feature: boring-mode: a plain heading, not the sign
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

// ---------- The deed, the sign picker and the amendment ----------
// One sheet over the bookshelves, in one of three modes: the first Deed of Establishment (no house yet), the Sign picker (the pencil on
// a signed sign) and the Amendment (a rename, typed and signed on the deed's paper).

let overlay = null, mode = 'deed', draft = {}, closing = null;
const FIELD = /^data-(deed|amend|sign)-field$/;
const fieldOf = el => { const attr = el?.getAttributeNames?.().find(n => FIELD.test(n)); return attr ? { attr, key: el.getAttribute(attr) } : null; };

const viewNow = () => mode === 'register' ? houseRegister(houseEvents())
  : mode === 'amend' ? amendmentForm(houseEvents(), { today: todayText(), draft })
  : mode === 'sign' ? signPicker(houseEvents(), { draft })
  : deedForm(houseEvents(), { today: todayText(), oldestBookYear: oldestBookYear(), draft });
const partNow = view => (mode === 'register' ? houseRegisterPart : mode === 'amend' ? amendmentPart : mode === 'sign' ? signPickerPart : deedPart)(view);
const previewStyle = () => overlay.querySelector('.dd-preview [data-style]')?.dataset.style;

function drawSheet() {
  const active = document.activeElement && overlay.contains(document.activeElement) ? document.activeElement : null;
  const field = fieldOf(active), pos = active?.selectionStart;
  overlay.innerHTML = partNow(viewNow());
  if (previewStyle() && previewStyle() !== 'hanging') ensureSignFonts().then(() => { if (overlay) fitWords(overlay); });
  if (field) {
    const again = overlay.querySelector(`[${field.attr}="${field.key}"]`);
    if (again && !again.disabled) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) { /* not a text field */ } }
  }
  fitWords(overlay);
}

function closeSheet() {
  clearTimeout(closing);
  overlay?.remove();
  overlay = null;
  document.body.style.overflow = '';
  document.removeEventListener('keydown', onKey);
}

const onKey = e => { if (e.key === 'Escape') closeSheet(); };

// A command recorded here goes to the account too (offline, or a server that has not learnt it yet: it stays on this device, and the next visit tries again)
const recorded = () => pushHouse(houseEvents().at(-1));

function sign() {
  const v = viewNow();
  if (!v.canSign) return;
  const refused = establishHouse({ name: v.fields.name, topLine: v.fields.topLine, tradeLine: v.fields.tradeLine, established: v.fields.established, mark: v.mark, style: v.style, colour: v.colour, signedBy: v.fields.signedBy });
  if (refused) return;
  recorded();
  draft.signed = true;
  drawSheet();
  closing = setTimeout(() => { closeSheet(); redrawHouse(); }, 1400);
}

function signAmendment() {
  const v = viewNow();
  if (!v.canSign) return;
  const refused = renameHouse({ name: v.fields.name, initials: v.letters, signedBy: v.fields.signedBy });
  if (refused) return;
  recorded();
  draft.signed = true;
  drawSheet();
  closing = setTimeout(() => { closeSheet(); redrawHouse(); }, 1400);
}

// Rehanging applies at once, whatever the sheet says; a no-op says so
function rehang(input) {
  const refused = rehangSign(input);
  draft.notice = refused || '';
  if (!refused) { recorded(); redrawHouse(); }
  drawSheet();
}

function saveWording() {
  const v = viewNow();
  const refused = changeSignWording({ topLine: v.wording.topLine, tradeLine: v.wording.tradeLine });
  if (refused) { draft.notice = refused; drawSheet(); return; }
  recorded();
  draft = {};
  redrawHouse();
  drawSheet();
}

function openAmendment() {
  mode = 'amend';
  draft = { was: theHouse()?.name || '' };
  drawSheet();
}

function nameHouse() {
  mode = 'deed';
  draft = {};
  drawSheet();
}

function onTap(e) {
  if (e.target === overlay) { closeSheet(); return; }
  const action = e.target.closest('[data-house-action]')?.dataset.houseAction;
  if (action === 'close') { closeSheet(); return; }
  if (action === 'sign') { sign(); return; }
  if (action === 'sign-amendment') { signAmendment(); return; }
  if (action === 'save-wording') { saveWording(); return; }
  if (action === 'open-amendment') { openAmendment(); return; }
  if (action === 'open-register') { mode = 'register'; draft = {}; drawSheet(); return; }
  if (action === 'name-house') { nameHouse(); return; }
  const style = e.target.closest('[data-deed-style]');
  if (style) { draft.style = style.dataset.deedStyle; drawSheet(); return; }
  const colour = e.target.closest('[data-deed-colour]');
  if (colour) { draft.colour = colour.dataset.deedColour; drawSheet(); return; }
  const hang = e.target.closest('[data-sign-style]');
  if (hang) { rehang({ style: hang.dataset.signStyle }); return; }
  const paint = e.target.closest('[data-sign-colour]');
  if (paint) rehang({ style: viewNow().style, colour: paint.dataset.signColour });
}

// Typing redraws only what follows the words (the preview, the letters if they were not typed, the hint, Sign), never
// the field being typed in: a field drawn anew on each key makes a phone's keyboard bar blink and loses its word
function refreshSheet() {
  const fresh = document.createElement('div');
  fresh.innerHTML = partNow(viewNow());
  const parts = mode === 'sign' ? ['.dd-preview', '.sp-whybox', '.sp-save'] : ['.dd-preview', '.dd-why', '.dd-acts'];
  for (const sel of parts) {
    const now = overlay.querySelector(sel), next = fresh.querySelector(sel);
    if (now && next) now.replaceWith(next);
    else if (next) overlay.querySelector('.dd-sig')?.after(next);
    else now?.remove();
  }
  overlay.querySelectorAll('input').forEach(input => {
    const f = fieldOf(input);
    if (!f || input === document.activeElement) return;
    const next = fresh.querySelector(`[${f.attr}="${f.key}"]`);
    if (next && input.value !== next.value) input.value = next.value;
  });
  if (previewStyle() && previewStyle() !== 'hanging') ensureSignFonts().then(() => { if (overlay) fitWords(overlay); });
  fitWords(overlay);
}

function onInput(e) {
  const f = fieldOf(e.target);
  if (!f) return;
  if (f.key === 'letters') {
    const letters = cleanLetters(e.target.value);
    draft.mark = { kind: 'letters', letters };
    if (e.target.value !== letters) e.target.value = letters;
  } else draft[f.key] = e.target.value;
  if (mode === 'sign') delete draft.notice;
  refreshSheet();
}

function openSheet(first) {
  if (overlay) return;
  ensureHouseStyles();
  ensureDeedFonts();
  mode = first;
  draft = {};
  overlay = Object.assign(document.createElement('div'), { className: 'dd-scrim', id: 'houseDeed' });
  document.body.append(overlay);
  document.body.style.overflow = 'hidden';
  overlay.addEventListener('click', onTap);
  overlay.addEventListener('input', onInput);
  document.addEventListener('keydown', onKey);
  drawSheet();
  document.fonts?.ready?.then(() => { if (overlay) fitWords(overlay); });
}

// The pencil, or "Name your house": the first deed while no house is named, and the small sheet that changes the sign once it is
export function openDeed() {
  openSheet(theHouse() ? 'sign' : 'deed');
}

// The register of the house's events (About's button, and the link in the sign sheet): one sheet over whatever is open
export function openHouseRegister() {
  if (overlay) { mode = 'register'; draft = {}; drawSheet(); return; }
  openSheet('register');
}

// What other features call to show the register (the imprint's colophon taps it)
export const openRegister = openHouseRegister;
