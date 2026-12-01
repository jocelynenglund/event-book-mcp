// SCREEN SELECT - How a pick-one, pick-many or hidden field is drawn inside the screen wireframe (HTML text, from the part alone; no controls: the wireframe is a picture)
//   guests  from Guest List + ☐ ——— rows   a short checkbox list (many)
//   size    [ Sizes ▾ ]                    a dropdown showing the view it chooses from (one)
//   ![photoUrl]                            a framed picture placeholder (4:3, mountain and sun) captioned with the field name (an image URL)
//   ‹requestId› hidden                   greyed and dashed, with a small tag: it is carried, not shown
// `esc` is the wireframe's own escaper.

export const requiredMark = (p, esc) => (p.required === true ? '<b class="ss-req" title="required"> *</b>' : p.required === false ? '<i class="ss-opt"> optional</i>' : '');

// ![photoUrl]: a framed 4:3 box with a mountain-and-sun line icon and the field name under it
const PICTURE = '<svg class="ss-image-icon" viewBox="0 0 48 36" aria-hidden="true" focusable="false"><circle cx="35" cy="10" r="4"/><path d="M4 31 L17 14 L26 25 L32 19 L44 31 Z"/></svg>';

export function selectPartHtml(p, dim, esc) {
  if (p.type === 'image') return `<span class="ss-image" data-image="true"${dim} title="${esc(p.field)}: an image URL">${PICTURE}<span class="ss-image-caption">${esc(p.label)}${requiredMark(p, esc)}</span></span>`;
  if (p.type === 'hidden') return `<span class="ss-hidden pad-wire-input"${dim} title="${esc(p.field)}">‹${esc(p.label)}› <i class="ss-tag">hidden</i></span>`;
  const label = `<span class="ss-label">${esc(p.label)}${requiredMark(p, esc)}</span>`;
  if (p.select === 'many') {
    const row = '<i class="ss-row"><b>☐</b><u></u></i>';
    return `<span class="ss-pick" data-select="many"${dim} title="${esc(p.field)}: choose several from ${esc(p.from)}">${label}`
      + `<span class="ss-from">from ${esc(p.from)}</span><span class="ss-options" data-kind="checkbox" aria-hidden="true">${row}${row}${row}</span></span>`;
  }
  return `<span class="ss-pick" data-select="one"${dim} title="${esc(p.field)}: choose one from ${esc(p.from)}">${label}`
    + `<span class="ss-dropdown" data-kind="dropdown" aria-hidden="true"><span class="ss-choice">${esc(p.from)}</span><i>▾</i></span></span>`;
}
