// APPEARANCE - the control's own CSS (feature: appearance). The tokens themselves (light, dark, accents) are in styles.css, where the first paint needs them.

const CSS = `
.burger-appearance { border-bottom: 1px solid var(--border); }
.ap { padding: 10px 16px 12px; display: flex; flex-direction: column; gap: 10px; color: var(--text); font-family: var(--font-body); }
.ap-row { display: flex; flex-direction: column; gap: 6px; }
.ap-name { font-size: 12px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--text-muted); }
.ap-seg { display: flex; border: 1px solid var(--border-light); border-radius: 999px; overflow: hidden; }
.ap-opt { flex: 1; padding: 7px 10px; border: none; background: transparent; color: var(--text); font: 600 13px var(--font-body); cursor: pointer; }
.ap-opt + .ap-opt { border-left: 1px solid var(--border-light); }
.ap-opt:hover { background: var(--surface-hover); }
.ap-opt[aria-checked="true"] { background: var(--accent); color: var(--accent-text); }
.ap-name em { font-style: normal; text-transform: none; letter-spacing: 0; font-weight: 400; margin-left: 6px; }
.ap-notes { display: flex; gap: 6px; }
.ap-note { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 7px 4px 6px; border: 1px solid var(--border-light); border-radius: 10px; background: transparent; color: var(--text); font: 600 12px var(--font-body); cursor: pointer; }
.ap-note[aria-checked="true"] { box-shadow: 0 0 0 2px var(--text); }
.ap-row[data-live="false"] .ap-note { opacity: .55; }
.ap-chips { display: flex; gap: 3px; }
.ap-chip { width: 14px; height: 10px; border-radius: 2px; background: var(--chip); box-shadow: 0 0 0 1px var(--edge), 0 0 5px var(--edge); }
.ap-swatches { display: flex; gap: 6px; flex-wrap: nowrap; }
.ap-sw { flex: 0 1 26px; min-width: 20px; aspect-ratio: 1; width: 26px; border-radius: 50%; border: 2px solid var(--surface-elevated); background: var(--sw); cursor: pointer; padding: 0; box-shadow: 0 0 0 1px var(--border-light); }
.ap-sw[aria-checked="true"] { box-shadow: 0 0 0 2px var(--text); }
.ap-opt:focus-visible, .ap-sw:focus-visible, .ap-note:focus-visible { outline: 2px solid var(--jam); outline-offset: 2px; }
`;

export function ensureAppearanceStyles() {
  if (document.getElementById('appearance-styles')) return;
  const style = Object.assign(document.createElement('style'), { id: 'appearance-styles', textContent: CSS });
  document.head.append(style);
}
