// IMPRINT - the feature's CSS (feature: imprint)
// Kept in the feature's folder, not in styles.css, so removing the folder removes the look too. Added to the page once.
// Everything is small on purpose: an imprint is a quiet mark, not a banner.

const CSS = `
.im-seal, .im-cover { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; vertical-align: middle; }
.im-mono { display: inline-flex; align-items: center; justify-content: center; min-width: 20px; height: 20px; padding: 0 4px; border-radius: 50%;
  background: var(--im-bg); color: var(--im-ink); box-shadow: 0 0 0 1px var(--im-ring); font: italic 600 9px/1 var(--font-display, serif); letter-spacing: .02em; }
.im-words { font: 600 10px/1.2 var(--font-body, sans-serif); letter-spacing: .08em; text-transform: uppercase; color: var(--text-muted, #6b6258);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.im-seal[data-key="outline"] { display: flex; width: fit-content; max-width: calc(100% - 32px); margin: 10px 16px 0; }
.im-seal[data-key="rail"] { display: flex; margin: 10px 0 0; align-items: flex-start; }
.im-seal[data-key="rail"] .im-words { white-space: normal; overflow: visible; }
.ed-sheet-card .im-seal { margin: 2px 0 6px; }
.im-spine { position: absolute; left: 50%; bottom: 6px; transform: translateX(-50%); display: inline-flex; align-items: center; justify-content: center;
  min-width: 17px; height: 17px; padding: 0 3px; border-radius: 50%; background: var(--im-bg); color: var(--im-ink); box-shadow: 0 0 0 1px var(--im-ring);
  font: italic 600 7px/1 var(--font-display, serif); pointer-events: none; opacity: .92; }
.ed-spine.flat .im-spine, .ed-cover .im-spine { left: auto; right: 8px; bottom: 8px; transform: none; }
.im-cover { padding: 4px 12px 0; }
.im-cover .im-words { font-size: 9px; }
`;

export function ensureImprintStyles() {
  if (document.getElementById('imprint-styles')) return;
  document.head.append(Object.assign(document.createElement('style'), { id: 'imprint-styles', textContent: CSS }));
}
