// ===========================================
// SHARE LINK - Parts of the share sheet's link result, each drawn from its own view alone (Share Link Holds)
// ===========================================

const escapeHtml = text => String(text).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

// What the link just made holds (Share Link Holds)
export function shareLinkHoldsLine(view) {
  return `<div class="sl-holds${view.whole ? '' : ' partial'}" data-component="Share link holds" data-key="holds"><strong>Link holds</strong> ${escapeHtml(view.text)}</div>`;
}
