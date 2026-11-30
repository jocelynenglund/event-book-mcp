// ===========================================
// HOUSE - the components: the sign (a hanging board, wrought iron, carved stone or a cast bronze oval), the phone's slim banner and the
// Deed of Establishment. Each draws only from the view it is handed (House Sign, House Banner, Deed Form), marks its root with data-component
// and data-key, and touches nothing of the books. (feature: house, see README.md)
// ===========================================

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- The hanging board ----------

// The initials in the middle of a seal: one large, two interlocked, three side by side, or a question mark
const sealMark = (mark, small = false) => {
  if (mark.kind === 'letters') {
    const [a, b, c] = [...mark.letters];
    if (mark.layout === 'one') return `<text class="hs-m hs-m1" x="100" y="${small ? 134 : 130}" text-anchor="middle">${esc(a)}</text>`;
    if (mark.layout === 'two') return `<g class="hs-m hs-m2"><text x="78" y="${small ? 132 : 128}">${esc(a)}</text><text x="102" y="${small ? 132 : 128}" class="hs-m2b">${esc(b)}</text></g>`;
    return `<text class="hs-m hs-m3" x="100" y="${small ? 128 : 124}" text-anchor="middle" textLength="92" lengthAdjust="spacingAndGlyphs">${esc(a + b + c)}</text>`;
  }
  return `<text class="hs-m hs-mq" x="100" y="${small ? 140 : 135}" text-anchor="middle">?</text>`;
};

// The seal: two rings, the name round the top, "ESTABLISHED <year>" round the bottom, the initials. uid keeps each seal's text paths its own.
const sealSvg = (seal, uid) => {
  const top = seal.arcTop
    ? `<text class="hs-arc hs-arc-top" font-size="${seal.arcTop.size}" style="letter-spacing:${seal.arcTop.spacing}em"><textPath href="#hs-tA-${uid}" startOffset="50%" text-anchor="middle">${esc(seal.arcTop.text)}</textPath></text>` : '';
  const bottom = seal.arcBottom
    ? `<text class="hs-arc" font-size="9.5"><textPath href="#hs-bA-${uid}" startOffset="50%" text-anchor="middle">${esc(seal.arcBottom)}</textPath></text>` : '';
  return `<svg class="hs-roundel" viewBox="0 0 200 200" aria-hidden="true">
    <defs><path id="hs-tA-${uid}" d="M 27.1,112.9 A 74,74 0 1 1 172.9,112.9"/><path id="hs-bA-${uid}" d="M 21,100 A 79,79 0 0 0 179,100"/></defs>
    ${top}
    ${bottom}
    <circle class="hs-star" cx="22" cy="100" r="1.8"/><circle class="hs-star" cx="178" cy="100" r="1.8"/>
    <circle class="hs-ring1" cx="100" cy="100" r="96"/><circle class="hs-ring2" cx="100" cy="100" r="92"/><circle class="hs-ring2" cx="100" cy="100" r="64"/>
    ${sealMark(seal.mark)}
  </svg>`;
};

// The wrought-iron bracket the board hangs from
const BRACKET = `<svg class="hs-bracket" viewBox="0 0 400 56" preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
  <g fill="none" stroke="#2a2723" stroke-width="5" stroke-linecap="round">
    <path d="M394 14H18"/><path d="M394 36C340 36 300 40 280 16" stroke-width="3.5"/>
    <path d="M18 14C6 14 6 30 18 30C28 30 28 20 20 20" stroke-width="3.5"/>
    <path d="M30 14V32" stroke-width="3"/><path d="M370 14V32" stroke-width="3"/></g>
  <rect x="390" y="2" width="8" height="46" rx="2" fill="#2a2723"/><circle cx="394" cy="9" r="1.6" fill="#8a8680"/><circle cx="394" cy="41" r="1.6" fill="#8a8680"/>
  <g fill="none" stroke="#2a2723" stroke-width="3"><circle cx="30" cy="36" r="4"/><circle cx="370" cy="36" r="4"/></g>
</svg>`;

const hangingFace = (f, uid, edit) => `<div class="hs-hang">${BRACKET}
      <div class="hs-board hs-face${f.state === 'blank' ? ' hs-blank' : ''}">
        ${edit}
        ${f.topLine ? `<div class="hs-top hs-fitline" style="--fit:${f.topScale}">${esc(f.topLine)}</div>` : ''}
        ${sealSvg(f.seal, uid)}
        ${f.tradeLine ? `<div class="hs-bot">${esc(f.tradeLine)}</div>` : ''}
      </div>
    </div>`;

