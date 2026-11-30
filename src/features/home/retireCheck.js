// ===========================================
// HOME - Retire Check: how many slices of a plan its app's newer build does not match, for the editor's tray (feature: home, see README.md)
// The answer needs the plan's model set against the whole build (a snapshot of thousands of scenarios), so it is never worked out while
// the page is being drawn. It is remembered in the plan's summary together with what it was worked out against (the build book and its
// stamp); a plan whose answer is missing or out of date is checked afterwards, one at a time, when the browser is idle, and the tray
// draws again once something changed. Until then the last answer stands (a plan edited a moment ago keeps its old count).
// books: [{ id, stamp, summary, events (read when asked), state }]
// ===========================================

import { summaryOf, rememberRetire } from './bookSummary.js';
import { timed } from '../../core/perf.js';
import { plansToCheck } from '../retire/plansToCheck.read.js';

// The newest build book of each app (the last one listed when two are of the same app): alias → book
function buildsOf(books) {
  const out = new Map();
  for (const b of books) {
    const s = summaryOf(b);
    if (s.build && s.made && !s.superseded) out.set(s.made.app, b);
  }
  return out;
}

// For each plan worth checking: what it is checked against, and what its remembered answer says
function checks(books) {
  const builds = buildsOf(books), out = [];
  for (const b of books) {
    const s = summaryOf(b);
    if (!s.cand) continue;
    const build = builds.get(s.cand.app);
    if (!build) continue;
    const made = summaryOf(build).made;
    if (!(made.edition > s.cand.checked)) continue;      // nothing newer than what the plan was last checked against
    const against = build.stamp ? `${build.id}|${build.stamp}` : null;
    out.push({ plan: b, build, against, fresh: !!against && s.retire?.against === against });
  }
  return out;
}

// { planId: n } from the remembered answers (only those with something unmatched), for the tray
export function retireCounts(books) {
  const out = new Map();
  for (const c of checks(books)) { const n = summaryOf(c.plan).retire?.n || 0; if (n) out.set(c.plan.id, n); }
  return out;
}

// The plans whose answer is missing or out of date
export const retireDue = books => checks(books).filter(c => c.against && !c.fresh);

const later = fn => (typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout: 1000 }) : setTimeout(fn, 0));
let filling = false;

// Check the due plans one at a time (when idle); onChange(true) when an answer changed what the tray says
export function fillRetire(books, { onChange = () => {}, check = defaultCheck } = {}) {
  if (filling) return;
  const todo = retireDue(books);
  if (!todo.length) return;
  filling = true;
  let changed = false;
  const step = () => {
    const c = todo.shift();
    if (!c) { filling = false; if (changed) onChange(true); return; }
    try {
      const was = summaryOf(c.plan).retire?.n || 0;
      const n = timed('home:retire-check', () => check(c.plan, c.build));
      keep(c.plan, { against: c.against, n });
      if (n !== was) changed = true;
    } catch (e) { keep(c.plan, { against: c.against, n: summaryOf(c.plan).retire?.n || 0 }); }
    setTimeout(() => later(step), 60);   // a breath between plans: each check is a long task
  };
  later(step);
}

// The answer goes into the plan's summary (and the device's memory of it)
function keep(plan, retire) {
  summaryOf(plan).retire = retire;
  rememberRetire(plan.id, retire);
}

// The plan against its build: the same answer the tray used to get from plansToCheck over every book
function defaultCheck(plan, build) {
  const row = plansToCheck([plan, build]).find(r => r.planId === plan.id);
  return row ? row.unmatched.length : 0;
}
