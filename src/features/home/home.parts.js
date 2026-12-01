// ===========================================
// HOME - Parts of the home page, each drawn from its one view alone (feature: home, see README.md)
// Each takes the view it is named for and draws it; none reads a book. A root carries data-component and data-key.
// ===========================================

import { imprintCoverPart } from '../imprint/imprint.parts.js'; // feature: imprint

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hashOf = s => [...String(s)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 0) >>> 0;

// Seven bars for the seven days of the week, the tallest full height; a day with nothing is a thin stub
function bars(counts, { w = 7, gap = 3, h = 22 } = {}) {
  const top = Math.max(1, ...counts);
  const rects = counts.map((n, i) => {
    const bh = n ? Math.max(3, Math.round(n / top * h)) : 1.5;
    return `<rect x="${i * (w + gap)}" y="${h - bh}" width="${w}" height="${bh}" rx="1"${n ? '' : ' class="hm-zero"'}/>`;
  }).join('');
  const width = counts.length * (w + gap) - gap;
  return `<svg class="hm-bars" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" aria-hidden="true">${rects}</svg>`;
}

// ---------- On your desk ----------

const STAND_MARK = { typesetting: '🤖', press: '🖨', desk: '✎', readonly: '' };

export function homeDesk(v, ui = {}) {
  if (!v.shown) return '';
  const cover = c => `
      <button class="hm-cover hm-tone-${hashOf(c.id) % 5} hm-${c.kind}" data-library-action="open" data-model="${escapeHtml(c.id)}" style="--tilt:${c.tilt}deg" aria-label="${escapeHtml(c.app ? `${c.app}: ${c.title}` : c.title)}, ${escapeHtml(c.stand.label)}">
        <span class="hm-cover-mark hm-mark-${c.stand.key}" aria-hidden="true"></span>
        <span class="hm-cover-title">${escapeHtml(c.title)}</span>
        <span class="hm-cover-app">${escapeHtml(c.app || (c.kind === 'built' ? 'build book' : c.kind === 'published' ? 'edition' : 'draft'))}</span>
        <span class="hm-cover-edited">${escapeHtml(c.edited)}</span>
        ${imprintCoverPart(c.imprint)}<!-- feature: imprint -->
        <span class="hm-stand hm-stand-${c.stand.key}">${STAND_MARK[c.stand.key] ? `<i aria-hidden="true">${STAND_MARK[c.stand.key]}</i> ` : ''}${escapeHtml(c.stand.label)}</span>
      </button>`;
  return `<section class="hm-desk${ui.expanded ? ' expanded' : ''}" data-component="Home desk" data-key="desk" aria-label="On your desk">
    <div class="hm-bar"><h2 class="hm-h"><span class="hm-dot" aria-hidden="true"></span>On your desk</h2>${v.more ? `<button class="hm-link" data-library-action="desk-all">${escapeHtml(v.more)}</button>` : ''}</div>
    <div class="hm-covers">${v.covers.map(cover).join('')}</div>
  </section>`;
}

// ---------- This week ----------

export function homeProofSheet(v) {
  const card = (c, i) => `
      <div class="hm-card${i > 2 ? ' hm-extra' : ''}${c.n ? '' : ' hm-nil'}" data-card="${c.key}">
        <span class="hm-nrow"><b class="hm-n">${c.n}</b>${c.soFar ? ' <small class="hm-sofar">so far</small>' : ''}</span>
        <span class="hm-lab">${escapeHtml(c.label)}</span>
        ${c.delta ? `<i class="hm-delta hm-${c.delta.dir}">${escapeHtml(c.delta.text)}</i>` : '<i class="hm-delta"></i>'}
        ${v.blank ? '' : `<small class="hm-last">last week ${c.lastTotal}</small>`}
        ${v.blank ? '<span class="hm-rule" aria-hidden="true"></span>' : bars(c.bars, { w: 4, gap: 2, h: 14 })}
      </div>`;
  return `<div class="hm-proof${v.blank ? ' hm-blank' : ''}" data-component="Home proof sheet" data-key="proof">
    <div class="hm-bar"><h2 class="hm-h hm-h-week">This week</h2><span class="hm-range">${escapeHtml(v.week)}${v.blank ? '' : ' · vs same time last week'}</span></div>
    <div class="hm-sub"><span>Proof sheet</span><i aria-hidden="true"></i><span>${v.blank ? 'blank' : 'pass'}</span></div>
    <div class="hm-cards">${v.cards.map(card).join('')}</div>
    ${v.note ? `<p class="hm-note">${escapeHtml(v.note)}</p>` : ''}
  </div>`;
}

