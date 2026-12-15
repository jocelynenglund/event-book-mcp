// ===========================================
// BORING MODE - the quiet components of the home page, each drawn from its one view alone (feature: boring-mode, see README.md)
// Each takes the view it is named for and draws it; none reads a book. A root carries data-component and data-key.
// The taps are the home page's own (data-library-action …), so everything works as in the playful look.
// ===========================================

const publicOpen = o => `data-public-action="open" data-public-id="${esc(o.publicId)}" data-share-id="${esc(o.shareId)}"`; // feature: public-library: a public book opens as it does on the shelves
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// One colour, one bar for each day, the tallest full height; a day with nothing is a thin stub
function spark(counts, { w = 5, gap = 3, h = 20 } = {}) {
  const top = Math.max(1, ...counts);
  const rects = counts.map((n, i) => {
    const bh = n ? Math.max(3, Math.round(n / top * h)) : 1.5;
    return `<rect x="${i * (w + gap)}" y="${h - bh}" width="${w}" height="${bh}" rx="1"/>`;
  }).join('');
  const width = counts.length * (w + gap) - gap;
  return `<svg class="qt-spark" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" aria-hidden="true">${rects}</svg>`;
}

// ---------- The house's name ----------

const OPEN_DEED = 'data-house-action="open-deed"'; // feature: house: the pencil opens the sign's own sheet

export function quietHeadingPart(v) {
  if (!v.shown) return '';
  return `<h1 class="qt-heading" data-component="Quiet heading" data-key="heading">${esc(v.name)}${v.est ? `<small>${esc(v.est)}</small>` : ''}<button class="qt-pen" ${OPEN_DEED} aria-label="Change your house’s sign">✎</button></h1>`;
}

// ---------- Search ----------

export function quietSearchPart(v) {
  return `<div class="qt-search" data-component="Quiet search" data-key="search">
    <span class="qt-search-icon" aria-hidden="true">⌕</span>
    <input class="qt-search-input" type="search" data-quiet-search autocomplete="off" spellcheck="false" placeholder="${esc(v.placeholder)}" aria-label="${esc(v.label)}">
    ${v.hint ? `<kbd class="qt-search-hint" aria-hidden="true">${esc(v.hint)}</kbd>` : ''}
  </div>`;
}

// ---------- Recent ----------

export function quietRecentPart(v) {
  if (!v.shown) return '';
  const card = c => `
      <button class="qt-card qt-recent-card" data-library-action="open" data-model="${esc(c.id)}" aria-label="${esc(c.project ? `${c.project}: ${c.title}` : c.title)}, ${esc(c.status)}">
        <b>${esc(c.title)}</b>
        ${c.project ? `<span>${esc(c.project)}</span>` : ''}
        <span>${esc(c.edited)}</span>
        <i class="qt-pill">${esc(c.status)}</i>
      </button>`;
  return `<section class="qt-recent" data-component="Quiet recent" data-key="recent" aria-label="Recent">
    <div class="qt-bar"><h2>Recent</h2>${v.more ? `<button class="qt-link" data-library-action="desk-all">${esc(v.more)}</button>` : ''}</div>
    <div class="qt-recent-row">${v.cards.map(card).join('')}</div>
  </section>`;
}

// ---------- This week ----------

export function quietStatsPart(v) {
  const card = c => `
      <div class="qt-card qt-stat${c.n ? '' : ' qt-nil'}" data-card="${esc(c.key)}">
        <span class="qt-nrow"><b class="qt-num">${c.n}</b>${c.soFar ? ' <small class="qt-sofar">so far</small>' : ''}</span>
        <span class="qt-label">${esc(c.label)}</span>
        <i class="qt-delta qt-${c.delta ? c.delta.dir : 'none'}">${c.delta ? esc(c.delta.text) : ''}</i>
        ${v.blank ? '' : `<small class="qt-last">last week ${c.lastTotal}</small>`}
        ${spark(c.bars)}
      </div>`;
  return `<div class="qt-stats" data-component="Quiet stats" data-key="stats">
    <div class="qt-bar"><h2>This week</h2><span class="qt-muted">${esc(v.week)}${v.blank ? '' : ' · vs same time last week'}</span></div>
    <div class="qt-stat-cards">${v.cards.map(card).join('')}</div>
    ${v.note ? `<p class="qt-muted">${esc(v.note)}</p>` : ''}
  </div>`;
}

export function quietProjectsPart(v) {
  if (!v.shown) return '';
  return `<div class="qt-projects" data-component="Quiet projects" data-key="projects">
    <h3>Projects</h3>
    <ul class="qt-list qt-box">${v.rows.map(r => `
      <li><button class="qt-row" data-library-action="project" data-project="${esc(r.key)}" data-project-name="${esc(r.project)}" aria-label="Show the books of ${esc(r.project)}">
        <b>${esc(r.project)}</b>${spark(r.bars, { w: 4, gap: 3, h: 16 })}
        <span class="qt-chips">${r.chips.map(c => `<span class="qt-chip">${esc(c)}</span>`).join('')}</span>
      </button></li>`).join('')}
    </ul>
  </div>`;
}

