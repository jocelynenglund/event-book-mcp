// ===========================================
// BORING MODE - Quiet Stats (SV): this week's five numbers as stat cards: the number, its label, how it moved against last week
// in words, and a bar for each day. proof: the Proof Sheet view's answer.
// -> { blank, week, note, cards: [{ key, label, n, delta: { dir, text } | null, bars }] } (feature: boring-mode, see README.md)
// ===========================================

const words = d => {
  if (!d) return null;
  if (d.dir === 'flat') return { dir: 'flat', text: 'same as last week' };
  if (d.text.includes('new')) return { dir: 'up', text: 'new this week' };
  return { dir: d.dir, text: `${d.text.replace(/^[▲▼]\s*/, '')} vs last week` };
};

export function quietStats(proof) {
  return { blank: proof.blank, week: proof.week, note: proof.note, cards: proof.cards.map(c => ({ key: c.key, label: c.label, n: c.n, delta: words(c.delta), bars: c.bars })) };
}
