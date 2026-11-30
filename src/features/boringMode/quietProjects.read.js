// ===========================================
// BORING MODE - Quiet Projects (SV): the busiest projects this week as rows: its name, a bar for each day, what it refined, built
// and published. runs: the Print Runs view's answer. -> { shown, rows: [{ key, project, bars, chips: [text] }]}
// (feature: boring-mode, see README.md)
// ===========================================

export function quietProjects(runs) {
  return {
    shown: runs.shown,
    rows: runs.rows.map(r => ({ key: r.key, project: r.project, bars: r.bars,
      chips: [[r.refined, 'refined'], [r.built, 'built'], [r.published, 'published']].filter(([n]) => n).map(([n, w]) => `${n} ${w}`) }))
  };
}
