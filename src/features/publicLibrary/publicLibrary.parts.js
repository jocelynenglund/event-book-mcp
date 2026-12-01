// ===========================================
// PUBLIC LIBRARY - the components. Each draws only from the view it is handed (Public Library Shelf, First Visit Start,
// Public Book Status) and marks its root with data-component and data-key. (feature: public-library, see README.md)
// ===========================================

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// One book on the public shelf: cloth, a small "public" mark, "Try me" when the view says so. Tap: opens it read only.
const spine = b => `
    <span class="ed-book pl-book" style="position:relative">
    ${b.tryMe ? '<span class="pl-try">Try me</span>' : ''}
    <button class="ed-spine cloth" data-public-action="open" data-public-id="${escapeHtml(b.id)}" data-share-id="${escapeHtml(b.shareId)}"
      title="${escapeHtml(b.title)} · ${escapeHtml(b.size)}${b.credit ? ` · ${escapeHtml(b.credit)}` : b.by ? ` · by ${escapeHtml(b.by)}` : ''}"
      style="--w:${b.thickness}px; --h:${b.height}px; --cloth:${b.cloth}" aria-label="${escapeHtml(b.title)}, in the public library${b.credit ? `. ${escapeHtml(b.credit)}` : ''}">
      <span class="ed-pg" aria-hidden="true"></span>
      <span class="ed-title" style="font-size:${b.title.length > 24 ? 12 : 14}px; max-height:${b.height - 70}px">${escapeHtml(b.title)}</span>
      <span class="ed-m" aria-hidden="true">${escapeHtml(b.meta)}</span>
      <span class="pl-mark" aria-hidden="true">public</span>
    </button>
    </span>`;

// One shelf of the public library: its spines on a plank with the shelf's name. attrs: what marks it (a component's root, or a shelf inside one).
export function publicShelfCase(view, attrs) {
  const size = view.size || { kind: 'wall', width: null };
  return `<div class="ed-case ed-public ed-${size.kind}"${size.width ? ` style="--shelf-w:${size.width}px"` : ''} ${attrs}>
    <div class="ed-shelf">${view.books.map(spine).join('')}</div>
    <div class="ed-plank"><span class="ed-plate" aria-hidden="true"><b>${escapeHtml(view.title)}</b><i>${view.count}</i></span></div>
  </div>`;
}

// The public library as a shelf (nothing when the view says it is not shown)
export function publicLibraryShelfPart(view) {
  if (!view.shown) return '';
  return publicShelfCase(view, 'data-component="Public library shelf" data-key="public"');
}

const ICONS = {
  pad: '<span class="fv-ic" style="background:#fde58a"><i class="fv-n" style="background:#ffc58a;left:7px;top:9px;transform:rotate(-8deg)"></i><i class="fv-n" style="background:#a9cdf5;left:21px;top:20px;transform:rotate(6deg)"></i><i class="fv-n" style="background:#b6e3a8;left:10px;top:28px;transform:rotate(-3deg)"></i></span>',
  board: '<span class="fv-ic" style="background:#ddd0b8"><i class="fv-n" style="background:#a9cdf5;left:5px;top:10px;width:13px"></i><i class="fv-n" style="background:#ffc58a;left:20px;top:10px;width:13px"></i><i class="fv-n" style="background:#b6e3a8;left:35px;top:10px;width:13px"></i><i class="fv-n" style="background:#ffc58a;left:20px;top:30px;width:13px"></i></span>',
  agent: '<span class="fv-ic fv-md" style="background:#e3dccd">.md</span>'
};

// The first visit: the pitch, the public shelf to look at, the three ways to start, the way to sign in.
// view.shelf: the public shelf already drawn (a slot: it draws from its own view); empty when there is none to show.
export function firstVisitStartPart(view) {
  const shelf = view.shelf || '';
  return `<div class="fv" data-component="First visit" data-key="first-visit">
    ${view.back ? `<button class="fv-back" data-public-action="bookshelves">${escapeHtml(view.back.label)}</button>` : ''}
    <div class="fv-hero"><h1>${escapeHtml(view.pitch)}</h1><p>${escapeHtml(view.sub)}</p></div>
    ${shelf ? `<div class="fv-sec"><span>${escapeHtml(view.seeOne)}</span></div>${shelf}` : ''}
    <div class="fv-sec"><span>${escapeHtml(view.startOwn)}</span></div>
    <div class="fv-choices">${view.choices.map(c => `
      <button class="fv-choice" ${c.key === 'agent' ? 'data-library-action="hand-over"' : `data-public-action="start" data-start="${c.key}"`}>${ICONS[c.key] || ''}<span><b>${escapeHtml(c.title)}</b><span class="fv-d">${escapeHtml(c.desc)}</span></span><span class="fv-go" aria-hidden="true">›</span></button>`).join('')}
    </div>
    ${view.signIn ? `<p class="fv-signin">${escapeHtml(view.signIn.text)} <a href="#" data-sync-action="signin">${escapeHtml(view.signIn.label)}</a></p>` : ''}
  </div>`;
}

// The button on a book's details sheet. view: a Public Book Button view. Nothing when the view says not shown.
export function publicBookButtonPart(view) {
  if (!view.shown) return '';
  return `<button class="ed-btn" data-component="Public book button" data-key="${escapeHtml(view.id)}" data-library-action="public-sheet" data-model="${escapeHtml(view.id)}">${escapeHtml(view.label)}</button>`;
}

