// ===========================================
// LIBRARY - Parts of the Bookshelves, drawn from the Library screen's objects alone
// Each takes one part of libraryScreen (a book, a section, the chips…) and ui, the device's local
// state (what is folded, the foot mark, how a title fits); every part has a default, so each draws
// on its own. Nothing here reads the books. A root carries data-component and data-key.
// ===========================================

import { planBuildProgressLine } from '../buildProgress/progress.parts.js';
import { fitSpine, bookSpecOf } from './books.js';
import { sectionHead, sectionBody, isFolded } from './folds.js';
import { spineMeta } from './screen.js';
import { noteTilt } from '../board/board.parts.js';
import { rejectedMark } from '../rejectPlan/rejectPlan.parts.js'; // feature: reject-plan
import { imprintSpinePart } from '../imprint/imprint.parts.js'; // feature: imprint

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The little computer (beside the title, so folding a shelf never hides it): beige case, a green
// screen with a blinking cursor, a keyboard in front
const terminal = `<button class="lb-terminal" data-library-action="catalog" aria-label="Look up a book (card catalog)" title="Look up a book (/)">
  <svg viewBox="0 0 64 60" width="40" height="38" aria-hidden="true">
    <rect x="6" y="2" width="52" height="40" rx="5" fill="#e3d6b8" stroke="#8a7550" stroke-width="1.5"/>
    <rect x="12" y="7" width="40" height="27" rx="3" fill="#13261a" stroke="#5b4a2c" stroke-width="1"/>
    <text x="16" y="19" font-family="monospace" font-size="7" font-weight="700" fill="#5cff8a">CATALOG</text>
    <text x="16" y="29" font-family="monospace" font-size="8" font-weight="700" fill="#5cff8a">&gt;<tspan class="lb-term-cursor">_</tspan></text>
    <rect x="22" y="42" width="20" height="5" fill="#cdbf9e" stroke="#8a7550" stroke-width="1"/>
    <rect x="4" y="47" width="56" height="11" rx="2.5" fill="#e3d6b8" stroke="#8a7550" stroke-width="1.5"/>
    <path d="M9 51h46M9 54.5h46" stroke="#a8946c" stroke-width="1" stroke-dasharray="3 1.5"/>
  </svg>
</button>`;

// The header: the page's title and the little computer (the card catalog). ＋ New, the sync and the share are in the app's header and ☰ (feature: home).
export function libraryHeader() {
  return `
    <div class="lb-head" data-component="Library header" data-key="header">
      <span class="lb-title">Bookshelves</span>
      <span class="lb-head-actions">${terminal}</span>
    </div>`;
}

// Bars as inline SVG, tallest bar full height; a day with nothing is a thin stub
function sparkline(counts) {
  const w = 5, gap = 2, h = 18, top = Math.max(1, ...counts);
  const bars = counts.map((n, i) => {
    const bh = n ? Math.max(3, Math.round(n / top * h)) : 1;
    return `<rect x="${i * (w + gap)}" y="${h - bh}" width="${w}" height="${bh}" rx="1"${n ? '' : ' class="vl-zero"'}/>`;
  }).join('');
  return `<svg class="vl-spark" viewBox="0 0 ${counts.length * (w + gap) - gap} ${h}" width="${counts.length * (w + gap) - gap}" height="${h}" aria-hidden="true">${bars}</svg>`;
}

// The velocity line under the header: "🚀 0.9 slices/day · last 7 days" with a bar per day. Tap for the
// last 30 days and each app's share. Hidden (but in place) until there is something to say.
export function libraryVelocity(v) {
  const hidden = '<div data-component="Library velocity" data-key="velocity" data-velocity hidden></div>';
  if (v.pending || !v.line) return hidden;
  const { line, open } = v;
  return `<div class="vl${open ? ' open' : ''}" data-component="Library velocity" data-key="velocity" data-velocity>
    <button class="vl-line" data-library-action="velocity" aria-expanded="${open}" title="${open ? 'Show the last 7 days' : 'Show the last 30 days'}">
      <span class="vl-text">${escapeHtml(line.text)}</span>${sparkline(line.sparkline)}</button>
    ${open ? `<ul class="vl-apps">${line.byApp.length
      ? line.byApp.map(a => `<li><span>${escapeHtml(a.app)}</span><b>${a.count}</b></li>`).join('')
      : '<li class="vl-none">No slices built in these 30 days</li>'}</ul>` : ''}
  </div>`;
}