// ---------- Wrought iron ----------

// Words that must fit a width: drawn at font-size, shrunk to maxw once measured (the page does it: fitWords)
const fitText = (cls, attrs, maxw, size, content, style = '') =>
  `<text class="hs-fit ${cls}" ${attrs} font-size="${size}" data-maxw="${maxw}" style="${style}">${content}</text>`;

const ironFace = (f, uid, edit) => {
  const p = f.plate, two = p.lines.length > 1, H = two ? 292 : 268;
  const g = `url(#ig${uid})`;
  const scroll = `<g id="sc${uid}" fill="none" stroke="${g}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">
<path d="M144 93C126 93 118 76 100 76C83 76 78 92 89 97C97 100 102 91 95 88"/>
<path d="M144 107C126 107 118 124 100 124C83 124 78 108 89 103C97 100 102 109 95 112"/>
<path d="M142 100H64" stroke-width="3.4"/><path d="M64 100C58 90 50 92 48 98C46 104 52 108 58 105" stroke-width="3"/>
<path d="M104 76C100 66 108 60 118 64C114 70 112 75 104 76Z" fill="${g}" stroke-width="1"/>
<path d="M104 124C100 134 108 140 118 136C114 130 112 125 104 124Z" fill="${g}" stroke-width="1"/></g>`;
  const initSize = [0, 46, 40, 30][p.initials.length] || 40;
  const lines = p.lines.map((l, i) => fitText('hs-name', `x="190" y="${two ? 190 + i * 26 : 196}" text-anchor="middle" fill="${g}"`, 340, two ? 23 : 26, esc(l), 'letter-spacing:.07em')).join('\n');
  const ry = two ? 238 : 211;
  return `<div class="hs-iron hs-wall hs-face${p.placeholder ? ' hs-ph' : ''}" style="aspect-ratio:380/${H}">
      ${edit}
      <svg viewBox="0 0 380 ${H}" aria-hidden="true">
<defs><linearGradient id="ig${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="${H - 18}"><stop offset="0" stop-color="#34343a"/><stop offset=".5" stop-color="#141416"/><stop offset="1" stop-color="#0a0a0b"/></linearGradient>
<filter id="if${uid}" x="-5%" y="-5%" width="112%" height="118%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="1.1" result="r"/><feDropShadow in="r" dx="2.4" dy="3.6" stdDeviation="1.7" flood-color="#3a2a12" flood-opacity=".5"/></filter></defs>
<g stroke="rgba(120,100,70,.10)" stroke-width="1"><path d="M0 54H380M0 108H380M0 162H380M0 216H380${two ? 'M0 270H380' : ''}"/></g>
<g filter="url(#if${uid})">
${scroll}<use href="#sc${uid}" transform="translate(380 0) scale(-1 1)"/>
<circle cx="190" cy="100" r="45" fill="none" stroke="${g}" stroke-width="5.5"/><circle cx="190" cy="100" r="39" fill="none" stroke="${g}" stroke-width="1.6"/>
${fitText('hs-init', `x="190" y="${100 + initSize * .34}" text-anchor="middle" fill="${g}"`, 62, initSize, esc(p.initials), 'letter-spacing:-.04em')}
${p.top ? fitText('hs-topline', `x="190" y="36" text-anchor="middle" fill="${g}"`, 330, 11.5, esc(p.top), 'letter-spacing:.42em') : ''}
${lines}
<path d="M62 ${ry}H168M212 ${ry}H318" stroke="${g}" stroke-width="2.4" stroke-linecap="round"/><path d="M178 ${ry}C183 ${ry - 9} 197 ${ry - 9} 202 ${ry}C197 ${ry + 9} 183 ${ry + 9} 178 ${ry}Z" fill="${g}"/>
${p.est ? fitText('hs-estline', `x="190" y="${ry + 35}" text-anchor="middle" fill="${g}"`, 330, 12, esc(p.est), 'letter-spacing:.45em') : ''}
</g></svg></div>`;
};

// ---------- Carved stone ----------

const stoneFace = (f, uid, edit) => {
  const p = f.plate;
  return `<div class="hs-stonewrap hs-face${p.placeholder ? ' hs-ph' : ''}"><div class="hs-stone">
      ${edit}
      <div class="hs-cap" data-n="${p.initials.length}">${esc(p.initials)}</div>
      ${p.lines.map(l => `<div class="hs-stone-nm hs-fitline">${esc(l)}</div>`).join('')}
      ${p.footer ? `<i class="hs-fr"></i><div class="hs-stone-sm hs-fitline">${esc(p.footer)}</div>` : ''}
    </div></div>`;
};

