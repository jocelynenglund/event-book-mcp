// ===========================================
// STICKY DESCRIPTIONS - the agent tools' side (tools/eventpad-mcp/server.mjs loads this one file)
// - the outline lists a slice's described stickies under it ("   cmd Place Order: …");
// - set_fields and rename_sticky take an optional `description` for the sticky they act on: found the same way (slice, sticky, kind),
//   checked before anything changes, recorded after (one write: one undo step); "" clears it.
// ===========================================

import { decideDescribe, MAX_LENGTH } from './stickyDescriptions.rules.js';
import { describeSticky } from './stickyDescriptions.command.js';

const TAG = { screen: 'screen', processor: '⚙', command: 'cmd', readModel: 'rm', event: 'evt' };
const ORDER = ['screen', 'processor', 'command', 'readModel', 'event'];

// Under a slice in the outline: one line per described sticky (els: the stickies the slice shows)
export const outlineDescriptionLines = els => ORDER.flatMap(t => els.filter(e => e.type === t && e.description))
  .map(e => `   ${TAG[e.type]} ${e.name}: ${e.description.replace(/\n/g, ' / ')}`);

const PROP = { type: 'string', description: `Optional: this sticky's own short description (at most ${MAX_LENGTH} characters, shown on the board with a ¶ and in the outline). "" clears it.` };

// tools: the server's tool list; ctx: { state, findSlice, pickByKind } to find the sticky as the tool does
export function withDescriptions(tools, ctx) {
  const stickyOf = {
    set_fields: ({ slice, sticky, kind }) => {
      const s = ctx.findSlice(slice), st = ctx.state();
      const own = s.elements.map(id => st.elements[id]).filter(e => e && ['command', 'event', 'readModel', 'screen', 'processor'].includes(e.type));
      return ctx.pickByKind(own, sticky, kind, `${slice} has no command, event, view, screen or automation "${sticky}"`);
    },
    rename_sticky: ({ sticky, slice, kind }) => {
      const st = ctx.state();
      const pool = slice ? ctx.findSlice(slice).elements.map(id => st.elements[id]) : Object.values(st.elements);
      const unique = [...new Map(pool.filter(e => e && ['command', 'event', 'readModel', 'screen', 'processor'].includes(e.type)).map(e => [e.id, e])).values()];
      return ctx.pickByKind(unique, sticky, kind, `No sticky "${sticky}"`, 'give slice to say which');
    }
  };
  tools.filter(t => stickyOf[t.name]).forEach(tool => {
    tool.inputSchema.properties.description = PROP;
    tool.description += ` Optional description: the sticky's own short description (at most ${MAX_LENGTH} characters; "" clears it).`;
    const run = tool.run;
    tool.run = async args => {
      if (args.description === undefined) return run(args);
      if (typeof args.description !== 'string') throw new Error('description is text ("" clears it)');
      const el = stickyOf[tool.name](args);
      const check = decideDescribe(ctx.state(), el.id, args.description);
      if (check.refused && !check.unchanged) throw new Error(check.refused);
      const out = await run(args);
      const why = describeSticky(el.id, args.description);
      return `${out}\n${why ? `Description: ${why.toLowerCase()} (unchanged).` : args.description.trim() ? 'Description set.' : 'Description cleared.'}`;
    };
  });
}
