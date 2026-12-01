// SCREEN SYNTAX HELP - Putting an example into the screen's text (pure)
// Tapping an entry adds its example on a line of its own at the cursor (or over the selection), and says where the cursor goes next.
// -> { text, caret }

export function insertLine(text, start, end, line) {
  const all = String(text ?? '');
  const from = Math.max(0, Math.min(start ?? all.length, all.length)), to = Math.max(from, Math.min(end ?? from, all.length));
  const before = all.slice(0, from), after = all.slice(to);
  const lead = before && !before.endsWith('\n') ? '\n' : '', tail = after && !after.startsWith('\n') ? '\n' : '';
  return { text: before + lead + line + tail + after, caret: (before + lead + line).length };
}