// ---------- Cast bronze ----------

const bronzeFace = (f, uid, edit) => {
  const p = f.plate, two = p.lines.length > 1;
  const spacing = l => [...l].length <= 6 ? '.2em' : '.05em';
  const lines = p.lines.map((l, i) => fitText('hs-name', `x="190" y="${two ? 120 + i * 36 : 147}" text-anchor="middle"`, 262, 31, esc(l), `letter-spacing:${spacing(l)}`)).join('\n');
  return `<div class="hs-bronze hs-face${p.placeholder ? ' hs-ph' : ''}">
      ${edit}
      <svg viewBox="0 0 380 250" aria-hidden="true">
<defs><linearGradient id="rim${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0cf8c"/><stop offset=".35" stop-color="#a97a38"/><stop offset=".65" stop-color="#6b4a1f"/><stop offset="1" stop-color="#c79b55"/></linearGradient>
<radialGradient id="fld${uid}" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#7a5528"/><stop offset=".7" stop-color="#52371a"/><stop offset="1" stop-color="#3b270f"/></radialGradient>
<radialGradient id="vg1${uid}" cx=".1" cy=".85" r=".5"><stop offset="0" stop-color="#6fae93" stop-opacity=".55"/><stop offset="1" stop-color="#6fae93" stop-opacity="0"/></radialGradient>
<radialGradient id="vg2${uid}" cx=".95" cy=".12" r=".45"><stop offset="0" stop-color="#6fae93" stop-opacity=".5"/><stop offset="1" stop-color="#6fae93" stop-opacity="0"/></radialGradient>
<filter id="pit${uid}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" result="n"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .5 0" result="m"/><feComposite in="m" in2="SourceGraphic" operator="in"/></filter>
<filter id="rs${uid}"><feDropShadow dx="1.2" dy="1.8" stdDeviation=".7" flood-color="#1a0e04" flood-opacity=".85"/></filter>
<path id="top${uid}" d="M 72,124 A 118,70 0 0 1 308,124"/><path id="bot${uid}" d="M 58,132 A 132,84 0 0 0 322,132"/></defs>
<g transform="translate(0 0)">
<ellipse cx="190" cy="125" rx="178" ry="118" fill="url(#rim${uid})"/>
<ellipse cx="190" cy="125" rx="170" ry="110" fill="none" stroke="#f3dc9d" stroke-opacity=".5" stroke-width="1.2"/>
<ellipse cx="190" cy="125" rx="160" ry="101" fill="url(#fld${uid})"/>
<ellipse cx="190" cy="125" rx="160" ry="101" fill="url(#vg1${uid})"/><ellipse cx="190" cy="125" rx="160" ry="101" fill="url(#vg2${uid})"/>
<ellipse cx="190" cy="125" rx="160" ry="101" filter="url(#pit${uid})" fill="#000"/>
<ellipse cx="190" cy="125" rx="160" ry="101" fill="none" stroke="#2c1c08" stroke-width="2"/>
<ellipse cx="190" cy="125" rx="150" ry="92" fill="none" stroke="#d9b36a" stroke-width="1.6" filter="url(#rs${uid})"/>
<g filter="url(#rs${uid})" fill="#e6c682">
${p.top ? `<text class="hs-fit hs-topline" font-size="16" data-maxw="250" style="letter-spacing:.34em"><textPath href="#top${uid}" startOffset="50%" text-anchor="middle">${esc(p.top)}</textPath></text>` : ''}
${lines}
${p.estLong ? `<text class="hs-fit hs-estline" font-size="13" data-maxw="260" style="letter-spacing:.3em"><textPath href="#bot${uid}" startOffset="50%" text-anchor="middle">${esc(p.estLong)}</textPath></text>` : ''}
<path d="M44 125l4-4l4 4l-4 4zM328 125l4-4l4 4l-4 4z"/></g></g></svg></div>`;
};

// What the sign looks like in its style. edit: the pencil's markup (or nothing). uid keeps each drawing's ids its own.
const FACES = { hanging: hangingFace, iron: ironFace, stone: stoneFace, bronze: bronzeFace };
export const faceMarkup = (f, uid, edit = '') => (FACES[f.style] || hangingFace)(f, uid, edit);
export const boardVars = f => `--board:${f.colour.board};--ink:${f.colour.ink}`;

