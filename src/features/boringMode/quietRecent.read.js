// ===========================================
// BORING MODE - Quiet Recent (SV): "On your desk" as flat cards: name, project, when it was edited and a plain status.
// desk: the On Your Desk view's answer. -> { shown, more, cards: [{ id, title, project, edited, status }] }
// (feature: boring-mode, see README.md)
// ===========================================

const STATUS = { typesetting: 'Typesetting', press: 'At the press', readonly: 'Read only', desk: 'Draft' };

export function quietRecent(desk) {
  return {
    shown: desk.shown, more: desk.more,
    cards: desk.covers.map(c => ({ id: c.id, title: c.title, project: c.app, edited: c.edited, status: STATUS[c.stand.key] || c.stand.label }))
  };
}
