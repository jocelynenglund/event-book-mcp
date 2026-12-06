// ===========================================
// SHARE IMAGE - Share Link Scope Switch: what the share link will hold, beside the picture's scope.
// A link carries the whole book however big (Jocelyn, 2026-12-05: a 28-slice book arrived as chapter 1 only);
// the 20-slice rule is for the picture and slides. When the picture is on part of the book, the link can follow it.
// ===========================================

import { shareScopes } from './shareScopes.read.js';
import { shareScopeChoices } from './shareScopeChoices.read.js';

// scope: the picture's scope (see scopeOf). linkWhole: the link carries the whole book (the default)
// -> { show: the picture is on part of a book, scope: what the link carries (null: the whole book),
//      options: [{ value: 'whole' | 'picked', label, active }] }
export function shareLinkScopeSwitch(state, { scope = null, linkWhole = true } = {}) {
  const link = shareScopes(state, scope, { mode: 'link' });
  const picture = shareScopeChoices(state, scope);
  const part = !!picture.scope;
  const whole = linkWhole || !part;
  return {
    show: part && link.whole,
    scope: whole ? null : picture.scope,
    options: [{ value: 'whole', label: 'Whole book', active: whole }, { value: 'picked', label: 'Just ' + picture.label, active: !whole }]
  };
}
