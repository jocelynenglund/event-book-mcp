// FIELD EXAMPLES - Styles: the draft mark and its button

const CSS = `
.fx-draft { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; margin: 4px 0; padding: 0 10px; font-size: 0.8rem; }
.fx-mark { border: 1px dashed currentColor; border-radius: 4px; padding: 0 6px; font-weight: 600; }
.fx-note { opacity: 0.7; }
.fx-ok { min-height: 32px; padding: 2px 12px; border: 1px solid currentColor; border-radius: 999px; background: none; color: inherit; font: inherit; cursor: pointer; }
@media (max-width: 700px) {
  .fx-ok { min-height: 44px; }
  /* The outline's scenario card keeps its comment button bottom right: the strip sits beside it, not under it */
  .ol-scenario-row:has(.fx-draft) .ol-scenario { padding-bottom: 10px; }
  .ol-scenario-row .fx-draft { margin: 6px 0 0; padding: 0 66px 10px 10px; }
  /* Draft and Looks right on one line: the note is left out here */
  .ol-scenario-row .fx-note { display: none; }
}
`;

export function addFieldExampleStyles() {
  if (typeof document === 'undefined' || document.getElementById('field-example-styles')) return;
  const style = document.createElement('style');
  style.id = 'field-example-styles';
  style.textContent = CSS;
  document.head.appendChild(style);
}
