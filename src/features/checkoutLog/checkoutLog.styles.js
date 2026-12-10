// CHECKOUT LOG - the feature's CSS (feature: checkout-log), added to the page once
const CSS = `
.cl-list { display: flex; flex-direction: column; gap: 4px; margin-top: 8px; max-height: 60vh; overflow-y: auto; }
.cl-line { display: flex; gap: 10px; align-items: flex-start; text-align: left; width: 100%; padding: 10px 8px; border: 0; border-radius: 10px; background: var(--surface-hover, rgba(127,127,127,.1)); color: inherit; font: inherit; cursor: pointer; }
.cl-line:disabled { cursor: default; opacity: .8; }
.cl-line.out .cl-dot { color: var(--jam-text); }
.cl-dot { flex: none; width: 18px; text-align: center; line-height: 1.5; }
.cl-text { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.cl-who { font-weight: 600; overflow-wrap: anywhere; }
.cl-model { font-size: 12px; opacity: .6; }
.cl-when, .cl-changes, .cl-note { font-size: 13px; opacity: .75; }
.cl-note { font-style: italic; }
.cl-hint { margin: 6px 0 0; padding: 8px 10px; border-radius: 10px; background: var(--surface-hover, rgba(127,127,127,.1)); font-size: 13px; }
.bk-log { margin: 2px 0 4px; padding: 4px 0; border: 0; background: none; color: var(--text); font: 600 13px inherit; text-decoration: underline; cursor: pointer; }
.cl-empty { padding: 14px 4px; opacity: .7; }
`;
let added = false;
export function ensureCheckoutLogStyles() {
  if (added || typeof document === 'undefined' || !document.head) return;
  added = true;
  const style = document.createElement('style');
  style.setAttribute('data-feature', 'checkout-log');
  style.textContent = CSS;
  document.head.appendChild(style);
}
