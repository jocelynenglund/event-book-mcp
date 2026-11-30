// ===========================================
// BORING MODE - Quiet To Do (SV): what waits on the owner, one line each ("Refine · 280 in 22 plans"), each going where the
// editor's tray's slip goes. tray: the Editors Tray view's answer.
// -> { shown, rows: [{ key, text, action, model, section }] } action: tray-go | tray | retire-anyway | jump
// (feature: boring-mode, see README.md)
// ===========================================

export function quietTodo(tray) {
  const rows = tray.slips.map(s => s.goes === 'shelf'
    ? { key: s.key, text: `${s.label} · ${s.n}`, action: 'jump', model: null, section: 'public' }
    : { key: s.key, text: `${s.label} · ${s.n} in ${s.plans} ${s.plans === 1 ? 'plan' : 'plans'}`, action: s.one ? (s.key === 'retire' ? 'retire-anyway' : 'tray-go') : 'tray', model: s.one || null, section: null });
  return { shown: rows.length > 0, rows };
}