// The tag chips: filter the shelves by a tag
export function libraryTags(tags) {
  if (!tags.length) return '';
  return `<nav class="lb-tags" aria-label="Tags" data-component="Library tags" data-key="tags">${tags.map(x =>
    `<button class="lb-tag-chip${x.on ? ' on' : ''}" data-library-action="tag" data-tag="${escapeHtml(x.tag)}" aria-pressed="${x.on}">${escapeHtml(x.tag)} <span>${x.count}</span></button>`).join('')}</nav>`;
}

// A loose sheet sticking out for each slice that is refined but not built yet (up to 3); none on a published book
const sheetsOf = b => b.published || !b.ready ? '' : `<span class="ed-sheets" aria-hidden="true">${Array.from({ length: b.ready }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</span>`;

const detailsButton = b => `<button class="ed-spine-more" aria-label="${escapeHtml(b.title)}: details and actions" data-library-action="details" data-model="${b.id}">⋯</button>`;

// One book on a wooden shelf. Standing: ONE spine with a vertical title and its small print. Published:
// cloth with a sheen and double gold rules; drafts: stitched kraft paper with a loose sheet for each refined
// slice. Propped up: turned cover out on a little brass stand, its title across. Flat (one of the last few
// opened): its title across. ⋯ opens its details. ui.foot(id): the foot mark (who has it); ui.fit: title fit.
export function librarySpine(book, ui = {}) {
  const foot = (ui.foot || (() => ''))(book.id);
  const loan = book.loan ? ` data-loan="${book.loan}"` : '';
  const mark = `data-component="Library spine" data-key="${book.id}"`;
  const label = escapeHtml(book.title), editionLabel = escapeHtml(book.edition.text);
  const hover = `title="${label} · ${escapeHtml(book.size?.text ?? '')}${book.size ? ' · ' : ''}${editionLabel}"`;
  const kind = book.published ? 'cloth' : 'kraft';
  // The foot: the sync's mark (☁ / ✏️ / 🔒, redrawn by the sync in its own span) and, beside it, the in-use mark
  const rejectedHtml = rejectedMark(book.rejected, book.id); // feature: reject-plan
  const setAside = rejectedHtml ? ' rejected' : ''; // feature: reject-plan
  const footSpan = rejectedHtml + `<span class="ed-foot"><span data-sync-shelf="${book.id}">${foot}</span>${book.usage ? '<span class="ed-foot-mark ed-foot-used" title="Has usage data" aria-label="Has usage data">📈</span>' : ''}</span>`;
  if (book.layout === 'propped') {
    return `
    <span class="ed-book propped" ${mark}>
    <button class="ed-cover ${kind}${setAside}"${loan} data-library-action="open" data-model="${book.id}" ${hover}
      style="--cloth:${book.cloth}" aria-label="${label}, ${editionLabel}, propped up">
      ${sheetsOf(book)}
      <span class="ed-title">${label}</span>
      <span class="ed-m" aria-hidden="true">${spineMeta(book)}</span>
      ${planBuildProgressLine(book.progress)}
      ${footSpan}
      ${imprintSpinePart(book.imprint)}<!-- feature: imprint -->
    </button>
    ${detailsButton(book)}
    </span>`;
  }
  if (book.layout === 'flat') {
    return `
    <span class="ed-book flat" ${mark} style="--shift:${[0, 10, 4][(book.slot || 0) % 3]}px">
    <button class="ed-spine flat ${kind}${setAside}"${loan} data-library-action="open" data-model="${book.id}" ${hover}
      style="--cloth:${book.cloth}" aria-label="${label}, ${editionLabel}, opened recently">
      ${sheetsOf(book)}
      <span class="ed-title">${label}</span>
      ${planBuildProgressLine(book.progress)}
      ${footSpan}
      ${imprintSpinePart(book.imprint)}<!-- feature: imprint -->
    </button>
    ${detailsButton(book)}
    </span>`;
  }
  const fit = (ui.fit || fitSpine)(book.title, (book.thickness ?? 49) - 13, book.height - 84, 17, true);
  return `
    <span class="ed-book" ${mark} style="--w:${fit.width + 13}px">
    <button class="ed-spine ${kind}${setAside}"${loan} data-library-action="open" data-model="${book.id}" ${hover}
      style="--h:${book.height}px; --cloth:${book.cloth}" aria-label="${label}, ${editionLabel}">
      <span class="ed-pg" aria-hidden="true"></span>
      ${sheetsOf(book)}
      <span class="ed-title" style="font-size:${fit.size}px">${fit.cut ? escapeHtml(fit.text) : label}</span>
      <span class="ed-m" aria-hidden="true">${spineMeta(book)}</span>
      ${planBuildProgressLine(book.progress)}
      ${footSpan}
      ${imprintSpinePart(book.imprint)}<!-- feature: imprint -->
    </button>
    ${detailsButton(book)}
    </span>`;
}

