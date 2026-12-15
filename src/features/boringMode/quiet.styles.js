// BORING MODE - the feature's own CSS (feature: boring-mode). Added to the page once, when the quiet page is first drawn.
// Plain sans-serif, the app's own tokens (so dark mode follows), no paper, stamps, typewriter, wood or tilt.

const CSS = `
.quiet { display: block; font-family: var(--font-body); color: var(--text); max-width: 1180px; margin: 0 auto; padding: 8px 0 60px; }
.quiet * { font-family: inherit; }
.quiet h1, .quiet h2, .quiet h3 { font-style: normal; letter-spacing: 0; }
.quiet h2 { margin: 0; font-size: 16px; font-weight: 600; display: flex; align-items: baseline; gap: 8px; }
.quiet h3 { margin: 0 0 8px; font-size: 14px; font-weight: 600; }
.qt-muted { color: var(--text-muted); font-size: 13px; font-weight: 400; }
.qt-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.qt-bar { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.qt-link, .qt-showall { border: none; background: none; color: var(--text-muted); font-size: 13px; cursor: pointer; padding: 4px 0; }
.qt-link:hover, .qt-showall:hover { color: var(--text); text-decoration: underline; }
.qt-showall { display: block; margin: 8px 0 0 auto; }

/* The house's name */
.home-sign-slot[data-look="boring"] { float: none; width: auto; margin: 0; }
.qt-heading { margin: 0 0 4px; font-size: 22px; font-weight: 600; display: flex; align-items: baseline; gap: 8px; }
.qt-heading small { font-size: 13px; font-weight: 400; color: var(--text-muted); }
.qt-pen { border: none; background: none; color: var(--text-muted); font-size: 12px; cursor: pointer; padding: 4px; }
.qt-pen:hover { color: var(--text); }

/* The search field: opens the card catalog */
.qt-search { position: relative; display: flex; align-items: center; width: 100%; max-width: 100%; margin: 6px 0 18px; }
.qt-search-icon { position: absolute; left: 14px; font-size: 18px; color: var(--text-muted); pointer-events: none; }
.qt-search-input { width: 100%; box-sizing: border-box; height: 44px; padding: 0 44px 0 40px; font: inherit; font-family: inherit; font-size: 15px; color: var(--text); background: var(--surface); border: 1px solid var(--border); border-radius: 10px; -webkit-appearance: none; appearance: none; }
.qt-search-input::placeholder { color: var(--text-muted); opacity: 1; }
.qt-search-input:focus { outline: 2px solid var(--text-muted); outline-offset: 1px; }
.qt-search-hint { position: absolute; right: 12px; font: inherit; font-size: 12px; color: var(--text-muted); border: 1px solid var(--border); border-radius: 5px; padding: 0 7px; line-height: 20px; pointer-events: none; }
@media (hover: none), (pointer: coarse), (max-width: 760px) { .qt-search-hint { display: none; } .qt-search-input { padding-right: 12px; padding-left: 36px; font-size: 14px; text-overflow: ellipsis; } .qt-search-icon { left: 12px; } }

/* Cards, boxes and chips */
.qt-card, .qt-box { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; }
.qt-chip, .qt-pill { display: inline-block; font-size: 12px; font-style: normal; color: var(--text-muted); background: var(--surface-hover); border: 1px solid var(--border); border-radius: 10px; padding: 1px 9px; white-space: nowrap; }
.qt-chips { display: flex; gap: 4px; flex-wrap: wrap; justify-content: flex-end; }
.qt-chips .qt-chip { border: 0; padding: 1px 8px; }

/* Recent */
.qt-recent { margin-top: 28px; }
.qt-recent-row { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; }
.qt-recent-card { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 14px; text-align: left; cursor: pointer; color: inherit; font-size: 13px; }
.qt-recent-card:hover { background: var(--surface-hover); }
.qt-recent-card b { font-size: 15px; font-weight: 600; overflow-wrap: anywhere; }
.qt-recent-card span { color: var(--text-muted); }
.qt-recent-card .qt-pill { margin-top: 8px; }

/* This week */
.qt-week { margin-top: 36px; }
.qt-stat-cards { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; }
.qt-stat { display: flex; flex-direction: column; gap: 2px; padding: 14px; }
.qt-num { font-size: 26px; font-weight: 600; line-height: 1.1; }
.qt-label { font-size: 13px; color: var(--text-muted); }
.qt-delta { font-size: 12px; font-style: normal; margin: 4px 0 6px; min-height: 1.2em; color: var(--text-muted); }
.qt-delta.qt-up { color: var(--c-fg-3f7a3a); }
.qt-delta.qt-down { color: var(--c-fg-a4482a); }
.qt-nrow { display: flex; align-items: baseline; gap: 4px; }
.qt-sofar { font-size: 12px; color: var(--text-muted); font-weight: 400; margin-left: 2px; }
.qt-last { display: block; font-size: 11px; color: var(--text-muted); margin: -2px 0 6px; }
.qt-spark { fill: var(--text-muted); opacity: .8; }
.qt-nil .qt-num { color: var(--text-muted); }
.qt-week-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 24px; align-items: start; margin-top: 24px; }
.qt-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 24px; }
.qt-list { list-style: none; margin: 0; padding: 0; }
.qt-list li + li { border-top: 1px solid var(--border); }
.qt-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 10px 14px; border: none; background: none; color: inherit; font-size: 14px; text-align: left; cursor: pointer; }
button.qt-row:hover { background: var(--surface-hover); }
.qt-row > b { font-weight: 600; flex: 1 1 auto; min-width: 0; }
.qt-time { color: var(--text-muted); font-size: 13px; white-space: nowrap; }
.qt-go { color: var(--text-muted); }
.qt-progress:empty, .qt-projects:empty { display: none; }

/* The shelves */
.qt-shelf-area { margin-top: 36px; }
.qt-shelf-area .hm-filter { margin: 0 0 8px; } /* feature: home: the shelves' filter is the home page's own component */
.quiet .home-shelves { margin-right: 0; }
.qt-group { margin-top: 22px; }
.qt-group h2 { margin-bottom: 12px; }
.qt-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 14px; }
.qt-table th { text-align: left; font-weight: 400; font-size: 12px; color: var(--text-muted); padding: 8px 14px 6px; }
.qt-table td { padding: 8px 14px; border-top: 1px solid var(--border); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.qt-table th:nth-child(1) { width: 34%; }
.qt-table th:last-child, .qt-table td.qt-menu { width: 44px; padding: 0 6px; text-align: right; }
.qt-trow { position: relative; }
.qt-trow:hover { background: var(--surface-hover); }
.qt-open { border: none; background: none; padding: 0; color: inherit; font-size: 14px; font-weight: 600; text-align: left; cursor: pointer; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.qt-open::after { content: ''; position: absolute; inset: 0; }
.qt-more { position: relative; z-index: 1; border: none; background: none; color: var(--text-muted); font-size: 18px; line-height: 1; padding: 6px 10px; border-radius: 6px; cursor: pointer; }
.qt-more:hover { color: var(--text); background: var(--surface-elevated); }
.qt-where { color: var(--text-muted); font-size: 13px; }
.qt-wicon { font-style: normal; opacity: .85; }
.qt-where.qt-pending, .qt-wherenote.qt-pending { color: var(--status-pending); }
.qt-where.qt-error, .qt-wherenote.qt-error { color: var(--status-error); }
.qt-wherenote { display: none; font-size: 12px; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; }
.qt-extra { display: none; }
.qt-box.hm-open .qt-extra { display: table-row; } /* feature: home: Show all (home.tap.js) toggles hm-open on the group's body */
.qt-public-extra { margin-top: 12px; }

@media (max-width: 760px) {
  .qt-recent-row { display: flex; overflow-x: auto; gap: 10px; }
  .qt-recent-card { flex: 0 0 170px; }
  .qt-stat-cards { grid-template-columns: 1fr 1fr; }
  .qt-stat:last-child { grid-column: span 2; }
  .qt-week-grid, .qt-cols { grid-template-columns: 1fr; }
  .qt-hide { display: none; }
  .qt-wherenote { display: block; margin-top: 1px; white-space: normal; }
  .qt-table td:first-child { white-space: normal; }
  .qt-table th:nth-child(1) { width: 38%; }
  .qt-table th:nth-child(5) { width: 22%; }
}
`;

export function ensureQuietStyles() {
  if (document.getElementById('quiet-styles')) return;
  const style = Object.assign(document.createElement('style'), { id: 'quiet-styles', textContent: CSS });
  document.head.append(style);
}
