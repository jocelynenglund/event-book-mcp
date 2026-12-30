// FIELD EXAMPLES - Start-up: the styles, and "Looks right" wherever a draft is drawn (a board card, a drawer, the outlines, a slice page).
import { confirmDraft } from './fieldExamples.command.js';
import { addFieldExampleStyles } from './fieldExamples.styles.js';

export function initFieldExamples({ render, toast }) {
  addFieldExampleStyles();
  // Capture phase: the button may sit inside something that opens on a tap
  document.addEventListener('click', e => {
    const button = e.target.closest?.('[data-draft-confirm]');
    if (!button) return;
    e.preventDefault();
    e.stopPropagation();
    const refused = confirmDraft(button.dataset.draftConfirm);
    if (!refused) button.closest('[data-component="Draft check"]').remove();   // a drawer is not redrawn by render
    render();
    if (refused) toast(refused); else toast('Scenario confirmed');
  }, true);
}
