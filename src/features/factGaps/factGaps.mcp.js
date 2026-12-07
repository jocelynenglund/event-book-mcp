// What the agent tools (tools/eventpad-mcp) say about Fact Gaps: add_gap and fill_gap on a fact book, and the gap lines of the outline.
// The slice is found as every tool finds one (#ref, S-number or title); a gap by its number (G1) or the id the outline prints.
import { markFactGap, fillFactGap } from './factGaps.command.js';
import { openFactGaps, findFactGap, gapLabel, gapWhere, isFactBook } from './factGaps.rules.js';

export const factGapsMcp = ({ state, findSlice, nameOf }) => ({
  isFactBook: () => isFactBook(state()),
  // add_gap {slice, field?, sticky?, note|question}
  add({ slice, sticky, field, note, question, by }) {
    if (!slice) throw new Error('Give slice (#ref, S-number or title): the slice the gap is on');
    const s = findSlice(slice);
    const refused = markFactGap({ sliceId: s.id, sticky: sticky || null, field: field || null, note: note ?? question, by });
    if (refused) throw new Error(refused);
    const g = openFactGaps(state(), s.id).at(-1);
    return `Gap ${gapLabel(g)} marked on ${gapWhere(state(), g)}${field ? '' : ` (${nameOf(s, state())})`}: ${g.question}. It is an open question until somebody fills it (fill_gap {gap: "${gapLabel(g)}"}).`;
  },
  // fill_gap {gap, answer?}
  fill({ gap, answer, by }) {
    const g = findFactGap(state(), gap);
    const refused = fillFactGap({ gap, text: answer || '', by });
    if (refused) throw new Error(refused);
    return `Gap ${gapLabel(g)} filled${answer ? `: ${String(answer).trim()}` : ' (marked done)'}.`;
  },
  // the gap lines of the outline, under their slice
  lines(sliceId) {
    return openFactGaps(state(), sliceId).map(g => `   ? gap ${gapLabel(g)}${g.field ? ` on ${gapWhere(state(), g)}` : ''}: ${g.question} (fill_gap {gap: "${gapLabel(g)}"})`);
  }
});
