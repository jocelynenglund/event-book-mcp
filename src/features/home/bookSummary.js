// ===========================================
// HOME - Book Summary: the small facts the home page needs of a book, worked out once and remembered (feature: home, see README.md)
// The home page and the shelves used to replay every book on every start (and a build book holds thousands of scenarios). Now each book
// has one small summary, remembered on this device by the book's stamp (the library index's updatedAt and the stored size: they change
// whenever its events do), so a start draws from summaries and parses no book that has not changed. A book without a fresh summary
// (the first start after an update, or one that was just edited) is worked out then, and only that one.
//
// Each home view reads only its own part of it, never the whole:
//   spine           the shelves' spine (library/screen.js spineOf)           retiredRec, superseded   the Retired shelf's row
//   name, kind, imprint, stage, since, builder, progress, newest   On your desk and On the press
//   acts            the dated happenings (proof sheet, print runs, printing log): [at, kind, n, edition]
//   refine, questions, open, cand, retire    the editor's tray
// Pure but for the memory and the remembered copy in localStorage (kept small: only the last two weeks of acts, and the newest few moves).
// ===========================================

import { projectState, liveScenarios } from '../../core/projections.js';
import { externalSlice } from '../chapterContext/chapterContext.rules.js'; // feature: chapter-context
import { rejectedPlan, projectOf, activityFromEvents } from './home.rules.js';
import { isBuildBook, buildBookApp, appOfPlan, editionRecords } from '../buildVersions/rules.js';
import { isLiterature } from '../literature/rules.js';
import { fieldSourcesAll } from '../fieldSources/rules.js';
import { retiredOf } from '../editions/rules.js';
import { supersededNote } from '../supersede/supersededNote.read.js'; // feature: supersede
import { spineOf } from '../library/screen.js';
import { planBuildProgress } from '../buildProgress/planBuildProgress.read.js';

// Bump when what a summary holds (or how it is worked out) changes: remembered ones are then worked out again
export const SUMMARY_VERSION = 1;
const KEY = 'eventpad_book_summaries';
const DAY = 86400000;
const KEEP_ACTS = 15 * DAY;      // the proof sheet looks back two weeks at most
const KEEP_MOVES = 6;            // the printing log shows six

const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const alias = s => { const n = norm(s); return n === 'eventbook' ? 'eventpad' : n; };
const COUNTED = new Set(['sketched', 'refined', 'built', 'scenario', 'answered', 'published']);

// Work a book's summary out of its events (and its state, when the caller has one)
export function computeSummary({ id, events = [], state: given }) {
  const state = given || projectState(events);
  const name = state.modelName || 'Untitled model';
  const build = isBuildBook(events);
  let newest = null;
  for (const e of events) { const t = Date.parse(e.timestamp); if (Number.isFinite(t) && (newest == null || t > newest)) newest = t; }
  const open = !build && !state.retired && !rejectedPlan(state) && !state.edition?.published && !isLiterature(state) && state.press?.stage !== 'building';
  // What waits on the editor in a plan still open (the tray counts the active ones: newest says which)
  let refine = 0, questions = 0;
  if (open) {
    const withScenarios = new Set(liveScenarios(state).map(s => s.sliceId));
    Object.values(state.slices).filter(s => externalSlice(state, s)).forEach(s => withScenarios.delete(s.id)); // feature: chapter-context
    refine = Object.values(state.slices).filter(s => !s.refined && !s.built && withScenarios.has(s.id)).length;
    questions = fieldSourcesAll(state).gaps.length;
  }
  // The plans a newer build may have left behind: what makes a plan worth checking (the check itself is retireCheck.js)
  let cand = null;
  const slices = Object.values(state.slices);
  if (!build && !state.retired && !rejectedPlan(state) && state.press?.stage !== 'building' && slices.length) {
    const app = state.follow?.app || appOfPlan(state);
    const done = slices.filter(s => s.built);
    if (app && (state.follow || state.press || done.length)) cand = { app: alias(app), checked: Math.max(0, ...done.map(s => Number(s.builtEdition) || 0)) };
  }
  let made = null;
  if (build) {
    const app = buildBookApp(name), last = editionRecords(events).at(-1);
    if (app && last?.kept) made = { app: alias(app), edition: last.edition };
  }
  const spine = spineOf({ id, events, state });
  return {
    v: SUMMARY_VERSION,
    has: events.length > 0,
    name, project: projectOf(name),
    kind: build ? 'built' : state.edition?.published ? 'published' : 'draft',
    build, retired: !!state.retired, rejected: rejectedPlan(state), published: !!state.edition?.published,
    imprint: spine.imprint,
    stage: state.press?.stage || null, since: state.press?.stage === 'building' ? state.press.since || null : null, builder: state.press?.stage === 'building' ? state.press.builder || null : null,
    progress: planBuildProgress(state, id),
    newest,
    acts: events.length ? activityFromEvents({ id, events, state }).map(a => [a.at, a.kind, a.n, a.data?.edition ?? null]) : [],
    refine, questions, open, cand, made,
    spine,
    retiredRec: retiredOf(events),
    superseded: supersededNote(events, id), // feature: supersede
    retire: null
  };
}

