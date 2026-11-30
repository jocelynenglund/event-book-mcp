// ===========================================
// BORING MODE - Quiet In Progress (SV): what is being worked on now: the books an agent has, how far each has got, and the plans
// waiting for a builder. press: the On The Press view's answer.
// -> { shown, rows: [{ id | null, text, note }] } (feature: boring-mode, see README.md)
// ===========================================

export function quietInProgress(press) {
  const work = w => ({ id: w.id, text: `${w.title} · ${w.stalled ? 'stalled' : 'typesetting'}`, note: w.progress?.text || [w.holder, w.since ? `since ${w.since}` : ''].filter(Boolean).join(' ') });
  const waiting = press.waiting ? [{ id: null, text: `${press.waiting.count} ${press.waiting.count === 1 ? 'plan' : 'plans'} at the press`, note: press.waiting.titles.join(', ') }] : [];
  return { shown: press.shown, rows: [...press.working.map(work), ...waiting] };
}
