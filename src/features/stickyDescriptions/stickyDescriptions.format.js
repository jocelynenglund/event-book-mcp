// ===========================================
// STICKY DESCRIPTIONS - How the exports write a sticky's description, and how the imports read it back (pure)
// The plain-text model: a line under the sticky, two spaces then "> ", one line per line of the words (v1.1 only: a v1 reader would keep it as a note):
//     🟦 Place Order(item)
//       > Starts an order for one customer
// model JSON: a "description" key on the sticky (the compact object leaves it out when there is none).
// ===========================================

// The lines to write under a sticky's line, as one string that starts with a line break ('' when it has none or the notation is v1)
export const mdDescriptionText = (el, v11 = true) => (v11 && el?.description ? el.description.split('\n').map(l => `\n  > ${l}`).join('') : '');

// The same as lines to push (for a line written on its own)
export const mdDescriptionLines = (el, v11 = true) => (v11 && el?.description ? el.description.split('\n').map(l => `  > ${l}`) : []);

// A "> words" line of a slice's text: the words go on the sticky the line before it made (s._lastAt is its place). → true when taken
export function attachMdDescription(s, line) {
  const words = line.replace(/^>\s?/, '').trim();
  if (!words || s._lastAt === undefined || s._lastAt === null) return false;
  const holders = [...(s.events || []), ...(s.commands || []), s.command, s.screen, ...(s.views || []), s.reads].filter(Boolean);
  const holder = holders.find(h => h.at === s._lastAt);
  if (!holder) return false;
  holder.description = [holder.description, words].filter(Boolean).join('\n');
  return true;
}

// The stickies of a parsed slice that carry words, as the plan step carries them: [{ type, name, description }]
export function describedInParsed(s) {
  const mine = (type, items) => (items || []).filter(i => i?.description).map(i => ({ type, name: i.name, description: i.description }));
  return [
    ...mine('screen', [s.screen]), ...mine('command', [s.command, ...(s.commands || [])]), ...mine('event', s.events),
    ...mine('readModel', s.views), ...(s.reads?.description ? [{ type: 'processor', name: s.reads.processor || s.name, description: s.reads.description }] : [])
  ];
}

// A sticky of the model JSON as the importer's list of what to put on the stickies it made
export const jsonDescribed = s => (s?.name && s.description ? { description: String(s.description) } : {});