// The sign: blank, it asks to be named; signed for, it carries the house, in the style the house chose.
export function houseSignPart(view) {
  const edit = view.edit ? `<button class="hs-edit" data-house-action="open-deed" aria-label="${esc(view.edit.label)}">✎</button>` : '';
  const style = view.style === 'hanging' ? ` style="${boardVars(view)}"` : '';
  return `<section class="hs" data-component="House sign" data-key="house-sign" data-state="${view.state}" data-style="${view.style}"${style} aria-label="${esc(view.state === 'blank' ? 'A sign that could be yours' : view.name)}">
    ${faceMarkup(view, 'sign', edit)}
    ${view.button ? `<button class="hs-namebtn" data-house-action="open-deed">${esc(view.button.label)}</button>` : ''}
  </section>`;
}

// ---------- The banner ----------

// The slim strip a phone keeps under its header once the sign has scrolled away
export function houseBannerPart(view) {
  const edit = `<button class="hs-edit hs-edit-banner${view.state === 'blank' ? ' hs-edit-tap' : ''}" data-house-action="open-deed" aria-label="${esc(view.button.aria)}">${esc(view.button.label)}</button>`;
  if (view.style !== 'hanging') {
    const letters = view.mark.kind === 'letters' ? view.mark.letters : '';
    return `<div class="hs-banner hs-flat" data-component="House banner" data-key="house-banner" data-state="${view.state}" data-style="${view.style}">
    <span class="hs-rg" data-n="${[...letters].length}">${esc(letters)}</span> <b class="hs-bn-name">${esc(view.text)}</b> ${view.est ? `<small>${esc(view.est)}</small>` : ''}
    ${edit}
  </div>`;
  }
  const mini = `<svg class="hs-roundel hs-mini" viewBox="0 0 200 200" aria-hidden="true"><circle class="hs-ring1" cx="100" cy="100" r="96"/><circle class="hs-ring2" cx="100" cy="100" r="92"/>${sealMark(view.mark, true)}</svg>`;
  return `<div class="hs-banner" data-component="House banner" data-key="house-banner" data-state="${view.state}" data-style="hanging" style="${boardVars(view)}">
    ${mini} <b class="hs-bn-name">${esc(view.text)}</b> ${view.est ? `<small>${esc(view.est)}</small>` : ''}
    ${edit}
  </div>`;
}

// ---------- The deed ----------

// A field of the deed, typed in place: it shows its words the way a typewriter set them
const field = (key, view, extra = '') => {
  const v = view.fields[key];
  const size = Math.max(4, Math.min(34, [...(v || view.placeholders[key])].length + 1));
  return `<input class="dd-f" data-deed-field="${key}" value="${esc(v)}" placeholder="${esc(view.placeholders[key])}" maxlength="${view.limits[key] || 4}" size="${size}" autocomplete="off" spellcheck="false" ${extra}>`;
};

// The four styles as small pictures to choose from (the initials come from the deed's own)
export const thumbs = (initials) => {
  const ll = esc([...initials].slice(0, 2).join('') || 'LL');
  return {
    hanging: `<svg width="76" height="48" viewBox="0 0 76 48" aria-hidden="true"><path d="M6 6H70" stroke="#2a2723" stroke-width="2.5" stroke-linecap="round"/><path d="M16 6V12M60 6V12" stroke="#2a2723" stroke-width="1.5"/><rect x="10" y="12" width="56" height="32" rx="3" fill="#14161a"/><circle cx="38" cy="28" r="10" fill="none" stroke="#f1e8d0" stroke-width="1"/><text x="38" y="32" text-anchor="middle" font-size="9" fill="#f1e8d0" font-style="italic" font-family="Fraunces, Georgia, serif">${ll}</text></svg>`,
    iron: `<svg width="76" height="48" viewBox="0 0 76 48" aria-hidden="true"><rect width="76" height="48" rx="3" fill="#e3d9c4"/><g fill="none" stroke="#141416" stroke-width="2" stroke-linecap="round"><circle cx="38" cy="19" r="9"/><path d="M29 19C22 19 22 11 16 12M29 21C22 22 22 28 16 28M47 19C54 19 54 11 60 12M47 21C54 22 54 28 60 28"/></g><text x="38" y="23" text-anchor="middle" font-size="9" font-weight="900" font-family="Cinzel, Georgia, serif" fill="#141416">${ll}</text><path d="M14 38H62" stroke="#141416" stroke-width="2.5"/></svg>`,
    stone: `<svg width="76" height="48" viewBox="0 0 76 48" aria-hidden="true"><rect width="76" height="48" rx="3" fill="#ebe5d6"/><circle cx="38" cy="12" r="6" fill="none" stroke="#a29783"/><path d="M14 27H62" stroke="#a29783" stroke-width="2"/><path d="M20 34H56" stroke="#b8ae9a"/><path d="M24 40H52" stroke="#c6bda9"/></svg>`,
    bronze: `<svg width="76" height="48" viewBox="0 0 76 48" aria-hidden="true"><ellipse cx="38" cy="24" rx="34" ry="21" fill="#a97a38"/><ellipse cx="38" cy="24" rx="30" ry="17" fill="#5a3d1b"/><path d="M18 24H58M24 30H52" stroke="#e1bf78" stroke-width="2"/><ellipse cx="14" cy="38" rx="9" ry="5" fill="#6fae93" opacity=".5"/></svg>`
  };
};

