// ===========================================
// BORING MODE - Quiet Activity (SV): the last moves in the books as plain lines, each with its time at the right.
// log: the Printing Log view's answer. -> { shown, rows: [{ bookId, title, text, time }] } (feature: boring-mode, see README.md)
// ===========================================

export function quietActivity(log) {
  return { shown: log.shown, rows: log.rows.map(r => ({ bookId: r.bookId, title: r.title, text: r.text, time: r.time })) };
}