export function homeWeekToggle(v) {
  return `<button class="hm-weektoggle" data-component="Home week toggle" data-key="toggle" data-library-action="week-toggle" aria-expanded="${v.open}">${escapeHtml(v.label)}</button>`;
}

export function homePrintRuns(v) {
  if (!v.shown) return '';
  const stamp = (cls, label, n) => n ? `<span class="hm-stamp hm-stamp-${cls}">${label} ${n}</span>` : '';
  return `<div class="hm-runs hm-more" data-component="Home print runs" data-key="runs">
    <div class="hm-bar"><h3 class="hm-h hm-h3"><span class="hm-dot" aria-hidden="true"></span>Print runs</h3></div>
    <ul class="hm-list">${v.rows.map(r => `
      <li><button class="hm-run" data-library-action="project" data-project="${escapeHtml(r.key)}" data-project-name="${escapeHtml(r.project)}" aria-label="Show the books of ${escapeHtml(r.project)}">
        <span class="hm-run-name">${escapeHtml(r.project)}</span>
        ${bars(r.bars, { w: 4, gap: 3, h: 18 })}
        <span class="hm-stamps">${stamp('refined', 'REFINED', r.refined)}${stamp('built', 'BUILT', r.built)}${stamp('published', 'PUBLISHED', r.published)}</span>
        <span class="hm-go" aria-hidden="true">›</span>
      </button></li>`).join('')}
    </ul>
  </div>`;
}

export function homePrintingLog(v) {
  if (!v.shown) return '';
  return `<div class="hm-log hm-more" data-component="Home printing log" data-key="log">
    <div class="hm-bar"><h3 class="hm-h hm-h3"><span class="hm-dot" aria-hidden="true"></span>The printing log</h3></div>
    <ol class="hm-moves">${v.rows.map(r => `<li><button class="hm-move-open" data-library-action="open" data-model="${escapeHtml(r.bookId)}" aria-label="Open ${escapeHtml(r.title)}"><time class="hm-time">${escapeHtml(r.time)}</time><span class="hm-move"><i aria-hidden="true">${r.icon}</i> ${escapeHtml(r.text)}</span></button></li>`).join('')}</ol>
  </div>`;
}

export function homeOnThePress(v) {
  if (!v.shown) return '';
  const since = w => w.since ? ` since ${escapeHtml(w.since)}` : '';
  const work = w => `<li class="hm-press-row hm-working${w.stalled ? ' hm-stalled' : ''}"><button class="hm-press-open" data-library-action="open" data-model="${escapeHtml(w.id)}"><span class="hm-press-text">${w.stalled ? `💤 <b>${escapeHtml(w.holder)}</b> · “${escapeHtml(w.title)}” · stalled${since(w)}` : `🤖 <b>${escapeHtml(w.holder)}</b> is typesetting “${escapeHtml(w.title)}”${since(w)}`}</span></button>${w.progress ? `<span class="hm-sheets" role="img" aria-label="${escapeHtml(w.progress.text)}">${Array.from({ length: w.progress.total }, (_, i) => `<i class="${i < w.progress.green ? 'on' : ''}"></i>`).join('')}</span><span class="hm-press-sub">${escapeHtml(w.progress.text)}</span>` : ''}</li>`;
  return `<div class="hm-press hm-more" data-component="Home on the press" data-key="press">
    <div class="hm-bar"><h3 class="hm-h hm-h3"><span class="hm-dot" aria-hidden="true"></span>On the press</h3></div>
    <ul class="hm-list">${v.working.map(work).join('')}
      ${v.waiting ? `<li class="hm-press-row"><span class="hm-press-text">🖨 ${v.waiting.count} ${v.waiting.count === 1 ? 'plan' : 'plans'} at the press · <b>${escapeHtml(v.waiting.titles.join(', '))}</b></span></li>` : ''}
    </ul>
  </div>`;
}