// The Deed of Establishment: a typewritten sheet, its sentence filled in by the person who signs it
export function deedPart(view) {
  const signed = view.stage === 'signed';
  const off = signed ? 'disabled' : '';
  const pics = thumbs(view.letters);
  const styles = view.styles.map(s => `<button class="dd-th${s.on ? ' on' : ''}" data-deed-style="${s.id}" aria-pressed="${s.on}" aria-label="${esc(s.label)}" ${off}>${pics[s.id]} <i>${esc(s.label)}</i></button>`).join(' ');
  const stamps = view.colours.map((c, i) => `<button class="dd-stamp${c.on ? ' on' : ''}" data-deed-colour="${c.id}" aria-pressed="${c.on}" aria-label="${esc(c.label)}" style="--r:${[-3, 0, 4, 0, -5][i]}deg;--c:${c.board}" ${off}><i></i></button>`).join('');
  const sign = view.preview;
  const vars = sign.style === 'hanging' ? ` style="${boardVars(sign)}"` : '';
  return `<div class="dd" data-component="Deed" data-key="deed" data-stage="${view.stage}" role="dialog" aria-modal="true" aria-label="${esc(view.title)}">
    <div class="dd-paper">
      <div class="dd-rubber">Filed <b>EVENT BOOK</b> Register of houses</div>
      <svg class="dd-wm" viewBox="0 0 200 200" aria-hidden="true"><circle class="hs-ring1" cx="100" cy="100" r="96"/><circle class="hs-ring1" cx="100" cy="100" r="88"/><text x="100" y="124" text-anchor="middle">EB</text></svg>
      <div class="dd-sub">${esc(view.register)}</div>
      <h2 class="dd-title">${esc(view.title)}</h2>
      <div class="dd-rule"></div>
      <div class="dd-preview"><div class="dd-pvwall"><div class="dd-pv hs" data-style="${sign.style}"${vars}>${faceMarkup(sign, 'deed')}</div></div><div class="dd-pvcap">Preview · ${esc(view.styles.find(s => s.on)?.label || '')}</div></div>
      <p class="dd-text">This agreement records that the undersigned hereby establishes a publishing house under the name ${field('name', view, off)} ,
        to be known upon its sign as ${field('topLine', view, off)} , trading as ${field('tradeLine', view, off)} ,
        established in the year ${field('established', view, `${off} inputmode="numeric"`)} ,
        bearing the mark <span class="dd-chip dd-letters"><input data-deed-field="letters" value="${esc(view.letters)}" size="3" maxlength="3" aria-label="The mark's initials" autocomplete="off" spellcheck="false" ${off}></span>
        upon a sign of <span class="dd-ths">${styles}</span>${view.showColours ? `, its board painted <span class="dd-stamps">${stamps}</span>` : ''}.</p>
      <div class="dd-sig"><label class="dd-line"><span>Signed</span><input class="dd-sigink" data-deed-field="signedBy" value="${esc(view.fields.signedBy)}" placeholder="${esc(view.placeholders.signedBy)}" maxlength="${view.limits.signedBy}" autocomplete="off" spellcheck="false" ${off}></label>
        <div class="dd-date">Date: ${esc(view.date)}</div></div>
      ${view.why ? `<p class="dd-why" role="status">${esc(view.why)}</p>` : ''}
      <div class="dd-done" aria-hidden="${!signed}">SIGNED</div>
      <div class="dd-acts"><button class="dd-notnow" data-house-action="close"${signed ? ' hidden' : ''}>Not now</button>
        <button class="dd-signbtn" data-house-action="sign" ${view.canSign && !signed ? '' : 'disabled'}>${signed ? 'Signed ✓' : 'Sign'}</button></div>
    </div>
  </div>`;
}
