// ===========================================
// RETIRE - SV: Plans To Check — the open plans whose app got a newer build than the plan was last checked against.
// -> [{ planId, app, newerBuild (the app's newest edition), unmatched: [titles of slices the build lacks] }]
// A plan counts when it is open (not retired, rejected or in a builder's hands) and has something to confirm: it follows
// its app's build, is at the press (or back from it), or has slices marked built. Its last check is the newest edition
// its slices were marked built at (none: any build is newer). The app is plan.follow, else the plan's name prefix.
// books: [{ id, events, state? }] — the plans and the build books ("<app> · built") together.
// ===========================================

import { projectState } from '../../core/projections.js';
import { appOfPlan, buildBookApp, buildAt, isBuildBook } from '../buildVersions/rules.js';
import { compareModels } from '../compare/diff.js';
import { supersededOf } from '../supersede/supersede.rules.js'; // feature: supersede

const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const alias = s => { const n = norm(s); return n === 'eventbook' ? 'eventpad' : n; };

// A build book's newest build (its snapshot projected) is the costly part, and does not change until the book's events do: keep it with them
const builtOf = new WeakMap();   // events → { n, row }
function buildOf(b) {
  const hit = builtOf.get(b.events);
  if (hit && hit.n === b.events.length) return hit.row;
  const name = (b.state || projectState(b.events)).modelName || '';
  const app = buildBookApp(name);
  const built = app && buildAt(b.events);
  const row = built ? { app, name, edition: built.edition, commit: built.commit, state: built.state } : null;
  builtOf.set(b.events, { n: b.events.length, row });
  return row;
}

// The newest build of each app: { app (normalised): { app, edition, name, commit, state } }
export function latestBuilds(books) {
  const out = {};
  for (const b of books) {
    if (!isBuildBook(b.events) || supersededOf(b.events)) continue; // feature: supersede
    const row = buildOf(b);
    if (row) out[alias(row.app)] = row;
  }
  return out;
}

export function plansToCheck(books) {
  const builds = latestBuilds(books);
  const rows = [];
  for (const b of books) {
    if (isBuildBook(b.events)) continue;
    const st = b.state || projectState(b.events);
    const slices = Object.values(st.slices);
    if (st.retired || st.rejected || st.press?.stage === 'building' || !slices.length) continue;
    const app = st.follow?.app || appOfPlan(st);
    const build = app && builds[alias(app)];
    if (!build) continue;
    const done = slices.filter(s => s.built);
    if (!(st.follow || st.press || done.length)) continue;
    const checked = Math.max(0, ...done.map(s => Number(s.builtEdition) || 0));
    if (!(build.edition > checked)) continue;
    const unmatched = compareModels(st, build.state).rows.filter(r => r.plan && !(r.built && (r.status === 'built' || r.status === 'differs'))).map(r => r.title);
    rows.push({ planId: b.id, app: build.app, newerBuild: build.edition, unmatched });
  }
  return rows.sort((a, b) => String(a.planId).localeCompare(String(b.planId)));
}
