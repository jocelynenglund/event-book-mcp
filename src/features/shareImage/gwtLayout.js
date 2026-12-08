// ===========================================
// SHARE IMAGE - How a scenario card is laid out in the picture
// Pure layout (no drawing): each of Given / When / Then is a block: its label on its own line, then each sticky as a chip on its
// own line, then its values one per line ("key  value"). Cards are as wide as the room they get; they grow to fit their text.
// Jocelyn, 2026-11-28: the picture's scenarios were squished into narrow cards with values run together as { key: value, … }.
// ===========================================

export const GWT_CARD = { pad: 12, nameLine: 19, labelH: 12, labelGap: 8, chipLine: 17, valueLine: 16, swatch: 10, indent: 16, maxValues: 40, maxValueLines: 12, maxKeyLines: 4 };

// One column of full-width cards for a few scenarios (up to 3), two for more; a portrait picture is always one column
export const scenarioColumns = (count, portrait = false) => (portrait || count <= 3 ? 1 : 2);

// The values a chip shows: all of them; only a step with more than maxValues (a safety cap against giant pictures) gets "+N more"
export function valueRows(vals, max = GWT_CARD.maxValues) {
  const list = vals || [];
  return { rows: list.slice(0, max), more: Math.max(0, list.length - max) };
}

// A scenario's lines as its three blocks. Each block: { label, entries[] }; an entry is a sticky (name, vals, type …) or a plain
// note (text, tone: 'muted' | 'refusal' | 'rows')
export function sectionsOf(lines) {
  const blocks = [];
  const open = label => { if (!blocks.length || blocks.at(-1).label !== label) blocks.push({ label, entries: [] }); return blocks.at(-1); };
  let last = null;
  lines.forEach(l => {
    if (l.kw === '') { (last || open('THEN')).entries.push({ text: l.text, tone: 'rows' }); return; }
    const label = l.kw === 'And' ? 'GIVEN' : l.kw === 'Q' ? 'WHEN' : l.kw.toUpperCase();
    const block = last = open(label);
    if (l.type) block.entries.push({ ...l, name: l.name ?? l.text });
    else if (l.reject) block.entries.push({ text: `✕ ${l.reason || l.text.replace(/^✕\s*/, '')}`, tone: 'refusal' });
    else if (l.nothing !== undefined) block.entries.push({ text: l.nothing ? `Nothing happens: ${l.nothing}` : 'Nothing happens', tone: 'muted' });
    else block.entries.push({ text: l.text, tone: l.kw === 'Q' ? 'query' : 'muted' });
  });
  return blocks;
}

// Measure a scenario card of the given width. env: { wrap(ctx, text, maxW, maxLines), body, mono, display } (font families)
// -> { w, h, nameLines, items[] } where an item is { kind: 'label'|'chip'|'value'|'more'|'note', y, ... }
export function measureScenarioCard(ctx, scn, { width, showValues = false, wrap, body, mono }) {
  const G = GWT_CARD, inner = width - 2 * G.pad;
  ctx.font = `700 15px ${body}`;
  const nameLines = wrap(ctx, `${scn.mustHave ? '★ ' : ''}${scn.name}`, inner, 3);
  let y = G.pad + nameLines.length * G.nameLine + 4;
  const items = [];
  const sections = scn.blocks || sectionsOf(scn.lines);
  sections.forEach(block => {
    y += G.labelGap;
    items.push({ kind: 'label', y, text: block.label });
    y += G.labelH;
    block.entries.forEach(e => {
      if (!e.type && !e.name) {
        ctx.font = `500 13px ${body}`;
        const lines = wrap(ctx, e.text, inner - (e.tone === 'rows' ? G.indent : 0), e.tone === 'rows' ? 3 : 4);
        items.push({ kind: 'note', y: y + 2, lines, tone: e.tone, x: e.tone === 'rows' ? G.indent : 0 });
        y += 2 + lines.length * G.valueLine + 2;
        return;
      }
      ctx.font = `700 13px ${body}`;
      const nameW = inner - G.swatch - 6;
      const lines = wrap(ctx, e.name, nameW, 3);
      items.push({ kind: 'chip', y: y + 3, lines, entry: e });
      y += 3 + lines.length * G.chipLine;
      if (!showValues) return;
      const { rows, more } = valueRows(e.vals);
      if (!rows.length) return;
      ctx.font = `500 11.5px ${mono}`;
      const keyW = Math.min(Math.max(...rows.map(r => ctx.measureText(r.k).width)) + 12, (inner - G.indent) * 0.5);
      rows.forEach(r => {
        ctx.font = `500 11.5px ${mono}`;
        const keys = wrap(ctx, r.k, keyW - 8, G.maxKeyLines);
        ctx.font = `500 13px ${body}`;
        const vl = wrap(ctx, r.v, inner - G.indent - keyW, G.maxValueLines);
        items.push({ kind: 'value', y, key: keys[0], keys, keyW, lines: vl });
        y += Math.max(vl.length, keys.length) * G.valueLine;
      });
      if (more) { items.push({ kind: 'more', y, text: `+${more} more` }); y += G.valueLine; }
      y += 3;
    });
  });
  return { w: width, h: y + 12, nameLines, items };
}
