// ===========================================
// HOUSE - the House register component: the house's events as typed lines on the deed's paper, or the empty register with the way to name
// the house. Draws only from the view it is handed (House Register); marks its root with data-component and data-key.
// (feature: house, see README.md)
// ===========================================

import { esc } from './house.parts.js';

export function houseRegisterPart(view) {
  const body = view.state === 'empty'
    ? `<p class="hr-empty">${esc(view.empty.text)}</p>`
    : `<ol class="hr-lines">${view.lines.map(l => `<li class="hr-line" data-kind="${l.kind}">${esc(l.text)}</li>`).join('\n')}</ol>`;
  return `<div class="dd" data-component="House register" data-key="house-register" role="dialog" aria-modal="true" aria-label="${esc(view.title)}">
    <div class="dd-paper hr-paper">
      <div class="dd-rubber">Filed <b>EVENT BOOK</b> Register of houses</div>
      <h2 class="dd-title">${esc(view.title)}</h2>
      <div class="dd-rule"></div>
      ${body}
      <div class="dd-acts"><button class="dd-notnow" data-house-action="close">Close</button> ${view.state === 'empty' ? `<button class="dd-signbtn" data-house-action="name-house">${esc(view.empty.button)}</button>` : ''}</div>
    </div>
  </div>`;
}
