// CHECKOUT LOG - the checkout_log agent tool (feature: checkout-log): the log of a library book as text, newest first.
// The server hands it the way to find a book's library id and to ask the library; this reads the entries.
import { stintsFromEntries, changesText, whenText } from './checkoutLog.rules.js';

const ICONS = { out: '●', in: '○', taken: '⇄', own: '✎' };

// One line per stint, newest first: "● ItsyBOT · Codex · gpt-5.5 · 12 Nov 10:31 → still out · 2 slices · 5 scenarios (taken over from Phone)"
export function checkoutLogText(entries, tz) {
  const stints = stintsFromEntries(entries).reverse();
  if (!stints.length) return 'Nothing recorded yet';
  return stints.map(s => {
    const loan = s.kind === 'loan';
    const icon = loan ? (s.ended === 'taken' ? ICONS.taken : s.in ? ICONS.in : ICONS.out) : ICONS.own;
    const notes = [s.takeOverFrom && `taken over from ${s.takeOverFrom}`, s.takenOverBy && `taken over by ${s.takenOverBy}`].filter(Boolean);
    return `${icon} ${s.who || (loan ? 'A device' : 'Earlier changes')}${s.session ? ` [${s.session}]` : ''} · ${whenText(s, tz)} · ${changesText(s.changes)}${notes.length ? ` (${notes.join('; ')})` : ''}`;
  }).join('\n');
}

export const OLD_SERVER = "This library's server doesn't record who wrote yet: the log shows after its next update";

// The tool, given the server's own helpers: find(model) → the book's library id (the open book when none is named),
// ask(libraryId) → the log's entries (throws an error with .status)
export const checkoutLogTool = ({ find, ask, S }) => ({
  name: 'checkout_log',
  description: 'Who worked on a library book: one line per stint, newest first (an agent session, a person\'s device): the label, session id, when it was out → in (or still out), what it changed (slices, scenarios, fields) and take-overs. model: the book (id, cloud:<id> or name); default the open one. Needs connect_library and a ☁ book.',
  inputSchema: { type: 'object', properties: { model: S } },
  run: async ({ model } = {}) => {
    const id = await find(model);
    try { return checkoutLogText((await ask(id)).entries || []); } catch (e) {
      if (e.status === 404 && !e.body?.error) return OLD_SERVER;   // an older server has no such call (a kept-book 404 says why)
      throw e;
    }
  }
});
