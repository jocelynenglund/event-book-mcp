// ===========================================
// SCREEN PICTURES - Parts, each drawn from its own view alone (nothing here reads the book)
// Screen picture on the card (view: Screen Picture On Card): a small picture on a screen sticky of the Board; a tap opens it large.
// Outline screen pictures (view: Outline Screen Pictures): the pictures of a slice's screens, small, on its Outline row.
// Slice page screen picture (view: Slice Page Screen Picture): the picture on a screen sticky of the Slice page.
// Picture viewer (view: Picture Viewer): one picture large, with Replace and Remove when the book can be changed here.
// Picture sheet (view: Picture Sheet): the sheet to add or replace a screen's picture.
// Pictures load lazily and decode off the main thread. A root carries data-component and data-key.
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const img = (v, cls) => `<img class="${cls}" src="${escapeHtml(v.src)}" width="${Number(v.width) || ''}" height="${Number(v.height) || ''}" alt="Picture of ${escapeHtml(v.name)}" loading="lazy" decoding="async" draggable="false">`;

// A small picture that opens large when tapped (a span with a role: it sits inside a sticky that is itself a button)
const tile = (v, cls) => `<span class="${cls}" role="button" tabindex="0" data-picture-open="${escapeHtml(v.key ?? v.elementId)}" aria-label="See the picture of ${escapeHtml(v.name)} large">${img(v, 'spx-img')}</span>`;

// On the Board's screen sticky (view: Screen Picture On Card)
export function screenPictureOnCardPart(view) {
  if (!view) return '';
  return `<span class="spx-card" data-component="Screen picture on the card" data-key="${escapeHtml(view.key)}">${tile(view, 'spx-thumb')}</span>`;
}

// On an Outline row (view: Outline Screen Pictures)
export function outlineScreenPicturesPart(view) {
  if (!view?.pictures?.length) return '';
  return `<span class="spx-row" data-component="Outline screen pictures" data-key="${escapeHtml(view.key)}">${view.pictures.map(p => tile(p, 'spx-thumb spx-thumb-row')).join('')}</span>`;
}

// On the Slice page's screen sticky (view: Slice Page Screen Picture)
export function slicePageScreenPicturePart(view) {
  if (!view) return '';
  return `<span class="spx-page" data-component="Slice page screen picture" data-key="${escapeHtml(view.key)}">${tile(view, 'spx-thumb spx-thumb-page')}</span>`;
}

// One picture large (view: Picture Viewer)
export function pictureViewerPart(view) {
  if (!view) return '';
  const meta = [`${view.width} × ${view.height}`, view.size, view.added ? `added ${view.added}` : ''].filter(Boolean).join(' · ');
  return `
    <div class="spx-viewer" data-component="Picture viewer" data-key="${escapeHtml(view.key)}">
      <div class="sheet-title">${escapeHtml(view.name)}</div>
      ${img(view, 'spx-full')}
      <p class="spx-meta">${escapeHtml(meta)}</p>
      ${view.editable ? `<div class="spx-actions">
        <button class="sheet-btn" data-board-action="picture-replace" data-el="${escapeHtml(view.key)}">Replace picture…</button>
        <button class="sheet-btn secondary" data-board-action="picture-remove" data-el="${escapeHtml(view.key)}">Remove picture</button>
      </div>` : ''}
      <button class="sheet-btn secondary" data-board-action="close">Close</button>
    </div>`;
}

// The sheet to add or replace a screen's picture (view: Picture Sheet). The two hidden inputs are what Choose and Take a photo press.
export function pictureSheetPart(view) {
  if (!view) return '';
  return `
    <div class="spx-sheet" data-component="Picture sheet" data-key="${escapeHtml(view.key)}" data-el="${escapeHtml(view.key)}">
      <div class="sheet-title">${view.has ? 'Replace picture' : 'Add a picture'} <span class="bd-sheet-sub">${escapeHtml(view.name)}</span></div>
      ${view.has ? `<button class="spx-current" data-board-action="picture-view" data-el="${escapeHtml(view.key)}" aria-label="See the current picture large">${img(view, 'spx-img')}</button>` : '<p class="spx-line">A screen can carry one small picture: a screenshot or a photo of a sketch.</p>'}
      <div class="spx-actions">
        <button class="sheet-btn" data-board-action="picture-choose">Choose a picture</button>
        <button class="sheet-btn secondary" data-board-action="picture-camera">Take a photo</button>
        <button class="sheet-btn secondary" data-board-action="picture-paste">Paste a copied picture</button>
      </div>
      <input type="file" id="spxFile" accept="image/*" hidden data-el="${escapeHtml(view.key)}" aria-label="Choose a picture">
      <input type="file" id="spxCamera" accept="image/*" capture="environment" hidden data-el="${escapeHtml(view.key)}" aria-label="Take a photo">
      <p class="spx-line">Made small here: 480 px wide, about 60 KB. ${escapeHtml(view.room)}.</p>
      ${view.publicNote ? `<p class="spx-public" role="note">${escapeHtml(view.publicNote)}</p>` : ''}
      <button class="sheet-btn secondary" data-board-action="close">Close</button>
    </div>`;
}