export function homeEditorsTray(v) {
  if (!v.shown) return '';
  return `<div class="hm-tray" data-component="Home editor's tray" data-key="tray">
    <div class="hm-bar"><h3 class="hm-h hm-h3"><span class="hm-dot" aria-hidden="true"></span>The editor’s tray</h3></div>
    <div class="hm-slips">${v.slips.map(s => s.goes === 'shelf'
      ? `<button class="hm-slip" data-library-action="jump" data-section="public"><b>${s.n}</b><span>${escapeHtml(s.label)}</span></button>`
      : `<button class="hm-slip" data-library-action="${s.one ? (s.key === 'retire' ? 'retire-anyway' : 'tray-go') : 'tray'}" data-slip="${s.key}"${s.one ? ` data-model="${escapeHtml(s.one)}"` : ''}><b>${s.n}</b><span>${escapeHtml(s.label)}<small>in ${s.plans} ${s.plans === 1 ? 'plan' : 'plans'}</small></span></button>`).join('')}</div>
  </div>`;
}

// The sheet a slip of the tray opens when it counts several plans: each row goes to the action in that plan
export function homeTrayList(v) {
  return `<div class="hm-tray-sheet" data-component="Home tray list" data-key="${escapeHtml(v.slip)}">
    <div class="sheet-title">${escapeHtml(v.title)}</div>
    ${v.empty ? `<p class="lb-info-text">${escapeHtml(v.empty)}</p>` : `<ul class="hm-list hm-tray-list">${v.rows.map(r => `
      <li><button class="hm-tray-row" data-library-action="${v.slip === 'retire' ? 'retire-anyway' : 'tray-go'}" data-slip="${escapeHtml(v.slip)}" data-model="${escapeHtml(r.id)}"><span class="hm-run-name">${escapeHtml(r.title)}</span><span class="hm-tray-n">${escapeHtml(r.text)}</span><span class="hm-go" aria-hidden="true">›</span></button></li>`).join('')}</ul>`}
  </div>`;
}

// ---------- The shelves' filter ----------

export function homeShelfFilter(v) {
  const seg = s => `<button class="hm-seg${s.on ? ' on' : ''}" data-library-action="shelf-filter" data-filter="${s.key}" aria-pressed="${s.on}">${escapeHtml(s.label)} <span>${s.count}</span></button>`;
  return `<div class="hm-filter" data-component="Home shelf filter" data-key="filter">
    <div class="hm-segs" role="group" aria-label="Show">${v.segments.map(seg).join('')}</div>
    ${v.filter.shown ? `<button class="hm-filterbtn${v.filter.active ? ' active' : ''}" data-library-action="tags-toggle" aria-expanded="${v.filter.open}"><span aria-hidden="true">⚲</span> Filter</button>` : ''}
    ${v.project ? `<button class="hm-projchip" data-library-action="project-clear" aria-label="Show every project again">Showing: ${escapeHtml(v.project.name)} <span aria-hidden="true">✕</span></button>` : ''}
  </div>`;
}

// ---------- A library with no book of its own ----------

export function homeStartFirstBook(v) {
  return `<section class="hm-start" data-component="Home start first book" data-key="start">
    <div class="hm-start-card" aria-hidden="true"><i></i><i></i><i></i></div>
    <h2 class="hm-start-title">${escapeHtml(v.title)}</h2>
    <p class="hm-start-blurb">${escapeHtml(v.blurb)}</p>
    <button class="hm-start-new" data-library-action="new">＋ New book</button>
    ${v.sample ? `<button class="hm-start-sample" data-public-action="open" data-public-id="${escapeHtml(v.sample.id)}" data-share-id="${escapeHtml(v.sample.shareId)}">${escapeHtml(v.sample.label)}</button><!-- feature: public-library -->` : ''}
  </section>`;
}

export function homeFirstSamples(v) {
  if (!v.shown) return '';
  return `<ul class="hm-samples" data-component="Home first samples" data-key="samples">${v.rows.map(r => `
    <li><button class="hm-sample" data-public-action="open" data-public-id="${escapeHtml(r.id)}" data-share-id="${escapeHtml(r.shareId)}"><span class="hm-sample-main"><b>${escapeHtml(r.title)}</b><span>${escapeHtml(r.blurb)}</span></span><span class="hm-sample-go">Open →</span></button><!-- feature: public-library --></li>`).join('')}</ul>`;
}

// ---------- The app header's ＋ New, while the Bookshelves show ----------

export function homeNewButton(v) {
  return v.shown ? `<button class="hm-only hm-newbtn" data-component="Home new book button" data-key="new" data-library-action="new">${escapeHtml(v.label)}</button>` : '';
}
