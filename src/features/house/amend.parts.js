// ===========================================
// HOUSE - the components that change a house once it is established: the Sign picker (the small sheet the pencil opens: styles and
// colours, wording, and the way to an amendment) and the Amendment (a typed amendment to the Deed of Establishment, on the deed's paper).
// Each draws only from the view it is handed (Sign Picker, Amendment Form) and marks its root with data-component and data-key.
// (feature: house, see README.md)
// ===========================================

import { esc, faceMarkup, boardVars, thumbs } from './house.parts.js';

// The sign as it is, small, on its wall (the deed's preview box)
const previewBox = (sign, caption) => {
  const vars = sign.style === 'hanging' ? ` style="${boardVars(sign)}"` : '';
  return `<div class="dd-preview"><div class="dd-pvwall"><div class="dd-pv hs" data-style="${sign.style}"${vars}>${faceMarkup(sign, 'amend')}</div></div><div class="dd-pvcap">${esc(caption)}</div></div>`;
};

// ---------- The sign picker ----------

export function signPickerPart(view) {
  const pics = thumbs(view.letters);
  const styles = view.styles.map(s => `<button class="dd-th${s.on ? ' on' : ''}" data-sign-style="${s.id}" aria-pressed="${s.on}" aria-label="${esc(s.label)}">${pics[s.id]} <i>${esc(s.label)}</i></button>`).join(' ');
  const stamps = view.colours.map((c, i) => `<button class="dd-stamp${c.on ? ' on' : ''}" data-sign-colour="${c.id}" aria-pressed="${c.on}" aria-label="${esc(c.label)}" style="--r:${[-3, 0, 4, 0, -5][i]}deg;--c:${c.board}"><i></i></button>`).join('');
  const w = view.wording;
  return `<div class="dd sp" data-component="Sign picker" data-key="sign-picker" role="dialog" aria-modal="true" aria-label="${esc(view.title)}">
    <div class="dd-paper sp-paper">
      <h2 class="dd-title">${esc(view.title)}</h2>
      <div class="dd-rule"></div>
      ${previewBox(view.preview, `Now · ${view.styles.find(s => s.on)?.label || ''}`)}
      <section class="sp-sec"><h3>Style</h3>
        <span class="dd-ths">${styles}</span>
        ${view.showColours ? `<div class="sp-colours">Board painted <span class="dd-stamps">${stamps}</span></div>` : ''}
      </section>
      <section class="sp-sec"><h3>Wording</h3>
        <label class="sp-line">Top line <input class="dd-f" data-sign-field="topLine" value="${esc(w.topLine)}" maxlength="${w.limits.topLine}" size="26" autocomplete="off" spellcheck="false"></label>
        <label class="sp-line">Trade line <input class="dd-f" data-sign-field="tradeLine" value="${esc(w.tradeLine)}" maxlength="${w.limits.tradeLine}" size="26" autocomplete="off" spellcheck="false"></label>
        <div class="sp-whybox">${w.why ? `<p class="dd-why" role="status">${esc(w.why)}</p>` : ''}</div>
        <button class="sp-save" data-house-action="save-wording" ${w.canSave ? '' : 'disabled'}>Save wording</button>
      </section>
      ${view.notice ? `<p class="dd-why" role="status">${esc(view.notice)}</p>` : ''}
      <div class="dd-acts"><button class="sp-rename" data-house-action="open-amendment">${esc(view.rename.label)}</button>
        <button class="hr-link" data-house-action="open-register">${esc(view.register.label)}</button>
        <button class="dd-notnow" data-house-action="close">Done</button></div>
    </div>
  </div>`;
}

// ---------- The amendment ----------

export function amendmentPart(view) {
  const signed = view.stage === 'signed';
  const off = signed ? 'disabled' : '';
  return `<div class="dd" data-component="Amendment" data-key="amendment" data-stage="${view.stage}" role="dialog" aria-modal="true" aria-label="${esc(view.title)}">
    <div class="dd-paper">
      <div class="dd-rubber">Filed <b>EVENT BOOK</b> Register of houses</div>
      <svg class="dd-wm" viewBox="0 0 200 200" aria-hidden="true"><circle class="hs-ring1" cx="100" cy="100" r="96"/><circle class="hs-ring1" cx="100" cy="100" r="88"/><text x="100" y="124" text-anchor="middle">EB</text></svg>
      <div class="dd-sub">${esc(view.subtitle)}</div>
      <h2 class="dd-title">${esc(view.title)}</h2>
      <div class="dd-rule"></div>
      ${previewBox(view.preview, 'Preview')}
      <p class="dd-text">The undersigned, being the owner of the publishing house known until now as ${esc(view.was)}, amends the Deed of Establishment so that
        the house shall henceforth be known as <input class="dd-f" data-amend-field="name" value="${esc(view.fields.name)}" placeholder="${esc(view.placeholders.name)}" maxlength="${view.limits.name}" size="${Math.max(10, Math.min(34, [...(view.fields.name || view.placeholders.name)].length + 1))}" autocomplete="off" spellcheck="false" ${off}> ,
        bearing the mark <span class="dd-chip dd-letters"><input data-amend-field="letters" value="${esc(view.letters)}" size="3" maxlength="3" aria-label="The mark's initials" autocomplete="off" spellcheck="false" ${off}></span>.
        All else in the Deed stands.</p>
      <div class="dd-sig"><label class="dd-line"><span>Signed</span><input class="dd-sigink" data-amend-field="signedBy" value="${esc(view.fields.signedBy)}" placeholder="${esc(view.placeholders.signedBy)}" maxlength="${view.limits.signedBy}" autocomplete="off" spellcheck="false" ${off}></label>
        <div class="dd-date">Date: ${esc(view.date)}</div></div>
      ${view.why ? `<p class="dd-why" role="status">${esc(view.why)}</p>` : ''}
      <div class="dd-done" aria-hidden="${!signed}">SIGNED</div>
      <div class="dd-acts"><button class="dd-notnow" data-house-action="close"${signed ? ' hidden' : ''}>Not now</button>
        <button class="dd-signbtn" data-house-action="sign-amendment" ${view.canSign && !signed ? '' : 'disabled'}>${signed ? 'Signed ✓' : 'Sign'}</button></div>
    </div>
  </div>`;
}