// A section's shelf: the stack of recent books on top, the shelf, and the plank with its plaque
export function libraryShelf(section, ui = {}) {
  const stack = section.recent.length ? `<span class="ed-stack" aria-label="Opened recently">${section.recent.map(b => librarySpine(b, ui)).join('')}</span>` : '';
  const books = [...section.propped, ...section.standing].map(b => librarySpine(b, ui));
  const size = section.size || { kind: 'wall', width: null };
  const frame = `class="ed-case ed-${section.key} ed-${size.kind}" data-component="Library shelf" data-key="${section.key}"${size.width ? ` style="--shelf-w:${size.width}px"` : ''}`;
  const plank = `<div class="ed-plank"><span class="ed-plate" aria-hidden="true"><b>${section.title}</b><i>${section.count}</i></span></div>`;
  // No book standing: a low coffee table with the flat books left on it (or a note that there are none)
  if (size.kind === 'table') {
    return `<div ${frame}>${stack ? `<div class="ed-top">${stack}</div>` : '<p class="ed-none">No books here yet</p>'}${plank}<span class="ed-legs" aria-hidden="true"><i></i><i></i></span></div>`;
  }
  return `<div ${frame}>${stack ? `<div class="ed-top">${stack}</div>` : ''}<div class="ed-shelf">${books.join('')}</div>${plank}</div>`;
}

// A section's header (tap to fold; an empty one is a greyed header only, with its note if it has one) and
// what it holds, which folds away to a slim row. section: { key, title, count, countText?, note? }.
// body: what it holds (its shelf, by default). ui.folded(section, count): is it folded (a device setting).
export function librarySection(section, ui = {}, body = null) {
  const folded = ui.folded || isFolded;
  const attrs = `data-component="Library section" data-key="${section.key}"`;
  const head = sectionHead(section.key, section.title, section.countText ?? String(section.count), section.count, folded, attrs);
  const note = !section.count && section.note ? `<p class="lb-section-note">${section.note}</p>` : '';
  // A narrow bookcase has "Show all →" (or the public library's "Browse →") beside its header (feature: home)
  const more = section.count && section.moreLabel ? `<button class="lb-show-all" ${attrs} data-library-action="show-all" data-section="${section.key}" aria-expanded="false" data-more="${escapeHtml(section.moreLabel)}">${escapeHtml(section.moreLabel)}</button>` : ''; // feature: home
  return `${more ? `<div class="lb-section-bar">${head}${more}</div>` : head}
    ${note}${section.count ? sectionBody(section.key, section.count, body ?? libraryShelf(section, ui), section.noun || 'book', folded, attrs) : ''}`;
}

// A saved chapter on the reference shelf: a book of its own. ui.spec: how it is set (cloth, size, title fit).
function libraryReferenceBook(b, ui) {
  const spec = (ui.spec || bookSpecOf)({ title: b.title, key: b.key, slices: b.slices, blocks: b.blocks });
  const bands = spec.blocks.map(t => `<span class="bd-spine-band" data-slice-type="${t}"></span>`).join('');
  return `
    <span class="lb-book" data-component="Library reference book" data-key="${b.id}" data-library-action="reference" data-ref="${b.id}" role="button" aria-label="${escapeHtml(b.title)}" style="width: ${spec.width}px; height: ${spec.height}px; --cloth-dark: ${spec.dark}; --cloth-light: ${spec.light}; --tilt: ${noteTilt(spec.key) * 0.6}deg">
      <span class="lb-book-title" style="font-size: ${spec.titleSize}px" title="${escapeHtml(spec.title)}">${spec.titleLines.map(escapeHtml).join('<br>')}</span>
      <span class="lb-book-bands">${bands}</span>
    </span>`;
}

// Chapters saved for reuse: one book each, on a shelf of their own
export function libraryReferenceShelf(reference, ui = {}) {
  const books = reference.books.map(b => libraryReferenceBook(b, ui)).join('');
  const shelf = `<div class="lb-case lb-ref-case">
      <section class="lb-shelf${reference.count ? '' : ' empty'}">
        <div class="lb-rail"><span class="lb-label"><span>Reference shelf</span></span></div>
        <div class="lb-bay">
          <div class="lb-books lb-ref-books">${books || '<span class="lb-empty">Save a chapter here from its menu, then add it to any model</span>'}</div>
        </div>
        <div class="lb-plank"></div>
      </section>
    </div>`;
  return librarySection({ key: 'reference', title: 'Reference shelf', countText: `${reference.count} saved`, count: reference.count,
    note: 'Save a chapter here from its menu, then add it to any model.' }, ui, shelf);
}