// The sheet's one step while something is in the way: what it is, and its button (none while the book is on loan to someone else)
export function publicBookStepPart(view) {
  return `<div class="pl-sheet" data-component="Public book step" data-key="${escapeHtml(view.id)}" data-step="${escapeHtml(view.step)}">
    <div class="sheet-title">${escapeHtml(view.title)}</div>
    <p class="pl-line">${escapeHtml(view.line)}</p>
    ${view.action ? `<button class="sheet-btn" ${view.action.key === 'sign-in' ? 'data-sync-action="signin"' : `data-public-action="step-${escapeHtml(view.action.key)}"`} data-model="${escapeHtml(view.id)}">${escapeHtml(view.action.label)}</button>` : ''}
    <button class="sheet-btn secondary" data-public-action="close">Not now</button>
  </div>`;
}

// The sheet that puts a book in the public library, or says it is there (Update, Take down), or why it can't be
export function publicBookSheetPart(view) {
  const head = `<div class="sheet-title">Public library <span class="bd-sheet-sub">${escapeHtml(view.name || 'this book')}</span></div>`;
  const key = `data-component="Public book sheet" data-key="public-book"`;
  if (view.state !== 'unpublished' && view.state !== 'published') {
    return `<div class="pl-sheet" ${key}>${head}<p class="pl-line">${escapeHtml(view.line)}</p>
      <button class="sheet-btn secondary" data-public-action="close">Close</button></div>`;
  }
  const published = view.state === 'published';
  return `<div class="pl-sheet" ${key}>${head}
    ${published ? `<p class="pl-line pl-in">${escapeHtml(view.line)}</p>` : ''}
    ${published && view.link ? `<label class="pl-label" for="plLink">Link: always opens the newest version</label>
    <div class="pl-linkrow"><input class="sheet-input" id="plLink" readonly value="${escapeHtml(view.link)}"><button class="sheet-btn secondary" data-public-action="copy-link" data-link="${escapeHtml(view.link)}">Copy</button></div>` : ''}
    <p class="pl-warn" role="note">${escapeHtml(view.warning)}</p>
    <p class="pl-goes"><b>What goes public</b> ${escapeHtml(view.goesPublic)}</p>
    ${view.picturesNote ? `<p class="pl-goes" role="note">${escapeHtml(view.picturesNote)}</p>` : ''}<!-- feature: screen-pictures -->
    <label class="pl-label" for="plTitle">Title</label>
    <input class="sheet-input" id="plTitle" maxlength="${view.limits.title}" value="${escapeHtml(view.title)}">
    <label class="pl-label" for="plBlurb">One line about it</label>
    <input class="sheet-input" id="plBlurb" maxlength="${view.limits.blurb}" value="${escapeHtml(view.blurb)}" placeholder="What is this book about?">
    <div class="pl-actions">
      <button class="sheet-btn" data-public-action="${published ? 'update' : 'publish'}">${published ? 'Update (new snapshot)' : 'Publish'}</button>
      ${published ? '<button class="sheet-btn secondary" data-public-action="take-down">Take down</button>' : ''}
      <button class="sheet-btn secondary" data-public-action="close">Not now</button>
    </div>
  </div>`;
}

// The sheet behind "Hand it to your AI agent": download the book as a file (once there is one), connect an agent, or import what one gave back
export function agentHandoverPart(view) {
  return `<div class="pl-sheet" data-component="Agent handover sheet" data-key="agent-handover">
    <div class="sheet-title">${escapeHtml(view.title)}</div>
    <button class="sheet-btn" data-public-action="agent-download"${view.download.enabled ? '' : ' disabled'}>${escapeHtml(view.download.label)}</button>
    ${view.download.note ? `<p class="pl-line">${escapeHtml(view.download.note)}</p>` : ''}
    <a class="sheet-btn secondary pl-link" href="${escapeHtml(view.connect.href)}" target="_blank" rel="noopener">${escapeHtml(view.connect.label)}</a>
    <p class="pl-line">${escapeHtml(view.connect.desc)}</p>
    <button class="sheet-btn secondary" data-public-action="agent-import">${escapeHtml(view.importIt.label)}</button>
  </div>`;
}

// The welcome page's own words under the start cards: how it works, where the books live, why it exists, who made it
export function welcomePageSectionsPart(view) {
  return `<div class="fv fv-about" data-component="Welcome page" data-key="welcome-page">
    <div class="fv-sec"><span>${escapeHtml(view.how.title)}</span></div>
    <ol class="fv-steps">${view.how.steps.map(s => `<li class="fv-step" data-step="${escapeHtml(s.key)}"><span class="fv-stepmark" aria-hidden="true"></span><b>${escapeHtml(s.title)}</b><span class="fv-d">${escapeHtml(s.desc)}</span></li>`).join('')}</ol>
    <div class="fv-sec"><span>${escapeHtml(view.stay.title)}</span></div>
    ${view.stay.lines.map(l => `<p class="fv-p">${escapeHtml(l)}</p>`).join('')}
    <div class="fv-sec"><span>${escapeHtml(view.writer.title)}</span></div>
    <p class="fv-p">${view.writer.html}</p>
    <p class="fv-p fv-origin">${escapeHtml(view.writer.origin)}</p>
    <p class="fv-credit">${escapeHtml(view.madeBy.text)} · <a href="${escapeHtml(view.madeBy.href)}" target="_blank" rel="noopener">${escapeHtml(view.madeBy.label)}</a></p>
  </div>`;
}
