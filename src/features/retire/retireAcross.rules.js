// ===========================================
// RETIRE - SC: Retire Plan, against one or several build books. An app split in two (or per module) has its slices spread
// over several build books: a plan slice counts as built when ANY of them has it (matched as Compare matches). Every
// slice matched across the union: each is marked built at the commit of the build that has it, and the plan is retired,
// PlanRetired { …, against: [build book names], matched }. Else refused, naming the slices no book has; nothing is changed.
// Pure: the plan's history and the builds [{ name, state, commit, edition }] in; { events, confirmed }, { refused, unmatched } or { already } out.
// One build book is the old Retire Shipped (rules.js), with `against` added to the event.
// ===========================================

import { projectState, sliceTitle } from '../../core/projections.js';
import { compareModels } from '../compare/diff.js';
import { retirePlan, retireShipped } from './rules.js';
import { retireOnHerWord } from './retireAnyway.rules.js';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function withAgainst(r, against) {
  if (!r.events) return r;
  const events = r.events.map(e => e.type === 'PlanRetired' ? { ...e, data: { ...e.data, against, matched: r.confirmed ?? null } } : e);
  return { ...r, events };
}

// anyway: { herWords, when?, agent? } retires it on her word when slices are unmatched (see retireAnyway.rules.js: retireOnHerWord)
export function retireAcross(history, builds, { modelId = null, map = [], now = new Date().toISOString(), anyway = null } = {}) {
  const r = retireAcrossBuilds(history, builds, { modelId, map, now });
  if (!anyway || r.already) return r;
  if (!String(anyway.herWords ?? '').trim()) return { refused: 'Retire anyway needs her words, verbatim' };
  if (!r.unmatched) return r; // every slice matched: the plain retirement, no word needed
  return retireOnHerWord(history, r, { modelId, now, ...anyway, against: builds.map(b => b.name) });
}

function retireAcrossBuilds(history, builds, { modelId, map, now }) {
  const against = builds.map(b => b.name);
  if (builds.length === 1) {
    const b = builds[0];
    return withAgainst(retireShipped(history, b.state, { modelId, commit: b.commit, edition: b.edition, map, now }), against);
  }
  const plan = projectState(history);
  if (plan.retired) return { already: true };
  const perBuild = builds.map(b => ({ b, rows: compareModels(plan, b.state).rows.filter(r => r.plan) }));
  const count = perBuild[0]?.rows.length || 0;
  if (!count) return { refused: 'The plan has no slices to confirm' };
  const matched = r => r.built && (r.status === 'built' || r.status === 'differs');
  const byName = (b, name) => Object.values(b.state.slices).find(s => sliceTitle(s, b.state).trim().toLowerCase() === String(name).trim().toLowerCase());
  const found = [], unmatched = [];
  for (let i = 0; i < count; i++) {
    const row = perBuild[0].rows[i];
    let hit = perBuild.find(p => matched(p.rows[i]))?.b;
    const m = map.find(x => x.sliceId === row.plan.id);
    if (!hit && m) hit = builds.find(b => byName(b, m.built));
    if (hit) found.push({ row, build: hit }); else unmatched.push({ sliceId: row.plan.id, title: row.title });
  }
  if (unmatched.length) {
    return { refused: `${plural(unmatched.length, 'slice', 'slices')} ${unmatched.length === 1 ? 'isn\'t' : 'aren\'t'} in these build books: ${unmatched.map(u => u.title).join(', ')}. Nothing was changed.`, unmatched,
      marks: found.filter(f => !(f.row.plan.built && f.row.plan.builtCommit === f.build.commit))
        .map(f => ({ type: 'SliceMarkedBuilt', data: { sliceId: f.row.plan.id, commit: f.build.commit, ...(f.build.edition != null ? { edition: f.build.edition } : {}) } })) };
  }
  const marks = found.filter(f => !(f.row.plan.built && f.row.plan.builtCommit === f.build.commit))
    .map(f => ({ type: 'SliceMarkedBuilt', data: { sliceId: f.row.plan.id, commit: f.build.commit, ...(f.build.edition != null ? { edition: f.build.edition } : {}) } }));
  const r = retirePlan([...history, ...marks], { modelId, now });
  if (r.refused) return r;
  return withAgainst({ events: [...marks, ...r.events], confirmed: count }, against);
}
