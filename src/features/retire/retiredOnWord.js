// ===========================================
// RETIRE - the line a plan retired on her word by an agent shows, in its details and on the Retired shelf:
// `Retired on your word: "<her words>" · <agent> · 15 Dec`. A formatter for the views (never drawn from the book directly).
// ===========================================

const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export function wordNote(retired) {
  const w = retired.byOwnersWord || {};
  const at = w.when || retired.retiredAt;
  const day = at && !isNaN(new Date(at)) ? DATE.format(new Date(at)) : (at || '');
  return [`Retired on your word: "${w.herWords}"`, w.agent, day].filter(Boolean).join(' · ');
}
