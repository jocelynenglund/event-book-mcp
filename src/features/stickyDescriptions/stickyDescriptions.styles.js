// STICKY DESCRIPTIONS - the feature's own CSS (feature: sticky-descriptions)
// Added to the page once, when the parts load.

const CSS = `
.sd-field { margin: 4px 0 12px; }
.sd-optional { font-weight: 500; text-transform: none; letter-spacing: 0; opacity: .7; }
.sd-text { width: 100%; min-height: 56px; resize: vertical; font: 14px/1.4 var(--font-body); }
.sd-count { margin-top: 2px; text-align: right; font: 11px var(--font-mono); color: var(--text-muted, var(--c-fg-777777)); }
.sd-mark { position: absolute; right: 7px; top: 4px; padding: 0 5px; border-radius: 4px; background: rgba(0, 0, 0, .14); font: 700 12px/1.45 var(--font-body); cursor: help; }
.sd-outline { display: block; margin-top: 3px; font-size: 12px; line-height: 1.35; color: var(--text-muted, var(--c-fg-777777)); }
.sd-outline-line { display: block; }
.sd-outline-line b { font-weight: 600; color: var(--text-secondary, inherit); }
.sd-page { display: block; margin-top: 3px; font-size: 12px; line-height: 1.35; font-weight: 400; color: var(--text-muted, var(--c-fg-777777)); white-space: pre-line; }
`;

let added = false;
export function ensureStickyDescriptionStyles() {
  if (added || typeof document === 'undefined' || !document.head) return;
  added = true;
  const style = document.createElement('style');
  style.dataset.feature = 'sticky-descriptions';
  style.textContent = CSS;
  document.head.appendChild(style);
}