export function quietActivityPart(v) {
  if (!v.shown) return '';
  return `<div class="qt-activity" data-component="Quiet activity" data-key="activity">
    <h3>Activity</h3>
    <ul class="qt-list qt-box">${v.rows.map(r => `
      <li><button class="qt-row" data-library-action="open" data-model="${esc(r.bookId)}" aria-label="Open ${esc(r.title)}"><span>${esc(r.text)}</span><time class="qt-time">${esc(r.time)}</time></button></li>`).join('')}
    </ul>
  </div>`;
}

export function quietInProgressPart(v) {
  if (!v.shown) return '';
  const row = r => r.id
    ? `<li><button class="qt-row" data-library-action="open" data-model="${esc(r.id)}"><span>${esc(r.text)}</span><span class="qt-time">${esc(r.note)}</span></button></li>`
    : `<li><span class="qt-row"><span>${esc(r.text)}</span><span class="qt-time">${esc(r.note)}</span></span></li>`;
  return `<div class="qt-progress" data-component="Quiet in progress" data-key="progress">
    <h3>In progress</h3>
    <ul class="qt-list qt-box">${v.rows.map(row).join('')}</ul>
  </div>`;
}

export function quietTodoPart(v) {
  const row = r => `<li><button class="qt-row" data-library-action="${r.action}"${r.action === 'jump' ? ` data-section="${esc(r.section)}"` : ` data-slip="${esc(r.key)}"${r.model ? ` data-model="${esc(r.model)}"` : ''}`}><span>${esc(r.text)}</span><span class="qt-go" aria-hidden="true">›</span></button></li>`;
  return `<div class="qt-todo" data-component="Quiet to do" data-key="todo">
    <h3>To do</h3>
    ${v.shown ? `<ul class="qt-list qt-box">${v.rows.map(row).join('')}</ul>` : '<p class="qt-muted">Nothing is waiting for you.</p>'}
  </div>`;
}

// ---------- The shelves ----------

const wherePlain = w => `<i class="qt-wicon" aria-hidden="true">${esc(w.icon)}</i> ${esc(w.text)}`;

export function quietShelvesPart(v) {
  const rowOf = r => {
    const open = r.open.model
      ? `data-library-action="open" data-model="${esc(r.open.model)}"`
      : publicOpen(r.open);
    return `
        <tr class="qt-trow${r.extra ? ' qt-extra' : ''}">
          <td><button class="qt-open" ${open}>${esc(r.title)}</button><span class="qt-wherenote qt-${esc(r.where.key)}${r.where.tone ? ` qt-${esc(r.where.tone)}` : ''}">${wherePlain(r.where)}</span></td>
          <td class="qt-hide">${esc(r.project)}</td>
          <td class="qt-hide">${esc(r.kind)}</td>
          <td title="${esc(r.where.text)}" class="qt-hide qt-where qt-${esc(r.where.key)}${r.where.tone ? ` qt-${esc(r.where.tone)}` : ''}">${wherePlain(r.where)}</td>
          <td>${esc(r.edited)}</td>
          <td><span class="qt-chip">${esc(r.status)}</span></td>
          <td class="qt-menu">${r.details ? `<button class="qt-more" data-library-action="details" data-model="${esc(r.open.model)}" aria-label="${esc(r.title)}: details and actions">⋮</button>` : ''}</td>
        </tr>`;
  };
  const group = g => `
    <section class="qt-group" data-section="${esc(g.key)}">
      <h2 id="lbSec-${esc(g.key)}"><span class="lb-chev" hidden></span>${esc(g.title)} <span class="qt-muted">${g.count}</span></h2>
      ${g.count ? `<div class="qt-box" data-section-body="${esc(g.key)}"><table class="qt-table">
        <thead><tr><th>Title</th><th class="qt-hide">Project</th><th class="qt-hide">Kind</th><th class="qt-hide">Where</th><th>Edited</th><th>Status</th><th><span class="qt-sr">Actions</span></th></tr></thead>
        <tbody>${g.rows.map(rowOf).join('')}</tbody></table></div>
      ${g.more ? `<button class="qt-showall" data-library-action="show-all" data-section="${esc(g.key)}" aria-expanded="false" data-more="${esc(g.more)}">${esc(g.more)}</button>` : ''}`
        : '<p class="qt-muted">No books here yet.</p>'}
    </section>`;
  return `<div class="qt-shelves" data-component="Quiet shelves" data-key="shelves">${v.groups.map(group).join('')}</div>`;
}