// The same, kept by the book's events array: a book that is passed in again (a test, a second view) is worked out once
const worked = new WeakMap();
export function summaryOf(book) {
  if (book.summary) return book.summary;
  const key = book.events;
  if (key && typeof key === 'object') {
    const hit = worked.get(key);
    if (hit && hit.state === book.state && hit.n === key.length) return hit.s;
    const s = computeSummary(book);
    worked.set(key, { s, state: book.state, n: key.length });
    return s;
  }
  return computeSummary({ ...book, events: [] });
}
export const summariesOf = books => books.map(summaryOf);

// Every dated happening in the books (what activityOf in the views reads): [{ at, kind, n, bookId, project, key, title, data }]
export function activityOf(books) {
  const out = [];
  for (const b of books) {
    const s = summaryOf(b);
    for (const [at, kind, n, edition] of s.acts) out.push({ at, kind, n, bookId: b.id, project: s.project, key: s.project.toLowerCase(), title: s.name, data: edition == null ? {} : { edition } });
  }
  return out;
}

// ---------- Remembered on this device ----------

let remembered = null;                              // id → { stamp, s }
function recall() {
  if (remembered) return remembered;
  remembered = new Map();
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (j && j.v === SUMMARY_VERSION && j.books) for (const [id, e] of Object.entries(j.books)) remembered.set(id, e);
  } catch (e) { /* none yet, or unreadable: worked out again */ }
  return remembered;
}

// What the library's copy keeps of a summary: the acts that can still count (two weeks), the last few moves of any age
function trimmed(s) {
  const from = Date.now() - KEEP_ACTS;
  const moves = s.acts.filter(a => !COUNTED.has(a[1]) || a[1] === 'published');
  const keep = new Set([...s.acts.filter(a => COUNTED.has(a[1]) && a[0] >= from), ...moves.sort((x, y) => y[0] - x[0]).slice(0, KEEP_MOVES)]);
  return { ...s, acts: s.acts.filter(a => keep.has(a)) };
}

let saveQueued = false;
function saveSoon() {
  if (saveQueued) return;
  saveQueued = true;
  setTimeout(() => {
    saveQueued = false;
    const books = {};
    for (const [id, e] of recall()) if (e.stamp) books[id] = { stamp: e.stamp, s: trimmed(e.s) };
    try { localStorage.setItem(KEY, JSON.stringify({ v: SUMMARY_VERSION, books })); } catch (e) { /* full: worked out again next visit */ }
  }, 0);
}

// How many summaries a draw had to work out (a start that remembers them all works out none): the performance guard reads it
const workedOut = [];
export const summariesWorkedOut = () => workedOut.length;
export const summariesWorkedOutIds = () => [...workedOut];

// The summary of book `id` with this stamp: the remembered one, or worked out from the book (load() gives { events, state }) and remembered
export function summaryForBook(id, stamp, load) {
  const mem = recall(), hit = mem.get(id);
  if (hit && stamp && hit.stamp === stamp) return hit.s;
  const s = computeSummary({ id, ...load() });
  workedOut.push(id);
  if (hit?.s.retire) s.retire = hit.s.retire;       // until the check runs again, the last answer stands
  mem.set(id, { stamp, s });
  if (stamp) saveSoon();
  return s;
}

// Forget the books that are gone from this device
export function keepSummariesOf(ids) {
  const keep = new Set(ids), mem = recall();
  let gone = false;
  for (const id of [...mem.keys()]) if (!keep.has(id)) { mem.delete(id); gone = true; }
  if (gone) saveSoon();
}

// The retire check's answer for a plan: how many of its slices the app's newer build does not match, and what it was worked out against
export function rememberRetire(id, retire) {
  const hit = recall().get(id);
  if (!hit) return;
  hit.s.retire = retire;
  saveSoon();
}
export const rememberedStamp = id => recall().get(id)?.stamp || null;

// For a test: forget everything remembered
export function resetSummaries() { remembered = new Map(); workedOut.length = 0; }
