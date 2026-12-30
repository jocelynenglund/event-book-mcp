#!/usr/bin/env node
// eventPAD as a local MCP server: an agent models in eventPAD with eventPAD's own commands
// (the same modules the app and its Given / When / Then tests run), and hands the model
// over as a share link (open it on the phone → Add to my library) or an import file.
//
//   claude mcp add eventpad -- node /path/to/eventpad/tools/eventpad-mcp/server.mjs
//
// Models live in one file on this machine (EVENTPAD_MCP_HOME, default ~/.eventpad-mcp).
// Few, chunky tools and short text replies, to keep the agent's tokens down.
// stdio JSON-RPC: one message per line. stdout is the protocol, so all logging goes to stderr.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import readline from 'node:readline';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { applyShortDocs } from './tool-docs.mjs';
let fullNotes = new Map(); // each tool's long description, for introduce {topic}

console.log = console.error; // the event store logs every event

// The event store keeps models in browser storage: here, a map saved to a file
const home = process.env.EVENTPAD_MCP_HOME || path.join(os.homedir(), '.eventpad-mcp');
const storeFile = path.join(home, 'store.json');
// Every agent session runs its own copy of this server on the one store file. So:
//  - The open book is the session's own. Its key (eventpad_current_model) lives in this process only: never read from the
//    file, never written to it (2026-12-05: one session opened another book and the other's next 12 slices went into it).
//    A session starts with no book open; tools that work on the open book refuse until open_model / new_model / an import.
//  - What another session saved is picked up before reading, and a save writes only the keys this session changed,
//    merged into the file as it is under a lock file (written whole to a temp file and renamed, so nobody reads half a
//    file). A key that holds a map (library links, opened-at stamps) or the shelf index merges entry by entry against what
//    this session last saw, so two sessions each adding a book (or one link) keep both. A book's own stream is one key:
//    whoever has it open writes it.
const LOCAL_KEYS = new Set(['eventpad_current_model']);
const readDisk = () => { try { return JSON.parse(fs.readFileSync(storeFile, 'utf8')); } catch (e) { return {}; } };
const mtime = () => { try { return fs.statSync(storeFile).mtimeMs; } catch (e) { return 0; } };
const disk0 = readDisk();
delete disk0.eventpad_current_model;   // an older server saved it here: ignored now
let mem = new Map(Object.entries(disk0));
let seen = mtime();
const base = new Map(mem);   // key → the text this session last read from the file (what its own changes are measured against)
const local = new Map();     // process-local keys
const dirty = new Map();   // key → its new value, or undefined when removed; not saved yet
function refresh() {
  const now = mtime();
  if (now === seen) return;
  const disk = readDisk();
  for (const k of [...mem.keys()]) if (!(k in disk) && !dirty.has(k)) mem.delete(k);
  for (const [k, v] of Object.entries(disk)) if (!dirty.has(k) && !LOCAL_KEYS.has(k)) { mem.set(k, v); base.set(k, v); }
  seen = now;
}
globalThis.localStorage = {
  getItem: k => { if (LOCAL_KEYS.has(k)) return local.has(k) ? local.get(k) : null; refresh(); return mem.has(k) ? mem.get(k) : null; },
  setItem: (k, v) => { if (LOCAL_KEYS.has(k)) { local.set(k, String(v)); return; } refresh(); mem.set(k, String(v)); dirty.set(k, String(v)); },
  removeItem: k => { if (LOCAL_KEYS.has(k)) { local.delete(k); return; } mem.delete(k); dirty.set(k, undefined); },
  clear: () => { local.clear(); for (const k of mem.keys()) dirty.set(k, undefined); mem.clear(); },
  key: i => { refresh(); return [...mem.keys()][i]; },
  get length() { refresh(); return mem.size; }
};
// The session has a book of its own open (open_model, new_model, an import: the app's openModel sets the key)
const hasOpenBook = () => local.has('eventpad_current_model');

const parse = t => { try { return JSON.parse(t); } catch (e) { return undefined; } };
const isMap = v => v && typeof v === 'object' && !Array.isArray(v);
const isShelf = v => Array.isArray(v) && v.every(x => x && typeof x === 'object' && 'id' in x);
// Our change to a key, laid over what the file holds now. Maps and the shelf index merge by entry; anything else is ours.
function merged(key, ours, theirs, was) {
  const o = parse(ours), t = parse(theirs), b = parse(was);
  if (isMap(o) && isMap(t)) {
    const out = { ...t }, old = isMap(b) ? b : {};
    for (const k of Object.keys(o)) if (JSON.stringify(o[k]) !== JSON.stringify(old[k])) out[k] = o[k];
    for (const k of Object.keys(old)) if (!(k in o)) delete out[k];
    return JSON.stringify(out);
  }
  if (key === 'eventpad_models' && isShelf(o) && isShelf(t)) {
    const old = isShelf(b) ? b : [], oldIds = new Set(old.map(x => x.id)), ourIds = new Set(o.map(x => x.id));
    const out = t.filter(x => !(oldIds.has(x.id) && !ourIds.has(x.id)));   // we deleted it
    for (const x of o) {
      const at = out.findIndex(y => y.id === x.id), was1 = old.find(y => y.id === x.id);
      if (at < 0) out.push(x);
      else if (!was1 || JSON.stringify(was1) !== JSON.stringify(x)) out[at] = { ...out[at], ...x };
    }
    return JSON.stringify(out);
  }
  return ours;
}
// A lock file (created exclusively) is held while the file is read, merged and renamed; one a dead session left is taken after 10 s
const lockFile = `${storeFile}.lock`;
const nap = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function withLock(fn) {
  const until = Date.now() + 15000;
  for (;;) {
    try { fs.closeSync(fs.openSync(lockFile, 'wx')); break; }
    catch (e) {
      if (e.code !== 'EEXIST') throw e;
      try { if (Date.now() - fs.statSync(lockFile).mtimeMs > 10000) fs.rmSync(lockFile, { force: true }); } catch (x) { /* gone already */ }
      if (Date.now() > until) fs.rmSync(lockFile, { force: true });
      else nap(5 + Math.floor(Math.random() * 20));
    }
  }
  try { return fn(); } finally { fs.rmSync(lockFile, { force: true }); }
}
const persist = () => {
  fs.mkdirSync(home, { recursive: true });
  withLock(() => {
    const disk = readDisk();
    delete disk.eventpad_current_model;
    for (const [k, v] of dirty) {
      if (v === undefined) delete disk[k];
      else disk[k] = k in disk ? merged(k, v, disk[k], base.get(k)) : v;
    }
    const tmp = `${storeFile}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(disk));
    fs.renameSync(tmp, storeFile);
    dirty.clear();
    mem = new Map(Object.entries(disk));
    base.clear(); for (const [k, v] of mem) base.set(k, v);
    seen = mtime();
  });
  pushLive();
};

const src = new URL('../../src/', import.meta.url);
const es = await import(new URL('core/eventStore.js', src));
const pr = await import(new URL('core/projections.js', src));
const c = await import(new URL('features/board/command.js', src));
const { automationReads, processorTriggers, shownStickies } = await import(new URL('features/board/processorReads.js', src));
const arr = await import(new URL('features/arrange/command.js', src));
const sc = await import(new URL('features/scenarios/command.js', src));
const ol = await import(new URL('features/outline/command.js', src));
const og = await import(new URL('features/outlineGoals/mcp.js', src)); // feature: outline-goals
const cm = await import(new URL('features/comments/command.js', src));
const cloneMcp = await import(new URL('features/cloneSlice/cloneSlice.mcp.js', src)); // feature: clone-slice
const flowsMcp = await import(new URL('features/alternateFlows/alternateFlows.mcp.js', src)); // feature: alternate-flows
const logMcp = await import(new URL('features/checkoutLog/checkoutLog.mcp.js', src)); // feature: checkout-log
const splitMcp = await import(new URL('features/splitEndings/splitEndings.mcp.js', src)); // feature: split-endings
const picturesMcp = await import(new URL('features/screenPictures/screenPictures.mcp.js', src)); // feature: screen-pictures
const workLinksMcp = await import(new URL('features/workItemLinks/workItemLinks.mcp.js', src)); // feature: work-item-links
const fgMod = await import(new URL('features/factGaps/factGaps.mcp.js', src)); // feature: fact-gaps
const ccMcp = await import(new URL('features/chapterContext/chapterContext.mcp.js', src)); // feature: chapter-context
const clRules = await import(new URL('features/chapterLinks/chapterLinks.rules.js', src)); // feature: chapter-links
const ccCommand = await import(new URL('features/chapterContext/chapterContext.command.js', src)); // feature: chapter-context
const { modelMdTools } = await import(new URL('features/modelMd/modelMd.mcp.js', src)); // feature: model-md
const modelJson = await import(new URL('features/modelJson/modelJson.command.js', src)); // feature: model-json
const emdMcp = await import(new URL('features/emd/emd.mcp.js', src)); // feature: emd
const sdMcp = await import(new URL('features/stickyDescriptions/stickyDescriptions.mcp.js', src)); // feature: sticky-descriptions
const publicMcp = await import(new URL('features/publicLibrary/publicLibrary.mcp.js', src)); // feature: public-library
const eventbookFile = await import(new URL('features/eventbookFile/eventbookFile.rules.js', src)); // feature: eventbook-file
// What other features say beside a sticky in the outline: (sticky) → words or ''
const outlineNotes = [
  (await import(new URL('features/pages/pages.mcp.js', src))).outlineNote, // feature: pages
  (await import(new URL('features/storedElsewhere/storedElsewhere.mcp.js', src))).outlineNote, // feature: stored-elsewhere
];
// What other features say at the end of a slice's line in the outline: (state, slice) → ' · words' or ''
const sliceNotes = [
  cloneMcp.alternateNote, // feature: clone-slice
  flowsMcp.flowNote, // feature: alternate-flows
];
const sliceNoteOf = (st, s) => sliceNotes.map(note => note(st, s)).join('');
const noteOf = e => outlineNotes.map(note => note(e)).filter(Boolean).map(w => ` (${w})`).join('');
const storedCmd = await import(new URL('features/storedElsewhere/storedElsewhere.command.js', src)); // feature: stored-elsewhere
const storedRules = await import(new URL('features/storedElsewhere/storedElsewhere.rules.js', src)); // feature: stored-elsewhere
const cmRead = await import(new URL('features/comments/read.js', src));
const { kindOf } = await import(new URL('features/testImport/spec.js', src));
const fromExport = await import(new URL('features/testImport/fromExport.js', src));
const { commentEventTypes } = await import(new URL('core/constants.js', src));
const { snapshotEvents } = await import(new URL('features/snapshot/command.js', src));
const ssc = await import(new URL('features/screenSelect/screenSelect.command.js', src)); // feature: screen-select
const sketchCmd = await import(new URL('features/pad/screenSketch.command.js', src));
const padScreen = await import(new URL('features/pad/padScreen.rules.js', src));
const gen = await import(new URL('features/specs/generate.js', src));
const ps = await import(new URL('features/press/command.js', src));
const rtc = await import(new URL('features/retire/command.js', src));
const rta = await import(new URL('features/retire/retireAcross.rules.js', src));
const supc = await import(new URL('features/supersede/supersede.command.js', src)); // feature: supersede
const rj = await import(new URL('features/rejectPlan/rejectPlan.command.js', src)); // feature: reject-plan
const { pressQueueRows } = await import(new URL('features/rejectPlan/pressQueueRows.read.js', src)); // feature: reject-plan
const pbv = await import(new URL('features/buildVersions/rules.js', src));
const bp = await import(new URL('features/buildProgress/command.js', src));
const { sliceProgress } = await import(new URL('features/buildProgress/sliceProgress.read.js', src));
const ar = await import(new URL('features/article/command.js', src));
const lit = await import(new URL('features/literature/command.js', src));
const litr = await import(new URL('features/literature/rules.js', src));
const sug = await import(new URL('features/literature/suggestions.js', src));
const auto = await import(new URL('features/automate/command.js', src));
const fsrc = await import(new URL('features/fieldSources/rules.js', src));
const fixl = await import(new URL('features/fieldSources/fixList.read.js', src));
const fixc = await import(new URL('features/fieldSources/fixes.command.js', src));
const { fieldTrace } = await import(new URL('features/fieldTrace/fieldTrace.read.js', src));
const { mappingOf, propOf } = await import(new URL('features/fieldMapping/mappings.js', src));
const { splitStickyField } = await import(new URL('features/fieldMapping/fieldText.js', src));
const { rowText } = await import(new URL('features/viewQueries/query.js', src));
const { isQueryField } = await import(new URL('features/viewQueries/queryFields.js', src));
const { isEarlierField } = await import(new URL('features/earlierFields/earlierFields.js', src));
// Steps and scenarios are built by the same code ☰ → Import uses for an Event Book plan file
const { addStep, addFields, addScenario, checkScenario, chapterId: chapterIdIn, checkPlan, buildPlan, checkStepMarks, checkSteps, eventSpecs, addEvents } = await import(new URL('features/planFile/build.js', src));
const { withExampleDrafts, confirmDraft } = await import(new URL('features/fieldExamples/fieldExamples.command.js', src)); // feature: field-examples
const { fieldSuffix } = await import(new URL('core/constants.js', src));
es.loadEventStream();

const lib = await import('./library.mjs');
const { padTools } = await import('./pad.mjs');
const upd = await import('./update.mjs');
const { createShares } = await import('./shares.mjs');   // feature: share-links
// The version the server reports is the one literal in serverInfo below (scripts/pack-mcp.mjs and update_eventbook read it from the file too)
const SERVER_VERSION = fs.readFileSync(new URL(import.meta.url), 'utf8').match(/serverInfo: \{ name: 'eventpad', version: '([^']+)'/)?.[1] || '0.0.0';
// The checkout this server runs from (EVENTPAD_MCP_CHECKOUT is for tests)
const checkoutDir = process.env.EVENTPAD_MCP_CHECKOUT || path.dirname(new URL(import.meta.url).pathname);
const codec = await import('../snapshotCodec.mjs');

const PROD_API = 'https://labsapi-hmeva5cfhdfkejhz.westeurope-01.azurewebsites.net/api/eventpad';
const SHARE_API = process.env.EVENTPAD_SHARE_API || process.env.EVENTPAD_API || PROD_API;
const API = (process.env.EVENTPAD_API || PROD_API).replace(/\/$/, '');
const APP = process.env.EVENTPAD_APP || 'https://eventbook.itsybit.se/';

// The keys a step of add_steps takes: any other is an error, never silently dropped
const stepKeys = ['kind', 'name', 'screen', 'command', 'event', 'events', 'readModel', 'list', 'table', 'storage', 'external', 'published', 'to', 'when', 'using', 'todo', 'processor', 'result', 'fields', 'screenFields', 'description', 'scenarios'];

// ---------- Reading the model ----------

const state = () => pr.projectState();
const factGaps = () => fgMod.factGapsMcp({ state, findSlice, nameOf }); // feature: fact-gaps
const kindLabel = { SC: 'Do', SV: 'See', AU: 'Auto' };
const sliceRefs = st => pr.getOrderedSlices(st).map((s, i) => ({ ref: `S${i + 1}`, short: shortRef(s), slice: s }));

// A slice's stable ref: "#" and the last 5 characters of its id (ids end in 5 random base-36 characters, never
// change, and don't move when slices are inserted: unlike the S-number). findSlice takes it as the S-number or the title.
const sliceLabelIn = st => id => { const hit = sliceRefs(st).find(x => x.slice.id === id); return hit ? `${hit.ref} ${pr.sliceTitle(hit.slice, st)}` : 'removed slice'; };
const sliceLabel = id => sliceLabelIn(state())(id);
const shortRef = s => pr.sliceShortRef(s.id);

// What this session has been told about the slice numbering, per open model: slice id → { n, title }. An S-number
// outline, add_steps or edit_slice printed is a promise; when a slice has moved since, naming it by that S-number is
// refused (the caller means the slice they saw, which now has another number), so a shifted book never edits the wrong slice.
const told = new Map();
const toldNow = () => { const id = es.getCurrentModelId(); if (!told.has(id)) told.set(id, new Map()); return told.get(id); };
function learnNumbers(st, ids) {
  const m = toldNow(), all = pr.getOrderedSlices(st);
  all.forEach((s, i) => {
    if (ids && !ids.includes(s.id)) return;
    for (const [k, v] of m) if (v.n === i + 1 && k !== s.id) m.delete(k);   // another slice had that number: its news is old
    m.set(s.id, { n: i + 1, title: pr.sliceTitle(s, st) });
  });
}
// Models whose numbering changed during this session (a reply printed a shift): until the next full outline an S-number is
// good for reading only. Edits take the ref or the title, because "S4" may be a slice the caller never meant.
const shiftedModels = new Set();
const forgetNumbers = () => { toldNow().clear(); shiftedModels.delete(es.getCurrentModelId()); };
// True while a tool that edits runs (set per call): a read-only tool may take an S-number at any time
let editing = false;
// "S8 Seven (#k3f9q)": a slice as the replies name it (and what the caller now knows it as)
function nameOf(slice, st = state()) {
  const i = pr.getOrderedSlices(st).findIndex(x => x.id === slice.id);
  learnNumbers(st, [slice.id]);
  return `S${i + 1} ${pr.sliceTitle(slice, st)} (${shortRef(slice)})`;
}
// What moved since the caller was told: [{ id, from, to (null: gone), title }], in the new order
function shifted(st, base) {
  const now = new Map(pr.getOrderedSlices(st).map((s, i) => [s.id, i + 1]));
  return [...base].filter(([id, v]) => now.get(id) !== v.n && (now.has(id) || v.gone))
    .map(([id, v]) => ({ id, from: v.n, to: now.get(id) ?? null, title: st.slices[id] ? pr.sliceTitle(st.slices[id], st) : v.title }))
    .sort((a, b) => (a.to ?? 1e9) - (b.to ?? 1e9));
}
const shiftLine = (x, st) => x.to ? `S${x.from} → S${x.to} ${x.title} (${shortRef({ id: x.id })})` : `S${x.from} ${x.title} (${shortRef({ id: x.id })}) is gone`;
function staleNumbering(k, st, cur) {
  const m = toldNow(), hit = [...m].find(([, v]) => v.n === k);
  if (!hit || hit[0] === cur?.id) return;
  const moved = shifted(st, new Map([...m].map(([id, v]) => [id, { ...v, gone: true }])));
  const lines = moved.slice(0, 12).map(x => x.to ? `S${x.from} is now S${x.to} (${x.title}) ${shortRef({ id: x.id })}` : `S${x.from} (${x.title}) ${shortRef({ id: x.id })} was deleted`);
  throw new Error(`Numbering changed since your last outline: ${lines.join('; ')}${moved.length > 12 ? `; and ${moved.length - 12} more` : ''}. Nothing was changed: S${k} is ${cur ? `now ${pr.sliceTitle(cur, st)}` : 'no slice now'}. Use the ref (${shortRef({ id: hit[0] })} is the one you saw as S${k}) or the title, or re-read the outline.`);
}

// A slice by its stable ref (#k3f9q), its S-number (from the outline), its id or its title
function findSlice(ref, st = state(), { destructive = false } = {}) {
  const all = sliceRefs(st);
  const key = String(ref).trim().toLowerCase();
  if (/^#[a-z0-9_-]+$/.test(key)) {
    const hits = all.filter(x => x.short === key);
    if (hits.length > 1) throw new Error(`${hits.length} slices share the ref ${ref}: use their full ids (${hits.map(x => x.slice.id).join(', ')})`);
    if (!hits.length) throw new Error(`No slice "${ref}" (use a ref like #k3f9q from the outline, an S-number, or its title)`);
    return hits[0].slice;
  }
  const num = /^s(\d+)$/.exec(key);
  if (num) {
    const at = all[Number(num[1]) - 1];
    if (destructive && at) throw new Error(`To delete, name the slice by its ref or title (${at.ref} is ${pr.sliceTitle(at.slice, st)} ${at.short}) — numbers shift. Nothing was changed.`);
    if (editing && shiftedModels.has(es.getCurrentModelId())) {
      const saw = [...toldNow()].filter(([, v]) => v.n === Number(num[1])).map(([id, v]) => `You saw ${ref} as ${v.title} ${shortRef({ id })}${state().slices[id] ? '' : ' (now gone)'}.`);
      const mapping = all.slice(0, 40).map(x => `${x.ref} ${pr.sliceTitle(x.slice, st)} ${x.short}`);
      throw new Error(`Numbering changed in this session, so an S-number can't pick the slice to edit (${ref} may not be the one you meant). Nothing was changed. ${saw.join(' ')} Name it by its ref (#xxxxx) or the title; now:\n${mapping.join('\n')}${all.length > 40 ? `\n… and ${all.length - 40} more: read the outline` : ''}\nA full outline makes S-numbers good again.`);
    }
    staleNumbering(Number(num[1]), st, at?.slice);
  }
  const hit = all.find(x => x.ref.toLowerCase() === key || x.slice.id === ref)
    || all.find(x => pr.sliceTitle(x.slice, st).toLowerCase() === key);
  if (!hit) throw new Error(`No slice "${ref}" (use a ref like #k3f9q or an S-number from the outline, or its title)`);
  return hit.slice;
}

// What the caller knew of the numbering before a tool that edits ran (what it was told, else what was there), and what
// that tool shifted: "S3 → S4 Three (#k3f9q)" for every slice that moved, so the caller's picture is right again
function numberingBefore() {
  const st = state(), base = new Map(pr.getOrderedSlices(st).map((x, i) => [x.id, { n: i + 1, title: pr.sliceTitle(x, st), gone: true }]));
  for (const [id, v] of toldNow()) if (base.has(id)) base.set(id, { ...v, gone: true });
  return base;
}
function numberingNote(base) {
  const st = state(), moved = shifted(st, base).filter(x => x.to), m = toldNow();
  for (const id of [...m.keys()]) if (!st.slices[id]) m.delete(id);
  const fresh = pr.getOrderedSlices(st).map(x => x.id).filter(id => !base.has(id));
  if (!moved.length) { learnNumbers(st, fresh); return ''; }
  shiftedModels.add(es.getCurrentModelId());
  const shown = moved.slice(0, 40);
  learnNumbers(st, [...shown.map(x => x.id), ...fresh]);
  return `\nNumbering changed (S-numbers shift when a slice is inserted, moved or deleted; the ref never does):\n${shown.map(x => shiftLine(x, st)).join('\n')}${moved.length > shown.length ? `\n… and ${moved.length - shown.length} more: re-read the outline` : ''}`;
}

// A happy case just drafted from examples: say so, and what to do with it // feature: field-examples
const draftNote = (ids, st = state()) => (ids.length ? `\nDrafted a happy case (not confirmed) on ${ids.map(id => nameOf(st.slices[id], st)).join(', ')}: edit_slice {slice, confirmDraft: true} keeps it, delete_scenario drops it.` : ''); // feature: field-examples

// "Scenarios now (2):" and one line each (★ must have, ✓ nice to have): what a slice has after a change to it
function scenariosNow(slice, st = state()) {
  const scns = [...pr.getScenariosForSlice(slice.id, st)].sort((a, b) => !!b.mustHave - !!a.mustHave);
  const drafts = pr.getDraftScenarios(slice.id, st).map(x => `\n  ◌ ${x.name} (draft, not confirmed)`).join(''); // feature: field-examples
  return (scns.length ? `\nScenarios now (${scns.length}):\n${scns.map(x => `  ${x.mustHave ? '★' : '✓'} ${x.name}`).join('\n')}` : '\nScenarios now: none') + drafts;
}

// The sticky called this (any kind) that carries this field: slice narrows it down; throws one line when there isn't exactly one
function stickyNamed(name, field, slice, st = state()) {
  const key = String(name).trim().toLowerCase();
  const pool = slice ? findSlice(slice, st).elements.map(id => st.elements[id]) : Object.values(st.elements);
  const named = [...new Map(pool.filter(e => e && e.name.trim().toLowerCase() === key).map(e => [e.id, e])).values()];
  if (!named.length) throw new Error(`No sticky "${name}"${slice ? ` on ${pr.sliceTitle(findSlice(slice, st), st)}` : ''}`);
  const carrying = named.filter(e => propOf(e, field));
  if (!carrying.length) throw new Error(`${named[0].name} has no field ${field}`);
  if (carrying.length > 1) throw new Error(`${carrying.length} stickies are called "${name}" and carry ${field} (${carrying.map(e => e.type).join(', ')}): give slice to say which`);
  return carrying[0];
}

// The kinds an agent says (command, event, view, screen, automation) and the sticky types they are stored as
const KIND_TYPE = { command: 'command', event: 'event', view: 'readModel', screen: 'screen', automation: 'processor' };
const kindName = type => Object.keys(KIND_TYPE).find(k => KIND_TYPE[k] === type) || type;
const KIND = { type: 'string', enum: Object.keys(KIND_TYPE), description: 'Picks among stickies that share a name: command, event, view (a read model), screen or automation' };
// The one sticky called `name` (kind narrows it): throws `none` when there isn't one, and lists the kinds when several (different ids) match
function pickByKind(pool, name, kind, none, also = '') {
  if (kind !== undefined && !KIND_TYPE[kind]) throw new Error(`kind is one of ${Object.keys(KIND_TYPE).join(', ')}`);
  const key = String(name).trim().toLowerCase();
  const named = [...new Map(pool.filter(e => e && e.name.trim().toLowerCase() === key).map(e => [e.id, e])).values()];
  if (!named.length) throw new Error(none);
  const hits = kind ? named.filter(e => e.type === KIND_TYPE[kind]) : named;
  if (!hits.length) throw new Error(`"${name}" is not a ${kind} (it is: ${named.map(e => kindName(e.type)).join(', ')})`);
  if (hits.length > 1) {
    const kinds = hits.map(e => kindName(e.type)), distinct = Object.keys(KIND_TYPE).filter(k => kinds.includes(k));
    if (!kind && distinct.length > 1) throw new Error(`'${name}' is both ${distinct.slice(0, -1).map(k => 'a ' + k).join(', ')} and a ${distinct.at(-1)}${hits.length > distinct.length ? ' (and more than one of a kind)' : ''}: say kind`);
    throw new Error(`${hits.length} stickies are called "${name}" (${kinds.join(', ')}): ${also || 'name a slice'}`);
  }
  return hits[0];
}

const chapterId = name => chapterIdIn(name);
// What an event is beyond a plain event (stored elsewhere is noted by the outline notes): another system's, or one of ours published to other systems
const eventMark = el => noteOf(el) + (el.external ? ' (external)' : '')
  + (el.published && !el.external ? ` (integration${el.to?.length ? ' → ' + el.to.join(', ') : ''})` : '');
const props = el => (el.properties?.length ? ` (${el.properties.map(p => (isQueryField(el, p.name) ? '?' : isEarlierField(el, p.name) ? '^' : '') + p.name + (p.example ? fieldSuffix(p) : p.type && p.type !== 'string' ? ':' + p.type : '') + (mappingOf(state(), el, p.name) ? ` ← ${mappingOf(state(), el, p.name).sources.map(x => x.text + (x.whole && !/^each /.test(x.text) ? ' (whole)' : '')).join(', ')}` : '')).join(', ')})` : '');

// A literature book's outline: paragraphs in order, each with its sentences numbered (where scenarios would be)
function literatureOutline(st, { chapter } = {}) {
  const tags = st.tags?.length ? ` [${st.tags.join(', ')}]` : '';
  const lines = [`${st.modelName || 'Untitled draft'}${st.modelDescription ? ': ' + st.modelDescription : ''}${tags} (literature)`];
  if (ar.inRounds(st)) lines.push(ar.reviewRounds(st).text);
  const open = litr.openSuggestions(st);
  if (open.length) lines.push(`${open.length} suggestion${open.length === 1 ? '' : 's'} open: only the author accepts them`);
  const refs = new Map(sliceRefs(st).map(x => [x.slice.id, x.ref])), shorts = new Map(sliceRefs(st).map(x => [x.slice.id, x.short])), shown = [];
  pr.getBoardGroups(st).forEach(g => {
    if (chapter && g.chapter?.name.toLowerCase() !== chapter.toLowerCase()) return;
    if (!g.slices.length && !g.chapter) return;
    const refined = g.slices.filter(s => s.refined).length;
    lines.push('', `## ${g.chapter ? g.chapter.name : 'Not in a chapter'}${g.chapter?.parked ? ' (parked: not in the story or the post)' : ''}${g.slices.length && !g.chapter?.parked ? ` · ${pr.refinedLabel(refined, g.slices.length)}` : ''}`);
    g.slices.forEach(s => {
      const sentences = litr.sentencesOf(st, s.id);
      lines.push(`${refs.get(s.id)} [¶] ${pr.sliceTitle(s, st)}${!s.refined ? '' : ' · ☐ refined'}${litr.isOpenGap(st, s) ? ' · (a gap: only the author fills it)' : !sentences.length && !litr.pointText(st, s.id) ? ' · (empty)' : ''} · ${shorts.get(s.id)}`);
      shown.push(s.id);
      if (s.description) lines.push(`   ${s.description}`);
      ar.paragraphsOf(st, s.id).forEach(p => lines.push(`   ¶ ${p.text}`));
      const said = threadsToRead(st, s.id);
      const talk = (id, indent) => said.filter(c => (c.scenarioId || null) === id).forEach(c => lines.push(...threadLines(c, indent, `${c.nickname}: ${c.text}`)));
      talk(null, '     ');
      sentences.forEach((x, i) => {
        lines.push(`   ${i + 1}. ${x.text}`);
        open.filter(o => o.sentenceId === x.id).forEach(o => lines.push(`       ✎ ${o.n}: "${o.find}" → ${o.replace ? `"${o.replace}"` : 'cut'} (${o.why})`));
        talk(x.id, '       ');
      });
    });
  });
  if (!chapter) forgetNumbers();
  learnNumbers(st, shown);
  return lines.join('\n');
}

function outline({ chapter, scenarios = false } = {}) {
  const st = state();
  if (litr.isLiterature(st) && Object.keys(st.slices).length) return literatureOutline(st, { chapter });
  if (!Object.keys(st.slices).length) return [`${st.modelName || 'Untitled model'}${st.tags?.length ? ` [${st.tags.join(', ')}]` : ''}: no slices yet.`, ...og.outlineGoalsLines(st, sliceLabelIn(st))].join('\n'); // feature: outline-goals
  const refs = new Map(sliceRefs(st).map(x => [x.slice.id, x.ref])), shorts = new Map(sliceRefs(st).map(x => [x.slice.id, x.short])), shown = [];
  const lines = [`${st.modelName || 'Untitled model'}${st.modelDescription ? ': ' + st.modelDescription : ''}${st.tags?.length ? ` [${st.tags.join(', ')}]` : ''}`];
  lines.push(...og.outlineGoalsLines(st, sliceLabelIn(st))); // feature: outline-goals
  if (ar.inRounds(st)) lines.push(ar.reviewRounds(st).text);
  let keptId = null;   // the book's id in the library: a chapter's link needs it
  keptId = links()[es.getCurrentModelId()]?.serverId || null; // feature: chapter-links
  pr.getBoardGroups(st).forEach(g => {
    if (chapter && g.chapter?.name.toLowerCase() !== chapter.toLowerCase()) return;
    if (!g.slices.length && !g.chapter) return;
    const refined = g.slices.filter(s => s.refined).length;
    const part = st.parts.find(p => p.firstChapter === g.chapter?.id);
    if (part) lines.push('', `# Part: ${part.name}`);
    let tag = '';   // what a feature says after the chapter's name
    if (g.chapter) tag = ccMcp.contextTagText(st, g.chapter.id); // feature: chapter-context
    lines.push('', `## ${g.chapter ? g.chapter.name : 'Not in a chapter'}${tag}${g.slices.length ? ` · ${pr.refinedLabel(refined, g.slices.length)}` : ''}`);
    if (g.chapter && keptId) lines.push(`link: ${clRules.linkUrl({ bookId: keptId, chapterId: g.chapter.id })}`); // feature: chapter-links
    if (g.chapter) lines.push(...og.chapterGoalsLines(st, g.chapter.id)); // feature: outline-goals
    g.slices.forEach(s => {
      const els = shownStickies(st, s);
      const of = t => els.filter(e => e.type === t);
      const kind = c.sliceActor(s, st) === 'processor' ? 'Auto' : kindLabel[s.type] || s.type;
      const parts = [
        ...of('screen').map(e => `screen ${e.name}${noteOf(e)}`), ...of('processor').map(e => `⚙ ${e.name}`),
        ...of('command').map(e => `cmd ${e.name}${props(e)}`),
        ...(s.type === 'SV' ? of('event').map(e => `evt ${e.name}${eventMark(e)}`) : []),
        ...of('readModel').map(e => `rm ${e.name}${e.list ? ' (list)' : ''}${props(e)}`),
        ...(s.type !== 'SV' ? of('event').map(e => `evt ${e.name}${eventMark(e)}${props(e)}`) : [])
      ];
      const scns = [...pr.getScenariosForSlice(s.id, st)].sort((a, b) => !!b.mustHave - !!a.mustHave);
      const must = scns.filter(x => x.mustHave).length;
      lines.push(`${refs.get(s.id)} [${kind}] ${pr.sliceTitle(s, st)}: ${parts.join(' → ') || '(empty)'}${automationReads(st, s).map(r => ` · ${r.label} ${r.name}`).join('')}${scns.length ? ` · ${scns.length} scenario${scns.length > 1 ? 's' : ''}${must ? ` (${must} must)` : ''}` : ''}${sliceNoteOf(st, s)}${pr.getDraftScenarios(s.id, st).length ? ' · draft scenario to check' : '' /* feature: field-examples */}${!s.refined ? '' : s.built ? ' · ☑ done' : ` · ☐ ready${st.specs?.[s.id] ? ' · 🧪 specs written' : ''}`}${progressText(st, s.id)} · ${shorts.get(s.id)}`);
      shown.push(s.id);
      if (s.description) lines.push(`   ${s.description}`);
      lines.push(...sdMcp.outlineDescriptionLines(els)); // feature: sticky-descriptions
      if (s.waived) lines.push(`   no scenario (waived)${s.waived.reason ? `: ${s.waived.reason}` : ''}`);
      gapLines(st, s.id).forEach(l => lines.push(l));
      factGaps().lines(s.id).forEach(l => lines.push(l)); // feature: fact-gaps
      ar.paragraphsOf(st, s.id).forEach(p => lines.push(`   ¶ ${p.text}`));
      const said = threadsToRead(st, s.id);
      const talk = scnId => said.filter(c => (c.scenarioId || null) === scnId).forEach(c => lines.push(...threadLines(c, '     ', `${c.nickname}${c.part ? ` on the ${c.part}` : ''}: ${c.text}`)));
      talk(null);
      if (scenarios) scns.forEach(x => { lines.push(`   ${x.mustHave ? '★' : '✓'} ${x.name}: ${gwtText(x, st)}`); talk(x.id); });
      if (scenarios) pr.getDraftScenarios(s.id, st).forEach(x => { lines.push(`   ◌ Draft, not confirmed: ${x.name}: ${gwtText(x, st)}`); talk(x.id); }); // feature: field-examples
      if (!scenarios && said.some(c => c.scenarioId)) lines.push(`     💬 ${said.filter(c => c.scenarioId).length} open on its scenarios (outline {scenarios:true} shows them)`);
    });
  });
  if (!chapter) forgetNumbers();
  learnNumbers(st, shown);
  return lines.join('\n');
}

// Fields with no source (event modeling's completeness check, a hint while planning, never a refusal): under their slice
const gapLines = (st, sliceId) => {
  const { gaps, tidy } = fsrc.fieldSources(st);
  const mine = gaps.filter(g => g.sliceId === sliceId && !g.gapId), prose = tidy.filter(t => t.sliceId === sliceId);
  return mine.length || prose.length ? ['   Open questions (information completeness: a planning guide, not a block):',
    ...mine.map(g => `   ? no source: ${g.sticky}${g.field === '(the event)' ? '' : `.${g.field}`}: ${g.why} (fix: ${g.fix})`),
    ...prose.map(t => `   ? tidy: ${t.sticky}: field names with notes in them (${t.fields.map(f => `"${f}"`).join(', ')}) (fix: tidy|${t.elementId})`)] : [];
};
// "2 open questions", for the reply to an edit: what the slices it touched are missing (empty when nothing is)
const gapNote = (st, sliceIds) => { const text = fsrc.completenessText(fsrc.gapCount(st, sliceIds), fsrc.tidyCount(st, sliceIds)); return text ? `\n${text} (a planning guide, not a block: the outline lists them, fix_gaps offers the fixes)` : ''; };

// Where a builder says the slice has got to (nothing once it is Done)
const progressText = (st, sliceId) => { const v = sliceProgress(st, sliceId); return v ? ` · ${v.icon} ${v.label}${v.ago ? ` (${v.ago})` : ''}` : ''; };

const vals = v => (v && Object.keys(v).length ? ' ' + JSON.stringify(v) : '');
// The threads an agent should read: the open ones, and resolved ones a person answered (she often
// replies and resolves in one go, and their answer is the point); each with its replies under it
const byPerson = r => !/^ItsyBOT/.test(r.nickname || '');
const threadsToRead = (st, sliceId) => cmRead.sliceComments(st, sliceId).threads.filter(c => !c.resolved || c.replies.some(byPerson));
const threadLines = (c, indent, head) => [`${indent}💬 ${c.commentId} ${head}${c.resolved ? ' (resolved)' : ''}`,
  ...c.replies.map(r => `${indent}   ↳ ${r.nickname}: ${r.text}`)];

function gwtText(x, st) {
  const name = id => st.elements[id]?.name || '(removed)';
  const given = (x.given || []).map(g => name(g.elementId) + vals(g.values)).join(', ') || 'nothing';
  const when = x.when?.commandId ? ` | When ${name(x.when.commandId)}${vals(x.when.values)}` : '';
  const query = x.when?.query ? ` | Q ${x.when.query}` : '';
  const t = x.then;
  // A view's rows, a line each under the scenario: "- name: anna, place: 1" ("- (empty)" when it shows none)
  const rows = t?.type === 'readModel' && Array.isArray(t.rows) ? (t.rows.length ? t.rows.map(r => `\n       ${rowText(r)}`).join('') : '\n       - (empty)') : '';
  const then = t?.type === 'event' ? name(t.eventId) + vals(t.values) : t?.type === 'rejection' ? `rejected: ${t.reason}` : t?.type === 'nothing' ? `nothing (${t.reason})`
    : t?.type === 'readModel' ? name(t.readModelId) + (rows ? '' : vals(t.values)) : 'not set';
  return `Given ${given}${when}${query} | Then ${then}${rows}`;
}

// ---------- Building ----------

// A literature book is paragraphs and sentences: no stickies, steps, scenarios or specs
const notLiterature = what => { if (litr.isLiterature(state())) throw new Error(`A literature book has paragraphs and their sentences, not ${what}: use import_draft, outline, add_comment`); };

// A slice's place in the order: right after another one
function placeAfter(id, afterId) {
  const order = state().sliceOrder, from = order.indexOf(id), at = order.indexOf(afterId);
  if (from < 0 || at < 0 || from === at + 1) return;
  es.appendEvent(es.EventTypes.SliceMoved, { sliceId: id, toIndex: from < at ? at : at + 1 });
}

// ---------- Handing it over ----------

const short = t => (t && t.length > 500 ? t.slice(0, 499).trimEnd() + '…' : t);
// A book in the library opens as itself from this link (to read or check out): what she does
// in it (Refined, comments) reaches the library. A share link is a copy that stays on their device.
const bookLink = serverId => `${APP}?book=${encodeURIComponent(serverId)}`;
// The same book, straight at her Retire anyway prompt (only the owner confirms it there)
const retireAnywayLink = serverId => `${bookLink(serverId)}&do=retire-anyway`;
const shares = createShares({ token: () => token(), shareApi: SHARE_API, app: APP, storage: localStorage });   // feature: share-links
async function shareLink({ name } = {}) {
  const kept = links()[es.getCurrentModelId()];
  if (kept) return `${bookLink(kept.serverId)}\nIt's in the library: this link opens the book itself, so Refined ticks and comments reach the library.`;
  const events = es.getEventStream();
  const st = pr.projectState(events);
  if (!Object.keys(st.slices).length) throw new Error('Nothing to share yet');
  let packed = snapshotEvents(events);
  const json = JSON.stringify(packed);
  if (json.length > 900_000) packed = ['gz:' + zlib.gzipSync(json).toString('base64')];
  const res = await fetch(`${SHARE_API}/shares`, {
    method: 'POST', headers: shares.headers({ 'Content-Type': 'application/json' }),   // feature: share-links
    // The share service keeps up to 500 characters of each: a longer one goes up shortened. No name: it names the link after the book and the day
    body: JSON.stringify({ name: short(name || ''), bookName: short(st.modelName), bookId: es.getCurrentModelId(), description: short(st.modelDescription), events: packed })
  });
  if (res.status === 413) throw new Error('Too big for a share link: use export_file');
  if (!res.ok) throw new Error(`Share failed (${res.status})${res.status === 400 ? `: ${(await res.json().catch(() => null))?.error || ''}` : ''}`);
  return shares.created(await res.json());   // feature: share-links
}

// format "eventbook" (default): the whole book to move or back up, "‹Book name›.eventbook" (without history unless history: true);
// "model": the clean model JSON (what a person sees on the board: for reading, diffing or another tool)
function exportFile(file, history = false, format = 'eventbook') {
  if (format === 'emd') return emdMcp.exportEmdFile({ file, home }); // feature: emd
  if (!['eventbook', 'model'].includes(format)) throw new Error('format is "eventbook" (the whole book, to move or back up) or "model" (the clean model JSON)');
  const events = es.getEventStream();
  const st = pr.projectState(events);
  const name = (st.modelName || 'event-model').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') || 'event-model';   // feature: eventbook-file
  const out = path.resolve(file || path.join(home, 'exports', format === 'model' ? `${name}.model.json` : `${name}.eventbook`));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, format === 'model' ? JSON.stringify(modelJson.exportModelJson(), null, 2) + '\n' : eventbookFile.eventbookText(events, { history }));   // feature: model-json
  return out;
}

// ---------- Her library on the server ----------
// connect_library signs this machine in as one of the devices on the account, as an agent (email code, like
// the app). The device token lives in ~/.secrets/eventpad.env (0600) and is never printed. A
// shelf pulled with open_model is linked to the server (its id there, the position pulled, the
// actions undone so far, and whether the agent holds it). Agent on loan: open_model
// {edit:true} checks it out to the agent, which holds it while it works; every edit goes up
// as it's made. close_model, 15 idle minutes or this server stopping check it in. Her phone
// can take it back: the next edit is refused (docs/server-sync-plan.md, "Check out / check in").
// Plain open_model only reads.

const secretsDir = () => path.join(os.homedir(), '.secrets');
const secretsFile = () => path.join(secretsDir(), 'eventpad.env');
const tokensSeen = new Set();   // only to blank them out of replies
let pendingEmail = null;

function token() {
  let t = null;
  try { t = lib.readToken(fs.readFileSync(secretsFile(), 'utf8')); } catch (e) { /* not connected */ }
  if (t) tokensSeen.add(t);
  return t;
}
function saveToken(t) {
  tokensSeen.add(t);
  if (!fs.existsSync(secretsDir())) fs.mkdirSync(secretsDir(), { recursive: true, mode: 0o700 });
  const f = secretsFile();
  const text = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  fs.writeFileSync(f, lib.withToken(text, t), { mode: 0o600 });
  fs.chmodSync(f, 0o600);
}
function forgetToken() {
  const f = secretsFile();
  if (!fs.existsSync(f)) return;
  fs.writeFileSync(f, lib.withoutToken(fs.readFileSync(f, 'utf8')), { mode: 0o600 });
  fs.chmodSync(f, 0o600);
}

class ApiError extends Error {
  constructor(status, body) { super(lib.serverError(status, body)); this.status = status; this.body = body; }
}
const NOT_CONNECTED = 'Not connected to the library: connect_library {email} first';

// Every call to the server comes through here, so a big ModelSnapshot is gzipped on the way up and
// unpacked on the way down: the local store and everything that projects it keep the plain form
// (src/core/packedSnapshot.js)
async function api(method, p, body, { auth = true } = {}) {
  const t = auth ? token() : null;
  if (auth && !t) throw new Error(NOT_CONNECTED);
  body = lib.withWriter(method, p, body); // feature: checkout-log: this session's label and id on every write and loan call
  body = await codec.packBody(body);
  let res;
  try {
    res = await fetch(API + p, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(t ? { Authorization: `Bearer ${t}` } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (e) { throw new Error(`Can't reach the Event Book server (${e.cause?.code || e.message})`); }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  // Revoked (from the phone's device list) or signed out: forget the stale token
  if (res.status === 401 && t) { forgetToken(); throw new Error(lib.DISCONNECTED); }
  if (!res.ok) throw new ApiError(res.status, data);
  return codec.unpackData(data);
}

// Local model id → { serverId, position, undone, holding, local } for shelves pulled from her
// library. holding: checked out to this agent (opened for editing). local: how many of the
// local model's events the server has (the rest are pending).
const LINKS_KEY = 'eventpad_mcp_cloud';
const links = () => { try { return JSON.parse(localStorage.getItem(LINKS_KEY) || '{}'); } catch (e) { return {}; } };
function setLink(id, link) { const all = links(); all[id] = link; localStorage.setItem(LINKS_KEY, JSON.stringify(all)); }
const modelPath = sid => `/models/${encodeURIComponent(sid)}`;

async function connectLibrary({ email, code, invite, as }) {
  if (code) {
    const who = (email || pendingEmail || '').trim();
    if (!who) throw new Error('Which email? Call connect_library with {email, code}');
    const body = lib.verifyBody(who, code, as);
    const name = body.deviceName;
    const r = await api('POST', '/auth/verify', body, { auth: false });
    if (!r?.token) throw new Error('The server signed in without a device token');
    saveToken(r.token);
    pendingEmail = null;
    return `Connected to ${r.email || who}'s library as "${name}". The device token is in ~/.secrets/eventpad.env. list_models now shows the ☁ shelves.`;
  }
  if (!email) throw new Error('connect_library needs {email} (an invite code too the first time), then {code}');
  await api('POST', '/auth/start', { email: email.trim(), ...(invite ? { invite: String(invite).trim() } : {}) }, { auth: false });
  pendingEmail = email.trim();
  return `Code sent to ${pendingEmail} — call connect_library with {code}`;
}

async function disconnectLibrary() {
  if (!token()) return 'Not connected.';
  try {
    const mine = lib.ownDevice(await api('GET', '/devices'));
    if (mine) await api('DELETE', `/devices/${encodeURIComponent(mine)}`);
    else await api('POST', '/auth/signout');
  } catch (e) {
    if (e.message !== lib.DISCONNECTED) throw e;   // already revoked: just forget it here
  }
  forgetToken();
  return 'Disconnected: this machine is signed out of the library and its token is gone from ~/.secrets/eventpad.env. Models pulled here stay on this machine.';
}

// Her server shelves (null when not connected); a problem is said in the second item
async function cloudShelves() {
  if (!token()) return [null, null];
  try { return [await api('GET', '/library'), null]; } catch (e) { return [null, e.message]; }
}

// Pull a server shelf into the local store (the same model again if it was pulled before).
// edit: check it out to this agent and hold it; refused while another device holds it.
async function pull(serverId, edit = false, quiet = false) {
  const p = modelPath(serverId);
  const r = await api('GET', `${p}/events?after=0`);
  const d = lib.decideOpen(r.holder, edit);
  if (d.refuse) throw new Error(d.refuse);
  let localId = Object.entries(links()).find(([id, l]) => l.serverId === serverId && es.listModels().some(m => m.id === id))?.[0];
  let holder = r.holder;
  if (d.checkout) {
    try { holder = (await api('POST', `${p}/checkout`)).holder; } catch (e) {
      if (e.status === 409) throw new Error(lib.heldElsewhere(e.body?.holder));
      throw e;
    }
  } else if (!edit && r.holder?.you) {
    // Opened to read a shelf it holds: give it back first
    if (localId && links()[localId]?.holding) await checkInLink(localId);
    else await api('POST', `${p}/checkin`);
    holder = null;
  }
  const events = lib.dropUndone(r.events, r.undone);
  if (localId) { es.openModel(localId); es.replaceModelEvents(localId, events); }
  else localId = es.createModel(events, { id: serverId });
  setLink(localId, { serverId, position: r.position, undone: r.undone || [], holding: d.mode === 'edit', local: events.length });
  touch();
  const head = d.mode === 'edit'
    ? '☁ Checked out to you from the library: edits go up as you make them. close_model checks it in (so does 15 minutes without a tool call); the phone can take it back.'
    : `☁ Pulled from the library, read-only (open_model {edit:true} to edit).${holder && !holder.you ? `\n(Checked out on ${holder.deviceName}: it can be opened for editing once it's checked in on the phone.)` : ''}`;
  if (quiet) return `${d.mode === 'edit' ? '☁ Checked out to you' : '☁ Opened read only'}: ${state().modelName || 'Untitled model'} (${bookLink(serverId)})${d.mode === 'edit' ? '. close_model checks it in.' : holder && !holder.you ? `. Checked out on ${holder.deviceName}.` : '.'}`;
  return `${head}\n${outline()}`;
}

// Send what the server doesn't have yet of a held shelf, then check it in. Returns how many were sent.
async function checkInLink(id) {
  const link = links()[id];
  if (!link?.holding) return 0;
  const p = modelPath(link.serverId);
  const events = es.readModelEvents(id);
  const pending = events.slice(link.local ?? events.length);
  let position = link.position;
  if (pending.length) {
    const name = pr.projectState(events).modelName;
    position = (await api('POST', `${p}/events`, { after: link.position, events: pending, ...(name ? { name } : {}) })).position;
  }
  // 409: another device holds it already (taken back), so it isn't this agent's to check in
  try { await api('POST', `${p}/checkin`); } catch (e) { if (e.status !== 409) throw e; }
  setLink(id, { ...link, holding: false, position, local: events.length });
  return pending.length;
}

async function closeModel() {
  const id = es.getCurrentModelId();
  const link = links()[id];
  const events = es.getEventStream();
  const name = state().modelName || 'Untitled model';
  const d = lib.decideClose(link, link ? events.length - (link.local ?? events.length) : 0);
  if (d.nothing) return `${name}: ${d.nothing}.`;
  if (!token()) throw new Error(`${lib.DISCONNECTED} (this model is kept in the library)`);
  const sent = await checkInLink(id);
  return `Checked in ${name}${sent ? ` (sent the ${sent} event${sent === 1 ? '' : 's'} not sent yet first)` : ''}: the phone can check it out now. Open it with edit:true to edit again.`;
}

const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

// A file's real path, only when it is under the home folder (import_file and add_scenarios {path} share the rule)
function homeFile(p, what) {
  const home = os.homedir();
  const full = path.resolve(String(p).replace(/^~(?=$|\/)/, home));
  let real;
  try { real = fs.realpathSync(full); } catch (e) { throw new Error(`No such file: ${p}`); }
  if (!real.startsWith(home + path.sep)) throw new Error(`Only files under the home folder can be ${what}`);
  return real;
}

// A file under the home folder, as ☰ → Import takes it: a new local model, opened
function importFile({ path: p }) {
  const real = homeFile(p, 'imported');
  const raw = fs.readFileSync(real, 'utf8');
  if (emdMcp.looksLikeEmdFile(raw, real)) return emdMcp.importEmdFile({ text: raw, fileName: path.basename(real) }); // feature: emd
  let json;
  try { json = JSON.parse(raw); } catch (e) { throw new Error('not an Event Book model or test export (not JSON)'); }
  const file = path.basename(real);
  if (modelJson.looksLikeModelJson(json)) {   // feature: model-json
    const r = modelJson.importModelJson({ json, fileName: file });
    if (r.refused) throw new Error(r.refused);
    return `Imported a clean model JSON as a new model: ${r.name} (id=${es.getCurrentModelId()}), ${count(r.counts.chapters, 'chapter')} · ${count(r.counts.slices, 'slice')} · ${count(r.counts.scenarios, 'scenario')}.${r.skippedLines.length ? `\nKept out (${r.skippedLines.length}):\n${r.skippedLines.slice(0, 25).map(k => `  ${k.slice || k.chapter}: ${k.kept}`).join('\n')}` : ''}${r.refined ? `\n${count(r.refined, 'slice')} marked refined in the file: not carried over (only the person ticks Refined).` : ''}\nkeep_model puts it in the library; outline shows it.`;
  }
  const kind = kindOf(json);
  if (kind === 'unknown') throw new Error('not an Event Book model or test export');
  if (kind === 'eventbook-plan') { const why = checkPlan(json); if (why) throw new Error(why); buildPlan(json); }
  else if (kind === 'events') es.createModel(json);
  else if (kind === 'export' || kind === 'scenarios') fromExport.modelFromTests([{ name: file, json, kind }], { es, c, sc });
  else fromExport.buildModel(fromExport.specFromPlan(json, json.name || json.project || 'Plan'), { es, c, sc });
  const st = state();
  const slices = Object.keys(st.slices).length, scns = Object.keys(st.scenarios).length;
  const chapters = st.chapterOrder.map(id => st.chapters[id]?.name).filter(Boolean);
  const what = kind === 'events' ? 'an Event Book model' : kind === 'plan' || kind === 'eventbook-plan' ? 'a plan' : 'a test export';
  return `Imported ${what} as a new model: ${st.modelName || 'Untitled model'} (id=${es.getCurrentModelId()}), ${count(chapters.length, 'chapter')} · ${count(slices, 'slice')} · ${count(scns, 'scenario')}${st.modelSource?.commit ? ` · built at ${String(st.modelSource.commit).slice(0, 7)}` : ''}.${chapters.length ? `\nChapters: ${chapters.join('; ')}` : ''}\nkeep_model puts it in the library; outline shows it.`;
}

// ---------- A plan being built (the press) ----------

// An app's build book from the library: its state and its newest edition's details
// against: a build book by id or exact name, for an app whose build book has another name than the plan's app
async function buildBookFromLibrary(app, against) {
  const [cloud, problem] = await cloudShelves();
  if (!cloud) throw new Error(problem || lib.DISCONNECTED);
  const norm = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  let row;
  if (against) {
    if (Array.isArray(against)) throw new Error('against takes one build book here (a book id or its exact name)');
    const sid = lib.parseCloudId(against);
    row = cloud.find(r => r.modelId === against || r.modelId === sid || (r.name || '').toLowerCase() === String(against).toLowerCase())
      || cloud.find(r => norm(r.name) === norm(against));
    if (!row) throw new Error(`No build book "${against}" in the library (against takes a build book's id or exact name)`);
  } else row = cloud.find(r => (r.name || '').toLowerCase() === `${app} · built`.toLowerCase());
  if (!row) {
    // The way out: the build books on the shelf, the closest names to the app first
    const a = norm(app);
    const books = cloud.filter(r => /· built$/i.test(String(r.name || '').trim()) || pbv.buildBookApp(r.name || ''));
    const score = r => { const n = norm(pbv.buildBookApp(r.name || '') || r.name); return n && a && (n.includes(a) || a.includes(n)) ? 2 : n[0] && n[0] === a[0] ? 1 : 0; };
    const near = books.map(r => ({ r, k: score(r) })).sort((x, y) => y.k - x.k).slice(0, 5).map(x => `${x.r.name} (${x.r.modelId})`);
    throw new Error(`${app} has no build book yet: deploy it once first, or no build book named ${app}. Pass against: <build book id or name> (books ending in · built / build books: ${near.length ? near.join(', ') : 'none in the library'})`);
  }
  const r = await api('GET', `${modelPath(row.modelId)}/events?after=0`);
  const events = lib.dropUndone(r.events, r.undone);
  const last = [...events].reverse().find(e => e.type === es.EventTypes.EditionPublished);
  if (!last) throw new Error(`${row.name || app}'s build book has no edition yet`);
  return { state: pr.projectState(events), edition: last.data };
}

// What's at the press: every plan in the library sent to press and waiting for a builder, and
// the ones being built (by whom). Read from each shelf's events; nothing is checked out.
async function pressQueueTool() {
  const [cloud, problem] = await cloudShelves();
  if (!cloud) throw new Error(problem || lib.DISCONNECTED);
  const waiting = [], building = [];
  for (const row of cloud) {
    let r;
    try { r = await api('GET', `${modelPath(row.modelId)}/events?after=0`); } catch { continue; }
    const st = pr.projectState(lib.dropUndone(r.events, r.undone));
    const p = st.press;
    if (!pressQueueRows([{ state: st }]).length) continue;   // a rejected plan isn't offered; nor one that is built and back // feature: reject-plan
    const line = `${st.modelName || row.name} (${p.app || '?'}, ${count((p.slices || []).length, 'slice')}${p.sentBy ? `, sent by ${p.sentBy}` : ''})`;
    (p.stage === 'press' ? waiting : building).push(p.stage === 'press' ? line : `${line}: being built by ${p.builder}`);
  }
  if (!waiting.length && !building.length) return 'Nothing at the press.';
  return [waiting.length ? `🖨 Waiting for a builder (${waiting.length}):\n${waiting.map(x => `  ${x}`).join('\n')}\nstart_building {plan} takes one.` : '',
    building.length ? `Being built (${building.length}):\n${building.map(x => `  ${x}`).join('\n')}` : ''].filter(Boolean).join('\n');
}

// ---------- Articles: two rounds, structure then text ----------

// outline_article: a new book whose chapters are the sections and whose slices are the points (a
// claim, the thought behind it, its sources marked public or private). No stickies: points are prose.
function outlineArticleTool({ title, standfirst, sections, quiet }) {
  const points = (sections || []).flatMap(x => x.points || []);
  if (!String(title || '').trim() || !points.length) throw new Error('An article needs a title and at least one point');
  es.createModel();
  c.nameModel(String(title).trim());
  // An article is literature from the start: Read / Outline, not a board, before any paragraph
  lit.chooseBookKind({ kind: 'literature' });
  if (standfirst) c.describeModel(String(standfirst));
  for (const sec of sections) {
    const chapterId = c.createChapter(String(sec.title || 'Section'));
    for (const p of sec.points || []) {
      const s = c.createSlice('SC', String(p.claim || 'A point'), { chapterId });
      const sources = (p.sources || []).map(x => typeof x === 'string' ? `${x} (public)` : `${x.ref} (${x.public === false ? 'private: not linked in the post' : 'public'})`);
      const text = [p.thought, sources.length ? `Sources: ${sources.join('; ')}` : ''].filter(Boolean).join('\n\n');
      if (text) c.describeSlice(s, text);
    }
  }
  return `Outlined "${title}": ${count(sections.length, 'section')}, ${count(points.length, 'point')}. keep_model puts it in the library; the person approves the structure (☰ ⋮ → Approve structure) before write_paragraphs.${quiet ? '' : `\n${outline()}`}`;
}

// import_draft: her Markdown becomes a literature book of its own
function importDraftTool({ markdown, title, author, quiet }) {
  const before = es.getCurrentModelId();
  const id = es.createModel();
  const why = lit.importDraft({ markdown, title: title || null, author: author || process.env.EVENTPAD_AUTHOR || null });
  if (why) { es.deleteModel(id); es.openModel(before); throw new Error(why); }
  const st = state();
  return `Imported "${st.modelName}" as a literature book: ${count(Object.keys(st.slices).length, 'paragraph')}, ${count(Object.keys(st.sentences).length, 'sentence')}, ${count(st.chapterOrder.length, 'chapter')}. keep_model puts it in the library; outline reads it back.${quiet ? '' : `\n${outline()}`}`;
}

// write_paragraphs: round two, a point's text (only once she has approved the structure)
function writeParagraphsTool({ slice, paragraphs, as, replace }) {
  const s = findSlice(slice);
  if (!s) throw new Error(`No slice "${slice}"`);
  const by = lib.agentName(as, process.env);
  const list = (Array.isArray(paragraphs) ? paragraphs : [paragraphs]).map(String).filter(x => x.trim());
  if (!list.length) throw new Error('Write something first');
  // replace: first the point's old paragraphs go (all or none: one of hers stops it), then the new ones, in one action
  const old = replace ? ar.paragraphsOf(state(), s.id) : [];
  old.forEach(p => { const why = ar.paragraphProtection(state(), p); if (why) throw new Error(`Nothing replaced on ${pr.sliceTitle(s, state())}: ${why}`); });
  old.forEach(p => { const why = ar.deleteParagraph({ paragraphId: p.id }); if (why) throw new Error(why); });
  for (const text of list) { const why = ar.writeParagraph({ sliceId: s.id, text, by }); if (why) throw new Error(why); }
  return `${replace && old.length ? `Replaced ${count(old.length, 'paragraph')} with ${list.length}` : count(list.length, 'paragraph')} on ${pr.sliceTitle(s, state())}. The author reads and ticks Refined on the slice when it's right.`;
}

// remove_paragraph: one of an agent's own paragraphs, by its place among the point's paragraphs or the start of its text
function removeParagraphTool({ slice, index, text }) {
  const s = findSlice(slice);
  if (!s) throw new Error(`No slice "${slice}"`);
  const mine = ar.paragraphsOf(state(), s.id), title = pr.sliceTitle(s, state());
  if (index === undefined && !String(text || '').trim()) throw new Error('Say which paragraph: index (1 is the first of the point) or text (the start of it)');
  const key = String(text || '').trim().toLowerCase();
  const hit = index !== undefined ? mine[Number(index) - 1] : mine.find(p => p.text.toLowerCase().startsWith(key)) || mine.find(p => p.text.toLowerCase().includes(key));
  if (!hit) throw new Error(`${title} has no paragraph ${index !== undefined ? index : `"${text}"`} (it has ${mine.length})`);
  const why = ar.deleteParagraph({ paragraphId: hit.id });
  if (why) throw new Error(why);
  return `Removed paragraph ${mine.indexOf(hit) + 1} of ${title}. One undo in the app puts it back.`;
}

// A sentence of a literature point, by its number in the outline or the start of its text
function sentenceOf(slice, ref, st = state()) {
  const sentences = litr.sentencesOf(st, slice.id), key = String(ref).trim().toLowerCase();
  const hit = /^\d+$/.test(key) ? sentences[Number(key) - 1] : sentences.find(x => x.text.toLowerCase() === key) || sentences.find(x => x.text.toLowerCase().startsWith(key));
  if (!hit) throw new Error(`${pr.sliceTitle(slice, st)} has no sentence "${ref}" (its number from the outline, or the start of it)`);
  return hit;
}
const isLit = () => { if (!litr.isLiterature(state())) throw new Error('Not a literature book: this is for a draft imported with import_draft'); };

// add_gap: an empty point after another, named by its question; she fills it
function addGapTool({ after, question, as, slice, sticky, field, note }) {
  if (factGaps().isFactBook()) return factGaps().add({ slice, sticky, field, note, question, by: lib.agentName(as, process.env) }); // feature: fact-gaps
  isLit();
  const a = after ? findSlice(after) : null;
  const why = lit.addGap({ question, afterSliceId: a ? a.id : null, by: lib.agentName(as, process.env) });
  if (why) throw new Error(why);
  return `Asked: "${String(question).trim()}"${a ? ` after ${pr.sliceTitle(a, state())}` : ' at the start'}. Only the author fills it.\n${outline()}`;
}

// suggest_edits: each one checked on its own; the refused come back with their reasons
function suggestEditsTool({ suggestions, as }) {
  isLit();
  const by = lib.agentName(as, process.env);
  if (!Array.isArray(suggestions) || !suggestions.length) throw new Error('Give suggestions: [{slice, sentence, find, replace, why}]');
  const done = [], refused = [];
  suggestions.forEach((x, i) => {
    let why;
    try {
      const sentence = sentenceOf(findSlice(x.slice), x.sentence);
      why = sug.suggestEdit({ sentenceId: sentence.id, find: x.find, replace: x.replace ?? '', why: x.why, by });
      if (!why) done.push(`${Math.max(...Object.values(state().suggestions).map(y => y.n))}: "${x.find}" → ${x.replace ? `"${x.replace}"` : 'cut'}`);
    } catch (e) { why = e.message; }
    if (why) refused.push(`#${i + 1} (${x.slice} ${x.sentence}): ${why}`);
  });
  if (!done.length) throw new Error(`Nothing was suggested.\nRefused:\n${refused.join('\n')}`);
  return `${count(done.length, 'suggestion')} recorded, numbered per book (the author can say "skip 2,5"):\n${done.join('\n')}${refused.length ? `\nRefused:\n${refused.join('\n')}` : ''}`;
}

// Take a plan at the press: checked out to this builder, its slices to build listed
async function startBuildingTool({ plan, as, from_commit }) {
  const opened = tools.find(t => t.name === 'open_model');
  await opened.run({ model: plan, edit: true });
  const builder = lib.agentName(as, process.env);
  try {
    const text = await writeBack(() => {
      const why = ps.startBuilding({ builder, fromCommit: from_commit || null });
      if (why) throw new Error(why);
      const st = state();
      const titles = st.press.slices.map(id => st.slices[id]).filter(Boolean).map(s => pr.sliceTitle(s, st));
      // An article: its text, in reading order, with every open comment to answer
      const article = Object.keys(st.paragraphs || {}).length ? '\n\n' + outline({ scenarios: true }) : '';
      return `Building ${st.modelName} for ${st.press.app} as ${builder}: checked out to you, nobody else edits it meanwhile.\n`
        + `To build (${count(titles.length, 'refined slice')}): ${titles.join(', ')}\n`
        + (article ? 'An article: put the post together from the paragraphs below, in this order (join and polish, don\'t rewrite what the person read), answer the open comments in the text, never link a source marked private. Sending it to press was the author\'s go to publish: put it together and publish it (no further approval needed), then link it back.' + article
          : 'generate_specs {repo} writes them as pending specs. As you build, report_progress {slice, step: started | red | green | pr | stuck} for each slice: the person sees it live. When the deploy has published the build, finish_building attaches it and checks the plan back in.');
    });
    return text;
  } catch (e) { await closeModel().catch(() => {}); throw e; }
}

// Back with the build: the app's newest build edition attached, the built slices Done, checked in
// (against: the build book by id or exact name, when it isn't named after the app the plan was sent to press for)
async function finishBuildingCore({ as, against }) {
  const st = state();
  // Checked in already: a newer build of its app (posted late) can still be attached
  const again = st.press?.stage === 'built';
  if (!again && st.press?.stage !== 'building') throw new Error('Nobody is building this plan (start_building first)');
  const { state: built, edition } = await buildBookFromLibrary(st.press.app, against);
  const by = lib.agentName(as, process.env);
  const found = { app: st.press.app, edition: edition.edition, commit: edition.commit, build: edition.build ?? null, scenarios: edition.scenarios ?? null,
    ...(edition.workflow ? { workflow: edition.workflow } : {}) };
  return writeBack(() => {
    if (again) {
      const why = ps.attachNewerBuild({ ...found, built });
      if (why) throw new Error(why);
    } else {
      if (!st.press.build || st.press.build.edition !== edition.edition) {
        const why = ps.attachBuild({ ...found, createdAt: edition.createdAt || null, built });
        if (why) throw new Error(why);
      }
      const why = ps.checkInBuiltPlan({ by, built });
      if (why) throw new Error(why);
    }
    const s = ps.buildSummary(state(), built);
    return `Back with ${st.press.app}'s edition ${s.edition}${s.build ? ` (build ${s.build})` : ''}: ${count(s.slicesDone, 'slice')} done`
      + `${s.slicesStillToBuild.length ? `; still to build: ${s.slicesStillToBuild.join(', ')}` : ''}`
      + `${s.slicesBuiltButNotPlanned.length ? `; built but not planned: ${s.slicesBuiltButNotPlanned.join(', ')}` : ''}.`;
  });
}
async function finishBuildingTool({ as, against }) {
  const text = await finishBuildingCore({ as, against });
  return `${text}\n${await closeModel()}`;
}

// ---------- Retiring a shipped plan ----------

// The built books on offer, local and in the library: { name, events, source }. One book per app, named "<app> · built".
// `want`: one of them by id or name (against); else the ones whose app is the plan's (press, follow, name, repo).
async function builtBookFor(plan, against) {
  // against: several books (an app split in two): each is looked up on its own; the plan is retired against all of them
  if (Array.isArray(against)) {
    if (!against.length) throw new Error('against takes one build book, or a list of them');
    const found = [];
    for (const a of against) found.push(await builtBookFor(plan, a));
    return found.filter((b, i) => found.findIndex(x => x.name === b.name) === i);
  }
  const norm = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const books = [];
  for (const m of es.listModels()) {
    const events = es.readModelEvents(m.id);
    const name = pr.projectState(events).modelName || '';
    books.push({ id: m.id, name, events, source: 'local' });
  }
  const [cloud] = await cloudShelves();
  for (const row of cloud || []) {
    if (books.some(b => links()[b.id]?.serverId === row.modelId)) continue;   // pulled already: the local copy may be older, so fetch fresh below
    books.push({ id: `cloud:${row.modelId}`, name: row.name || '', serverId: row.modelId, source: 'library' });
  }
  let picks;
  if (against) {
    const sid = lib.parseCloudId(against);
    picks = books.filter(b => b.id === against || b.serverId === sid || b.serverId === against || norm(b.name) === norm(against));
    if (!picks.length) throw new Error(`No model "${against}" to compare with`);
  } else {
    const st = pr.projectState(plan);
    const apps = new Set([st.press?.app, st.follow?.app, pbv.appOfPlan(st), String(st.modelSource?.repo || '').replace(/\/+$/, '').split('/').pop()].filter(Boolean).map(norm));
    if (apps.has('eventbook')) apps.add('eventpad');
    picks = books.filter(b => { const a = pbv.buildBookApp(b.name); return a && apps.has(norm(a)); });
    if (!picks.length) throw new Error(`No built book for ${pbv.appOfPlan(st) || 'this plan'} (looked for "<app> · built" in this machine's store${cloud ? ' and the library' : '; connect_library to look in the library too'}): say against {model}`);
  }
  // Newest build wins: the latest edition's date, else the commit's date
  const loaded = [];
  for (const b of picks) {
    let events = b.events;
    if (!events) { const r = await api('GET', `${modelPath(b.serverId)}/events?after=0`); events = lib.dropUndone(r.events, r.undone); }
    const st = pr.projectState(events);
    const last = [...events].reverse().find(e => e.type === es.EventTypes.EditionPublished)?.data;
    const commit = String(last?.commit || st.modelSource?.commit || '').slice(0, 7);
    if (!commit) { if (against) throw new Error(`${b.name} has no commit (it isn't a build)`); continue; }
    loaded.push({ name: b.name, state: st, commit, edition: last?.edition ?? null, at: String(last?.createdAt || st.modelSource?.createdAt || '') });
  }
  if (!loaded.length) throw new Error('The built books found have no build in them yet');
  return loaded.sort((a, b) => b.at.localeCompare(a.at))[0];
}

// retire_plan: every slice matched in the app's built book → marked built at its commit, then retired (read only from then on).
// map: [{ slice, built }] pairs a plan slice with the built slice of another name (a matching aid, not an override).
// evidence: [{ slice, evidence }] retires nothing: it is kept on the plan for the owner\'s Retire anyway, shown beside each slice.
async function retirePlanTool({ model, against, map, evidence, anyway, as }) {
  const opened = tools.find(t => t.name === 'open_model');
  await opened.run({ model, edit: true });
  let result, linked = false, finished = '';
  try {
    linked = !!links()[es.getCurrentModelId()];
    const plan = es.getEventStream();
    const name = state().modelName || 'Untitled model';
    if (state().retired) result = `${name} is already retired: nothing changed.`;
    else {
      // Being built: with against, finish the build first (what finish_building writes), then retire; without, point at finish_building
      if (state().press?.stage === 'building') {
        if (!against || Array.isArray(against)) throw new Error(`${name} is being built by ${state().press.builder}: nothing was changed. To finish the build and retire it in one go, pass against: <the build book's id or exact name> (or finish_building {against} first)`);
        finished = await finishBuildingCore({ as, against });
      }
    }
    if (finished && state().retired) result = `${name} is already retired: nothing changed.`;
    else if (!result) result = await writeBack(async () => {
      const found = await builtBookFor(plan, against);
      const builds = Array.isArray(found) ? found : [found];
      const built = builds[0];
      const st = state();
      const pairs = (map || []).map(m => {
        if (!m || !m.slice || !m.built) throw new Error('map takes pairs {slice: the plan slice, built: the built slice\'s name}');
        return { sliceId: findSlice(m.slice).id, built: m.built };
      });
      const notes = (evidence || []).map(e => {
        if (!e || !e.slice || !String(e.evidence || '').trim()) throw new Error('evidence takes {slice, evidence: what shows it is built, e.g. "PR #78, store tests"}');
        return { sliceId: findSlice(e.slice).id, text: String(e.evidence).trim() };
      });
      // The link to her Retire anyway prompt: the book has to be in the library for it to open on her device
      const sendHer = () => { const k = links()[es.getCurrentModelId()]; return k ? `\nSend the owner this to retire it themselves: ${retireAnywayLink(k.serverId)}` : '\nTo get the owner a link to retire it themselves, keep_model first (a link needs the book in the library), then run retire_plan again.'; };
      // anyway: her word, quoted: the unmatched slices no longer refuse (retireOnHerWord)
      if (anyway && !String(anyway.herWords ?? '').trim()) throw new Error('Retire anyway needs the owner\'s words, verbatim: nothing was changed');
      const r = rta.retireAcross(es.getEventStream(), builds, { modelId: es.getCurrentModelId(), map: pairs, ...(anyway ? { anyway: { herWords: anyway.herWords, when: anyway.when, agent: lib.agentName(as, process.env) } } : {}) });
      if (r.already) return `${name} is already retired: nothing changed.`;
      if (r.refused && notes.length && r.unmatched) {
        // Not for an agent to retire: the evidence goes onto the plan for the owner\'s Retire anyway
        const why = rtc.noteRetireEvidence(notes, lib.agentName(null, process.env));
        if (why) throw new Error(why);
        const sts = state(), title = id => pr.sliceTitle(sts.slices[id], sts);
        return `Not retired: ${name}: ${r.refused.replace(/ Nothing was changed\.$/, '')}\nEvidence recorded for the owner (agents never retire an unmatched plan), waiting for the owner\'s Retire anyway in the app, which shows it beside each slice:\n${notes.map(n => `- ${title(n.sliceId)}: ${n.text}`).join('\n')}${sendHer()}`;
      }
      if (r.refused) throw new Error(`Not retired: ${name}: ${r.refused}${r.unmatched ? sendHer() : ''}`);
      // Still waiting at the press: it is shipped, so it leaves the queue (the phone's Take back does the same)
      if (st.press?.stage === 'press') { const why = ps.stopPress(); if (why) throw new Error(why); }
      if (anyway && notes.length && r.byWord) { const why = rtc.noteRetireEvidence(notes, lib.agentName(null, process.env)); if (why) throw new Error(why); }
      for (const e of r.events) if (!es.appendEvent(e.type, e.data)) throw new Error('Read only: nothing was changed');
      if (r.byWord) return `Retired ${name} on the owner\'s word: "${String(anyway.herWords).trim()}" (recorded as the owner\'s, with ${lib.agentName(as, process.env)} and the date). ${count(r.confirmed, 'slice')} confirmed against ${builds.length > 1 ? builds.map(b => `${b.name} @ ${b.commit}`).join(' + ') : `${built.name} @ ${built.commit}`}, ${count(r.byWord, 'slice')} marked built by the owner\'s word. On the Retired shelf; reopen_plan undoes it.`; // feature: reject-plan
      return `Retired ${name}: ${count(r.confirmed, 'slice')} confirmed against ${builds.length > 1 ? builds.map(b => `${b.name} @ ${b.commit}`).join(' + ') : `${built.name} @ ${built.commit}`}, on the Retired shelf${r.mapped?.length ? `\nMatched by your map: ${r.mapped.map(x => `${x.title} → ${x.built}`).join('; ')}` : ''}${notes.length ? '\n(evidence not needed: every slice matched)' : ''}`;
    });
  } catch (e) { await closeModel().catch(() => {}); throw e; }
  const clean = t => t.split('\n').filter(l => !l.startsWith('☁ Sent')).join('\n');
  return `${finished ? `${clean(finished)}\n` : ''}${clean(result)}${linked ? `\n${await closeModel()}` : ''}`;
}

// supersede_build: a build book replaced by newer ones goes to the Retired shelf, pointing to them // feature: supersede
async function supersedeBuildTool({ book, by, reason, as }) { // feature: supersede
  const names = [].concat(by || []).filter(Boolean); // feature: supersede
  if (!names.length) throw new Error('by takes the build books that replaced it (at least one)'); // feature: supersede
  // Each successor is looked up (this machine's store, then the library) so a typo is caught; its real name is what is recorded // feature: supersede
  const norm = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); // feature: supersede
  const known = es.listModels().map(m => ({ id: m.id, name: pr.projectState(es.readModelEvents(m.id)).modelName || '' })); // feature: supersede
  const [cloud] = await cloudShelves(); // feature: supersede
  for (const row of cloud || []) known.push({ id: `cloud:${row.modelId}`, serverId: row.modelId, name: row.name || '' }); // feature: supersede
  const successors = names.map(n => { // feature: supersede
    const sid = lib.parseCloudId(n); // feature: supersede
    const hit = known.find(b => b.id === n || b.serverId === sid || norm(b.name) === norm(n)); // feature: supersede
    if (!hit) throw new Error(`No build book "${n}" to point to`); // feature: supersede
    return hit.name; // feature: supersede
  }); // feature: supersede
  const opened = tools.find(t => t.name === 'open_model'); // feature: supersede
  await opened.run({ model: book }); // feature: supersede
  let result, linked = false; // feature: supersede
  try { // feature: supersede
    linked = !!links()[es.getCurrentModelId()]; // feature: supersede
    const name = state().modelName || 'Untitled model'; // feature: supersede
    if (!pbv.isBuildBook(es.getEventStream())) throw new Error(`${name} isn't a build book`); // feature: supersede
    result = await writeBack(() => { // feature: supersede
      const why = supc.markSuperseded({ bookId: es.getCurrentModelId(), successors, reason, by: lib.agentName(as, process.env) }); // feature: supersede
      if (why) throw new Error(`${name}: ${why}`); // feature: supersede
      return `Superseded ${name}: it is on the Retired shelf, pointing to ${successors.join(', ')}`; // feature: supersede
    }, { talk: true }); // feature: supersede
  } catch (e) { await closeModel().catch(() => {}); throw e; } // feature: supersede
  return `${result.split('\n').filter(l => !l.startsWith('☁ Sent')).join('\n')}${linked ? `\n${await closeModel()}` : ''}`; // feature: supersede
} // feature: supersede

// reject_plan / reopen_plan: turn a plan down (it stays on the shelf, read only) or back into a plan // feature: reject-plan
async function rejectToolRun(model, what, { reason, as }) { // feature: reject-plan
  const opened = tools.find(t => t.name === 'open_model'); // feature: reject-plan
  await opened.run({ model, edit: true }); // feature: reject-plan
  let result, linked = false; // feature: reject-plan
  try { // feature: reject-plan
    linked = !!links()[es.getCurrentModelId()]; // feature: reject-plan
    const name = state().modelName || 'Untitled model'; // feature: reject-plan
    const by = lib.agentName(as, process.env); // feature: reject-plan
    result = await writeBack(() => { // feature: reject-plan
      const why = what === 'reject' ? rj.rejectPlan({ reason, by }) : rj.reopenPlan({ by }); // feature: reject-plan
      if (why) throw new Error(`${name}: ${why}`); // feature: reject-plan
      return what === 'reject' ? `Rejected ${name}${reason ? `: ${reason}` : ''}. It stays on the shelf, read only; reopen_plan brings it back.` : `Reopened ${name}: a plan again.`; // feature: reject-plan
    }); // feature: reject-plan
  } catch (e) { await closeModel().catch(() => {}); throw e; } // feature: reject-plan
  return `${result.split('\n').filter(l => !l.startsWith('☁ Sent')).join('\n')}${linked ? `\n${await closeModel()}` : ''}`; // feature: reject-plan
} // feature: reject-plan

// report_progress: the builder says where a slice has got to; each refusal is one line
function reportProgressTool({ slice, step, note, pr: prIn, tests, as }) {
  const st = state();
  let found = null, missing = null;
  try { found = findSlice(slice, st); } catch (e) { missing = e.message; }
  // A number, a url or { number, url } for the pull request
  const pull = prIn == null ? null : typeof prIn === 'object' ? prIn
    : /^\d+$/.test(String(prIn).replace(/^#/, '')) ? { number: Number(String(prIn).replace(/^#/, '')) }
    : { url: String(prIn), ...(String(prIn).match(/\/pull\/(\d+)/) ? { number: Number(String(prIn).match(/\/pull\/(\d+)/)[1]) } : {}) };
  const why = bp.reportProgress({ sliceId: found ? found.id : null, step, note, pr: pull, tests, by: lib.agentName(as, process.env), state: st });
  if (why === 'No such slice' && missing) throw new Error(missing);
  if (why) throw new Error(why);
  const v = sliceProgress(state(), found.id);
  return `${pr.sliceTitle(found, state())}: ${v ? `${v.icon} ${v.label}` : step}.`;
}

// ---------- Board to failing specs ----------

// The repo's Given / When / Then harness: itsybit-gwt (JS) or ItsyBIT.EventStore.Testing (.NET)
function harnessOf(root) {
  const pkg = path.join(root, 'package.json');
  if (fs.existsSync(path.join(root, 'tests', 'gwt')) || (fs.existsSync(pkg) && fs.readFileSync(pkg, 'utf8').includes('itsybit-gwt'))) return 'js';
  const tests = path.join(root, 'tests');
  if (fs.existsSync(tests) && fs.readdirSync(tests).some(d => /\.Tests$/.test(d))) return 'dotnet';
  return null;
}

// What Event Book last wrote to each file, from the board's own history
function lastGenerated() {
  const out = {};
  es.getEventStream().filter(e => e.type === es.EventTypes.SpecsGenerated || e.type === es.EventTypes.SpecsRegenerated)
    .forEach(e => (e.data.files || []).forEach(f => { if (f.hash) out[f.path] = f.hash; }));
  return out;
}

// The harness's import name: the old GitHub Packages one where the repo still uses it, else itsybit-gwt from npmjs.org
function gwtPackageOf(root) {
  const pkg = path.join(root, 'package.json');
  const text = fs.existsSync(pkg) ? fs.readFileSync(pkg, 'utf8') : '';
  return { name: text.includes('"@jocelynenglund/itsybit-gwt"') ? '@jocelynenglund/itsybit-gwt' : gen.GWT_PACKAGE, installed: /"(@jocelynenglund\/)?itsybit-gwt"/.test(text) };
}

function generateSpecsTool({ repo, app, language, dir }) {
  const full = path.resolve(String(repo).replace(/^~(?=$|\/)/, os.homedir()));
  let root;
  try { root = fs.realpathSync(full); } catch { throw new Error(`No such folder: ${repo}`); }
  if (!fs.existsSync(path.join(root, '.git'))) throw new Error(`${repo} is not a git repo`);
  const lang = language || harnessOf(root);
  if (!lang) throw new Error('Couldn\'t tell the repo\'s Given/When/Then harness: say language (js)');
  const st = state();
  const gwt = gwtPackageOf(root);
  const existing = {}, generated = lastGenerated();
  const read = p => { const f = path.join(root, p); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null; };
  // First what would be written, to know which files to read
  const probe = gen.generateSpecs(st, { app, language: lang, shelf: st.modelName, modelId: es.getCurrentModelId(), dir, gwtPackage: gwt.name });
  if (probe.refused) throw new Error(probe.refused);
  probe.files.forEach(f => { const text = read(f.path); if (text !== null) existing[f.path] = text; });
  const r = gen.generateSpecs(st, { app, language: lang, shelf: st.modelName, modelId: es.getCurrentModelId(), dir, existing, gwtPackage: gwt.name });
  const again = Object.keys(generated).some(p => r.files.some(f => f.path === p));
  // Specs are generated-only (rewritten); a stub already there is the builder's (kept)
  for (const f of r.files) {
    if (f.state === 'unchanged' || f.state === 'kept') continue;
    const target = path.join(root, f.path);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, f.content);
  }
  const slices = [...gen.slicesToGenerate(st).values()].flat().map(s => s.id);
  // Recorded with what was written, so a later run can tell hand edits apart
  const files = r.files.filter(f => f.state !== 'kept').map(f => ({ path: f.path, hash: gen.contentHash(f.content) }));
  es.appendEvent(again ? es.EventTypes.SpecsRegenerated : es.EventTypes.SpecsGenerated,
    { app: app || path.basename(root), repo: root, language: lang, slices, specs: r.specs, files });
  const label = { new: 'written', regenerated: 'rewritten', unchanged: 'unchanged', kept: 'yours, left as it is' };
  return `${again ? 'Regenerated' : 'Generated'} pending specs for ${count(r.slices.length, 'refined slice')} (${r.slices.join(', ')}) in ${root}:\n`
    + r.files.map(f => `  ${f.path}: ${label[f.state]}`).join('\n')
    + gen.waivedToSkip(st).map(s => `\n  ${pr.sliceTitle(s, st)}: no scenario (waived), no spec`).join('')
    + (lang === 'js' && !gwt.installed ? `\nThe specs need the harness: npm install --save-dev ${gwt.name} (run them with node --test).` : '')
    + `\nSpec files are generated: don't edit them, generate again instead. Each slice's stub throws NotBuiltYet: while it does, its scenarios are pending (CI and deploys stay green; GWT_RUN_PENDING=1 runs them red). Write the real slice in the stub's file; generating again never overwrites it. Needs @jocelynenglund/itsybit-gwt 0.2.0.`;
}

// Keep the open model in the library: the first push keeps the shelf (and checks it out to
// this agent), then it's checked in so the phone can open it. Later edits need open_model {edit:true}.
async function keepModel() {
  const id = es.getCurrentModelId();
  const name = state().modelName || 'Untitled model';
  if (links()[id]) return `${name} is in the library already: ${bookLink(links()[id].serverId)}`;
  if (!token()) throw new Error(NOT_CONNECTED);
  const events = es.getEventStream();
  if (!events.length) throw new Error('Nothing to keep yet: the model is empty');
  // Every machine's first model is 'default': on the server it gets an id of its own
  const serverId = id === 'default' ? 'm_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7) : id;
  const shelves = await api('GET', '/library');
  if (shelves.some(r => r.modelId === serverId)) throw new Error(`The library already has a shelf with this model's id (${serverId}): open it with open_model cloud:${serverId}`);
  const p = modelPath(serverId);
  let position = 0;
  // The server takes up to 1 MB a request: a big model goes in parts
  for (const part of lib.parts(events)) position = (await api('POST', `${p}/events`, { after: position, events: part, name })).position;
  await api('POST', `${p}/checkin`);
  setLink(id, { serverId, position, undone: [], holding: false, local: events.length });
  return `Kept ${name} in the library (${events.length} events), checked in: it's on the bookshelves now. Send the person this link (the book itself, not a copy): ${bookLink(serverId)}\nopen_model {edit:true} to change it.`;
}

// The books kept in the library, [{serverId, name}], and one of them as the server holds it (what the public library snapshots)
async function keptBooks() { return ((await api('GET', '/library')) || []).map(r => ({ serverId: r.modelId, name: r.name || '' })); } // feature: public-library
async function serverStateOf(serverId) { const r = await api('GET', `${modelPath(serverId)}/events?after=0`); return pr.projectState(lib.dropUndone(r.events, r.undone)); } // feature: public-library

// An edit to the open model; when it's a pulled shelf, the new events go back up (or nothing changes)
async function writeBack(edit, { talk = false } = {}) {
  const id = es.getCurrentModelId();
  const link = links()[id];
  if (!link) {
    // A local book: a tool that fails part-way changes nothing (the events it wrote before the error are taken back, as for a library book)
    const was = es.getEventStream().slice();
    try { return await edit(); } catch (e) { if (es.getCurrentModelId() === id) es.replaceModelEvents(id, was); throw e; }
  }
  if (!token()) throw new Error(`${lib.DISCONNECTED} (this model is kept in the library)`);
  if (!link.holding && talk) return talkBack(id, link, edit);
  if (!link.holding) throw new Error(lib.decideWrite(link, {}).refuse);
  const release = () => setLink(id, { ...links()[id], holding: false });
  const p = modelPath(link.serverId);
  const now = await api('GET', `${p}/events?after=${link.position}`);
  const d = lib.decideWrite(link, now);
  if (d.refuse) { if (d.release) release(); throw new Error(d.refuse); }
  const before = es.getEventStream().slice();
  const undo = () => es.replaceModelEvents(id, before);
  let text;
  try { text = await edit(); } catch (e) { undo(); throw e; }
  const fresh = es.getEventStream().slice(before.length);
  if (!fresh.length) return text;
  try {
    const name = state().modelName;
    const r = await api('POST', `${p}/events`, { after: link.position, events: fresh, ...(name ? { name } : {}) });
    // Something got in between the check and the push: the next edit asks to reopen
    const raced = (r.events || []).length > 0;
    setLink(id, { ...link, position: raced ? link.position : r.position, undone: r.undone || link.undone, local: es.getEventStream().length });
    return `${text}\n☁ Sent to the library (${fresh.length} event${fresh.length === 1 ? '' : 's'}).${raced ? ' It changed meanwhile: reopen it to see both.' : ''}`;
  } catch (e) {
    undo();
    if (e.status === 409) { const c = lib.afterConflict(e.body?.holder); release(); throw new Error(c.refuse); }
    throw e;
  }
}

// A comment on a shelf this agent doesn't hold: the server takes comment events from any
// device, so they go up without checking it out (nothing else may come along)
async function talkBack(id, link, edit) {
  const before = es.getEventStream().slice();
  const text = await edit();
  const fresh = es.getEventStream().slice(before.length);
  if (!fresh.length) return text;
  if (!fresh.every(e => commentEventTypes.has(e.type) || e.type === es.EventTypes.BuildBookSuperseded)) { es.replaceModelEvents(id, before); throw new Error(lib.READ_ONLY); } // feature: supersede
  try {
    const r = await api('POST', `${modelPath(link.serverId)}/events`, { after: link.position, events: fresh });
    const got = (r.events || []);
    setLink(id, { ...link, position: got.length ? link.position : r.position, local: es.getEventStream().length });
    return `${text}\n☁ Sent to the library (${fresh.length} event${fresh.length === 1 ? '' : 's'}).`;
  } catch (e) { es.replaceModelEvents(id, before); throw e; }
}

// ---------- Letting go by itself: idle, and on the way out ----------
// After EVENTPAD_IDLE_MS (15 minutes) without a tool call, what the agent holds is checked
// in; and when this server stops (its session ends, or it's told to), it tries to.

const IDLE = lib.idleMs(process.env);
let lastCall = Date.now();
let idleTimer = null;

function touch() {
  lastCall = Date.now();
  clearTimeout(idleTimer);
  if (Object.values(links()).some(l => l.holding)) { idleTimer = setTimeout(checkInIdle, IDLE); idleTimer.unref?.(); }
}

async function checkInIdle() {
  const ids = lib.idleCheckIns(links(), lastCall, Date.now(), IDLE);
  if (!ids.length) return touch();   // woken a moment early: wait the rest
  for (const id of ids) {
    try { await checkInLink(id); console.error(`idle: checked in ${links()[id]?.serverId}`); }
    catch (e) { console.error(`idle: couldn't check in (${lib.scrub(e.message, token())})`); }
  }
  persist();
}

let leaving = false;
async function leave() {
  if (leaving) return;
  leaving = true;
  clearTimeout(idleTimer);
  const held = Object.entries(links()).filter(([, l]) => l.holding).map(([id]) => id);
  const all = (async () => { for (const id of held) { try { await checkInLink(id); } catch (e) { /* tried */ } } persist(); })();
  await Promise.race([all, new Promise(r => setTimeout(r, 3000))]);
  process.exit(0);
}
process.on('SIGTERM', leave);
process.on('SIGINT', leave);

// ---------- Live view ----------
// eventPAD itself, served from this repo on localhost, with ?live: the page listens on
// /live/stream and gets the open model on every change (server-sent events).

const repo = new URL('../../', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const watchers = new Set();
let liveUrl = null;

function pushLive() {
  if (!watchers.size) return;
  const data = `data: ${JSON.stringify({ events: es.getEventStream() })}\n\n`;
  watchers.forEach(res => res.write(data));
}

const liveServer = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/live/stream') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' });
    watchers.add(res);
    res.write(`data: ${JSON.stringify({ events: es.getEventStream() })}\n\n`);
    req.on('close', () => watchers.delete(res));
    return;
  }
  let file = path.normalize(path.join(repo, decodeURIComponent(url.pathname)));
  // Only the app's own files: nothing outside the repo, nothing under its .git or .claude
  if (!file.startsWith(repo) || /(^|[\\/])\.(git|claude)([\\/]|$)/.test(file.slice(repo.length))) { res.writeHead(404); return res.end(); }
  if (url.pathname.endsWith('/')) file = path.join(file, 'index.html');
  fs.readFile(file, (err, body) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  });
});
// One port per running server (several sessions can each have one)
let port = Number(process.env.EVENTPAD_LIVE_PORT || 7979);
liveServer.on('error', e => {
  if (e.code === 'EADDRINUSE' && port < 7999) liveServer.listen(++port, '127.0.0.1');
  else console.error('live view off:', e.message);
});
liveServer.on('listening', () => { liveUrl = `http://localhost:${port}/?live`; });
liveServer.listen(port, '127.0.0.1');

// The live page's address (on the Pad when asked), opened in the browser unless that is off (EVENTPAD_NO_BROWSER is for tests)
function openLive(view, open) {
  if (!liveUrl) throw new Error('The live view could not start (no free port 7979-7999)');
  const url = view === 'pad' ? `${liveUrl}&view=pad` : liveUrl;
  if (open && !process.env.EVENTPAD_NO_BROWSER) { try { (process.platform === 'darwin' ? spawn('open', [url], { detached: true, stdio: 'ignore' }) : process.platform === 'win32' ? spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }) : spawn('xdg-open', [url], { detached: true, stdio: 'ignore' })).on('error', () => { /* just the link */ }).unref(); } catch (e) { /* just the link */ } }
  return url;
}

// ---------- Tools ----------

const S = { type: 'string' };
const tools = [
  { name: 'list_models', description: 'The Event Book models on this machine (* the open one, ☁ kept in the library), and when connected the library\'s shelves not pulled here yet (☁ … id=cloud:<id>; "checked out on <device>" when another device holds it).',
    inputSchema: { type: 'object', properties: {} },
    run: async () => {
      const open = es.getCurrentModelId(), linked = links();
      const local = es.listModels().map(m => {
        const st = pr.projectState(es.readModelEvents(m.id));
        return { id: m.id, name: st.modelName, slices: Object.keys(st.slices).length, tags: st.tags, open: m.id === open, serverId: linked[m.id]?.serverId };
      });
      const [cloud, problem] = await cloudShelves();
      return lib.libraryLines(local, cloud) + (problem ? `\n☁ ${problem}` : '');
    } },
  { name: 'open_model', description: 'quiet:true replies with just the one status line (opened / checked out to you / read only, and the book link), no outline: do everything else the same. Open a model by name or id; later tools work on it. A ☁ shelf (id=cloud:<id>, or a model kept in the library) is pulled fresh from the server, read-only. edit:true checks it out to you (refused while the phone has it): your edits go up to the library as you make them, until close_model (or 15 minutes without a tool call). The person can take it back from the phone; then edits are refused.',
    inputSchema: { type: 'object', properties: { model: S, edit: { type: 'boolean' }, quiet: { type: 'boolean', description: 'Reply with the one status line (opened / checked out to you / read only, and the book link), not the outline: outline reads it when you want it' } }, required: ['model'] },
    run: async ({ model, edit = false, quiet = false }) => {
      const sid = lib.parseCloudId(model);
      if (sid) return pull(sid, edit, quiet);
      const m = es.listModels().find(x => x.id === model || (pr.projectState(es.readModelEvents(x.id)).modelName || '').toLowerCase() === model.toLowerCase());
      // A book id she copied from the app (☰ ⋮ → Copy book id) that isn't on this machine: the library's
      if (!m && /^m_[A-Za-z0-9_-]{1,38}$/.test(String(model).trim()) && token()) return pull(String(model).trim(), edit, quiet);
      if (m) {
        const link = links()[m.id];
        if (link && token()) return pull(link.serverId, edit, quiet);
        es.openModel(m.id);
        return quiet ? `Opened: ${state().modelName || 'Untitled model'} (local, id=${m.id}).` : outline();
      }
      const [cloud] = await cloudShelves();
      const row = (cloud || []).find(r => (r.name || '').toLowerCase() === model.trim().toLowerCase());
      if (row) return pull(row.modelId, edit, quiet);
      throw new Error(`No model "${model}"`);
    } },
  { name: 'close_model', description: 'Done editing a ☁ shelf opened with edit:true: sends anything not sent yet and checks it in, so the phone can check it out.',
    inputSchema: { type: 'object', properties: {} }, run: closeModel },
  { name: 'new_model', description: 'Start a new model and open it. sketch: true also opens the Pad in the live view: sketch the feature there first (pad_add_notes), then pad_make_chapter. kind: "fact" (default: an event model with a board, scenarios and specs) or "literature" (writing: a point is a paragraph, its sentences take the scenarios\' place, Read / Outline instead of the board). To bring an existing draft in, import_draft makes a literature book from its Markdown.',
    inputSchema: { type: 'object', properties: { name: S, description: S, kind: { type: 'string', enum: ['fact', 'literature'] }, sketch: { type: 'boolean' } }, required: ['name'] },
    run: ({ name, description, kind, sketch }) => {
      if (kind && !['fact', 'literature'].includes(kind)) throw new Error('kind is "fact" or "literature"');
      es.createModel();
      c.nameModel(name);
      if (description) c.describeModel(description);
      if (kind) { const why = lit.chooseBookKind({ kind }); if (why) throw new Error(why); }
      if (sketch && kind === 'literature') throw new Error('A literature book has no Pad: sketch is for event models');
      return `Opened new ${kind === 'literature' ? 'literature book' : 'model'} "${name}".${sketch ? `\nSketch first. Pad: ${openLive('pad', true)}\nFill the Pad with pad_add_notes (frames of notes), let the person look and rearrange, then pad_make_chapter.` : ''}`;
    } },
  { name: 'edit_model', edits: true, description: 'kind: "literature" turns an outline with no stickies or scenarios into a literature book (Read / Outline). Rename the open model, replace its description (what it is: on its card, in the catalog, on the shared image), its preface, the goal (why it is being written: the first page the first time it is opened; a book without one shows its description; it takes Markdown: paragraphs on blank lines, - or 1. lists, # small headings, **bold**, *italic*, `code`, [text](https://...) links; no raw HTML) or set its tags (the whole set each time: leave one out to remove it; tidied to lower case, no repeats, at most 8, each up to 24 letters; [] clears them). A published book (a build book) takes a description, preface and tags, not a new name.',
    inputSchema: { type: 'object', properties: { name: S, description: S, preface: S, tags: { type: 'array', items: S }, kind: { type: 'string', enum: ['literature'] } } },
    run: ({ name, description, preface, tags, kind }) => {
      if (!name && description === undefined && preface === undefined && tags === undefined && !kind) throw new Error('Give a name, a description, a preface, tags, a kind or any of them');
      // An outline made as a fact book (an article before outline_article chose literature) can
      // become literature, but only while it has no stickies or scenarios: never a real event model
      if (kind) {
        const st = state();
        if (kind !== 'literature') throw new Error('kind can only be "literature" here');
        if (st.kind === 'literature') throw new Error('It is literature already');
        if (Object.values(st.slices).some(x => x.elements.length) || Object.keys(st.scenarios || {}).length) throw new Error('This book has stickies or scenarios: it stays a fact book');
        const why = lit.chooseBookKind({ kind });
        if (why) throw new Error(why);
      }
      if (name) c.nameModel(name.trim());
      if (description !== undefined) c.describeModel(description);
      if (preface !== undefined) c.writePreface(preface);
      if (tags !== undefined) c.tagBook(tags);
      return `Updated the model: ${state().modelName}${kind ? ` (now ${kind})` : ''}.`;
    } },
  { name: 'outline', description: 'The open model as a short outline: chapters (with "N of M refined"; a book in the library also gets a `link:` line under each chapter, the chapter\'s own link, which opens the book right at it: send it when you point the person at a chapter), slices (S-numbers to refer to them, and each slice\'s stable ref #xxxxx at the end of its line: S-numbers shift when a slice is inserted, moved or deleted, the ref never does, and every tool that takes a slice takes the ref, the S-number or the title; an S-number the book has moved since your last outline is refused with the new numbering; "☐ ready" once refined, ready to build; "☑ done" once confirmed built from the tests), stickies with fields, scenario counts. Under a slice, "Information completeness:" lists its fields with no source (the information completeness check: a hint while planning, never a block). scenarios:true lists each Given/When/Then (★ must have, ✓ nice to have).',
    inputSchema: { type: 'object', properties: { chapter: S, scenarios: { type: 'boolean' } } }, run: outline },
  { name: 'add_steps', edits: true,
    description: 'Add steps to a chapter (made if new), in order. The reply names each new slice (S-number and #ref) and ends with "Numbering changed:" listing every slice it shifted (S7 → S8 <title> (#ref)): use the ref from then on. Each step: kind "do" (screen?, command, event|events), "see" (events, readModel, list?, screen?) or "auto" (when?: the trigger event, external?, using? readModel, todo?, processor, command, event|events|result: what it records, one of the three; "event" is the result, not the trigger). An event is a name or {name, storage?, table?, external?, published?, to?}: storage {kind, name?} says the event is not saved as events but kept elsewhere: kind is free text ("table", "config", "document", "legacy table"…), name the table or file (e.g. {kind: "config", name: "pricing.json"}); every kind is drawn the same brown way and is a source of fields; table: "<name>" is the older way to say a legacy table; external says another system records it (inbound), published: true marks one of OUR events as an integration event, published to other systems (outbound, a contract: its fields are what they rely on; an external event cannot also be published) and to: ["Billing", "CRM"] names who consumes it; on a do or see step with one event, storage / table / published / to beside it are shorthand (external: true also for several). list: true on a see step makes the read model a list of rows. Marks are set once on a reused sticky. Optional per step: name, fields (e.g. "orderId: o1, size: Large, qty:number, items[]": "name: value" is an example, "name:type" a type, a value with a comma goes in quotes; when a command (or view) and its events have examples and the slice has no scenarios, a happy case is drafted from them, not confirmed (edit_slice {confirmDraft: true}), and none when the step passes scenarios; they go on its command/event or read model; "orderRef ← Order placed.orderId" (or <-) is the field orderRef, which comes from the field orderId of the sticky Order placed, already in the book: it is mapped, so it has a source; a read-model field written ?name is a query parameter: the caller asks the view with it, so it needs no event source; a command field written ^name comes from an earlier event: with no screen the caller supplies a command\'s fields and nothing asks, but a ^field is an open question until you map it ("^sauce ← Sauce made.sauce")), screenFields (on a step with a screen: the screen\'s own fields, e.g. "guests []{Guest List}, size (){Sizes}, <requestId>, email*, note?": X []{View} picks many from the view called View, X (){View} picks one, <x> is hidden (carried into the command, never shown), x* is required and x? optional; a view that isn\'t in the book is a gap), description, scenarios: [...] (Given/When/Then scenarios added to that slice in the same call, the shape add_scenarios takes). Any other key on a step is an error that lists the accepted ones: nothing is dropped silently, and nothing is added when one is wrong. Stickies with the same name are reused.',
    inputSchema: { type: 'object', properties: { chapter: S, context: { ...S, description: 'Optional: the context (system or module) to put the chapter in' }, steps: { type: 'array', items: { type: 'object' } } }, required: ['steps'] },
    run: ({ chapter, steps, ...rest }) => {
      notLiterature('steps');
      // Everything is checked before anything is added: a key it would drop, or a scenario it could not add, is an error
      steps.forEach((step, i) => {
        const odd = Object.keys(step || {}).filter(k => !stepKeys.includes(k));
        if (odd.length) throw new Error(`Step ${i + 1}: unknown ${odd.length === 1 ? 'key' : 'keys'} ${odd.join(', ')}. A step takes ${stepKeys.join(', ')}. Nothing was added.`);
        const why = checkStepMarks(step);
        if (why) throw new Error(`Step ${i + 1}: ${why}. Nothing was added.`);
        if (step.scenarios !== undefined && !Array.isArray(step.scenarios)) throw new Error(`Step ${i + 1}: scenarios is a list, as add_scenarios takes. Nothing was added.`);
        (step.scenarios || []).forEach(checkScenario);
      });
      const wrong = checkSteps(steps);   // the field mappings too, step by step, against the book and the steps before them
      if (wrong) throw new Error(`${wrong}. Nothing was added.`);
      // Whatever the checks cannot foresee: a step refused partway takes the earlier ones back out (the events are put back as they were)
      const modelId = es.getCurrentModelId(), was = es.getEventStream().slice();
      let made = 0, ids;
      const drafted = []; // feature: field-examples
      try {
        const chId = chapterId(chapter);
        if (rest.context) ccCommand.putChapterContext(chId, String(rest.context), false); // feature: chapter-context
        ids = withExampleDrafts(() => steps.map(s => { const id = addStep(s, chId); (s.scenarios || []).forEach(x => { addScenario(state().slices[id], x); made++; }); return id; }), drafted); // feature: field-examples
      } catch (e) { es.replaceModelEvents(modelId, was); throw new Error(`${e.message}. Nothing was added.`.replace(/\.\. Nothing/, '. Nothing')); }
      const st = state();
      return `Added ${ids.length} step${ids.length === 1 ? '' : 's'}${made ? ` and ${made} scenario${made === 1 ? '' : 's'}` : ''}: ${ids.map(id => nameOf(st.slices[id], st)).join(', ')}${gapNote(st, ids)}${draftNote(drafted, st) /* feature: field-examples */}`;
    } },
  { name: 'add_scenarios', edits: true,
    description: 'Add Given/When/Then scenarios to a slice (#ref, S-number or title; or path: a JSON file under the home folder, [{slice, scenarios}] or {"<slice ref>": [scenarios]}, all checked before any is added, the reply counts per slice; the reply names it and lists its scenarios now). Each: name, given [{event, values}], when {values, command?} (a Do slice; defaults to its command) or when {query} (a See slice: what the caller asks the view with, one line of free text, e.g. "name starts with a" or "name = a*"; shown as a Q step), then {event, values} | {rejected: reason: the command is refused with a reason the caller sees} | {nothing: why: accepted but changes nothing, e.g. the same call twice or an automation with nothing to do; the reason is required, one line; not with event/rejected/readModel} | {readModel?, values | rows} (a See slice: rows is a list of {field: value}, or text with a row per line, "- name: anna, place: 1"; [] means it shows nothing), mustHave (true: an acceptance criterion; otherwise a nice to have).',
    inputSchema: { type: 'object', properties: { slice: S, scenarios: { type: 'array', items: { type: 'object' } }, path: { ...S, description: 'Instead of slice + scenarios: a JSON file under the home folder holding [{slice, scenarios: [...]}] or {"<slice ref>": [scenarios...]}; everything is checked before anything is added; the reply lists the count per slice' } } },
    run: ({ slice, scenarios, path: file }) => {
      notLiterature('scenarios');
      if (file !== undefined) {
        if (slice !== undefined || scenarios !== undefined) throw new Error('Give path, or slice + scenarios, not both');
        let json;
        try { json = JSON.parse(fs.readFileSync(homeFile(file, 'read'), 'utf8')); } catch (e) { if (/^(No such file|Only files)/.test(e.message)) throw e; throw new Error(`${file} is not JSON`); }
        const entries = Array.isArray(json) ? json.map((x, i) => { if (!x || typeof x !== 'object' || x.slice === undefined) throw new Error(`Entry ${i + 1}: {slice, scenarios: [...]} expected`); return [x.slice, x.scenarios]; })
          : json && typeof json === 'object' ? Object.entries(json) : (() => { throw new Error('The file holds [{slice, scenarios}] or {"<slice ref>": [scenarios]}'); })();
        if (!entries.length) throw new Error('The file has no slices');
        // All checked first: a slice that is not found or a scenario that is wrong adds nothing
        const planned = entries.map(([ref, list]) => {
          if (!Array.isArray(list) || !list.length) throw new Error(`${ref}: scenarios is a list of at least one. Nothing was added.`);
          const sl = findSlice(String(ref));
          try { list.forEach(checkScenario); } catch (e) { throw new Error(`${ref}: ${e.message} Nothing was added.`); }
          return { sl, list };
        });
        planned.forEach(({ sl, list }) => list.forEach(x => addScenario(sl, x)));
        const total = planned.reduce((n, x) => n + x.list.length, 0);
        const st = state();
        return `Added ${count(total, 'scenario')} to ${count(planned.length, 'slice')}:\n${planned.map(({ sl, list }) => `- ${nameOf(sl, st)}: ${list.length}`).join('\n')}${gapNote(st, planned.map(x => x.sl.id))}`;
      }
      if (slice === undefined || !Array.isArray(scenarios)) throw new Error('Give slice + scenarios, or path to a file');
      const s = findSlice(slice);
      scenarios.forEach(checkScenario); // all checked before any is added
      scenarios.forEach(x => addScenario(s, x));
      return `Added ${scenarios.length} scenario${scenarios.length === 1 ? '' : 's'} to ${nameOf(s)}.${gapNote(state(), [s.id])}${scenariosNow(s)}`;
    } },
  { name: 'edit_slice', edits: true, description: 'Takes the slice by #ref, S-number or title; the reply names it (S8 <title> (#ref)) and lists its scenarios now. Rename, describe, add fields to, move to a chapter, mark refined (refined:true, needs scenarios or a waiver; any other edit clears it, and done with it), confirm the scenario drafted from field examples (confirmDraft: true), waive its scenarios (waived:true, optional waivedReason: nothing to test, so it can be refined without any and no spec is expected; only for a slice with no scenarios; waived:false lifts it), run a command slice from an automation (automation: {when: the event that starts it (on a slice that already is an automation it sets or replaces its ⚡ on trigger and nothing else changes), processor (needed to make a slice of a person an automation), view: an existing view slice with no other half as its first half, else a new one just before it}; it keeps its command, event, fields and scenarios), give it back to a person (person:true) or delete a slice (delete: true, by its #ref or exact title: an S-number is refused, numbers shift; the reply says what was deleted). Once a reply has printed a numbering change, an S-number is refused for any edit until the next full outline: use the ref or title. stopReading: "<view>" makes an automation slice stop reading a view (its title or S-number, or the read model\'s name). reads: "<view>" makes the slice\'s processor read an existing view (its title or S-number, or the read model\'s name; the one the "an automation reads a view" gap points at; fix_gaps also offers "Read <view>" for each view that draws the trigger event in), and says when its trigger event now reaches it through the view. stopTrigger: "<event>" takes away the link that makes an automation slice\'s processor start on that event (the outline shows it as "⚡ on <event>"); the event stays. remove: ["<sticky name>", …] takes those stickies (events, a screen, an extra read model) off this slice in one step, the same as removing a sticky from a slice on the board; they stay in the book and on other slices (remove_sticky deletes one nobody uses). Refused, nothing changed, for a name not on the slice (the reply lists what is) and for the slice\'s only command or only read model. add: ["<event name>" | {name, storage?, external?, published?, to?}, …] puts events on this slice (reusing an existing event of that name, else a new one), the same as adding an event sticky on the board: on a change or automation slice they go after the command, on a view slice they are the events it reads; refused, nothing changed, for an unknown shape; the reply lists the slice\'s stickies now (use it to give an existing slice an event instead of deleting and re-adding it).',
    inputSchema: { type: 'object', properties: { slice: S, name: S, description: S, fields: S, chapter: S, refined: { type: 'boolean' }, waived: { type: 'boolean' }, waivedReason: S, confirmDraft: { type: 'boolean' }, ready: { type: 'boolean', description: 'Older name for refined' }, delete: { type: 'boolean' },
      automation: { type: 'object', properties: { when: S, processor: S, view: S }, required: ['when'] }, person: { type: 'boolean' },
      stopReading: { ...S, description: 'An automation slice stops reading a view: its title or S-number (or the read model\'s name)' },
      reads: { ...S, description: 'An automation slice\'s processor reads this existing view: its title or S-number (or the read model\'s name)' },
      stopTrigger: { ...S, description: 'An automation slice\'s processor stops starting on this event (its name): the "⚡ on" link goes, the event stays' },
      alternateOf: { type: ['string', 'null'], description: 'Point this alternate at the slice it is an alternate of (title, S-number or #ref; same chapter), or null to make it a plain slice' }, // feature: clone-slice
      add: { type: 'array', items: { type: ['string', 'object'] }, description: 'Events to put on this slice: a name (an existing event of that name is reused, else a new one) or {name, storage?, external?, published?, to?}; on a change or automation slice they go after the command, on a view slice they are the events it reads. Refused, nothing changed, for an unknown shape' },
      remove: { type: 'array', items: S, description: 'Names of stickies to take off this slice (they stay in the book and on other slices); refused for the slice\'s only command or read model' } }, required: ['slice'] },
    run: ({ slice, name, description, fields, chapter, refined, ready, waived, waivedReason, delete: del, automation, person, stopReading, stopTrigger, reads, remove, add, alternateOf, confirmDraft: confirm }) => { // feature: clone-slice
      if (refined === undefined) refined = ready;
      const s = findSlice(slice, state(), { destructive: !!del });
      if (del) { const was = nameOf(s); c.deleteSlice(s.id); return `Deleted ${was}.`; }
      let addSpecs = null;   // all checked first: a refusal changes nothing
      if (add !== undefined) {
        if (!Array.isArray(add) || !add.length) throw new Error('add is a list of events: ["Order placed", {name, storage?, external?, published?, to?}, …]');
        addSpecs = eventSpecs(add);
      }
      if (automation) {
        const odd = Object.keys(automation).filter(k => !['when', 'processor', 'view'].includes(k));
        if (odd.length) throw new Error(`automation takes when, processor and view; not ${odd.join(', ')}`);
        const procNames = [s, state().slices[s.pairWith]].filter(Boolean).flatMap(x => x.elements).map(id => state().elements[id]).filter(e => e?.type === 'processor').map(e => e.name.trim().toLowerCase());
        if ((s.actor === 'processor' || s.pairWith) && !automation.view && (!automation.processor || procNames.includes(String(automation.processor).trim().toLowerCase()))) {   // already an automation slice: its trigger is set (replaced); its processor and view stay
          const why = auto.setAutomationTrigger({ sliceId: s.id, whenEvent: automation.when, mustExist: true });
          if (why) throw new Error(why);
        } else {
          const why = auto.runSliceFromAutomation({ sliceId: s.id, processor: automation.processor, whenEvent: automation.when, viewSliceId: automation.view ? findSlice(automation.view).id : null });
          if (why) throw new Error(/already run by/.test(why) ? `${why}: to change what it reads use edit_slice {slice, stopReading: "<view>"} or {slice, reads: "<view>"}` : why);
        }
      }
      if (stopReading) {
        const st = state();
        const partner = s.pairWith && st.slices[s.pairWith];
        const procs = [...s.elements, ...(partner?.elements || [])].filter(id => st.elements[id]?.type === 'processor');
        const key = String(stopReading).trim().toLowerCase();
        // The view (by slice) or the read model itself (by name; also one whose slice is gone)
        let view = null; try { view = findSlice(stopReading, st); } catch { /* by read model name */ }
        const held = new Set(view ? view.elements : []);
        const links = st.connections.filter(l => l.relation === 'context' && procs.includes(l.from) && st.elements[l.to] &&
          (held.has(l.to) || st.elements[l.to].name.trim().toLowerCase() === key));
        if (!links.length) throw new Error(`${pr.sliceTitle(s, st)} doesn't read "${stopReading}"`);
        links.forEach(l => c.setReads(l.from, l.to, false));
      }
      let readsNote = '';
      if (reads) {
        const st = state();
        const partner = s.pairWith && st.slices[s.pairWith];
        const procs = [...s.elements, ...(partner?.elements || [])].filter(id => st.elements[id]?.type === 'processor');
        if (!procs.length) throw new Error(`${pr.sliceTitle(s, st)} has no processor: only an automation slice reads a view`);
        const key = String(reads).trim().toLowerCase();
        // The view (by slice) or the read model itself (by name)
        let view = null; try { view = findSlice(reads, st); } catch { /* by read model name */ }
        const models = view ? view.elements.filter(id => st.elements[id]?.type === 'readModel')
          : Object.values(st.elements).filter(e => e.type === 'readModel' && !e.orphaned && e.name.trim().toLowerCase() === key).map(e => e.id);
        if (!models.length) throw new Error(view ? `${pr.sliceTitle(view, st)} is not a view: it holds no read model` : `No view or read model "${reads}"`);
        const todo = models.filter(m => !procs.every(p => st.connections.some(l => l.relation === 'context' && l.from === p && l.to === m)));
        if (!todo.length) throw new Error(`${pr.sliceTitle(s, st)} already reads "${reads}"`);
        procs.forEach(p => c.setReads(p, todo[0], true));
        const held = view || Object.values(st.slices).find(x => x.type === 'SV' && x.elements.includes(todo[0]));
        const events = [...new Set(procs.flatMap(p => processorTriggers(st, p)).filter(t => held?.elements.includes(t.id)).map(t => t.name))];
        if (events.length) readsNote = `\n${events.join(', ')} now reaches it through the view: stopTrigger it if it no longer needs waking directly.`;
      }
      if (stopTrigger) {
        const st = state();
        const partner = s.pairWith && st.slices[s.pairWith];
        const procs = [...s.elements, ...(partner?.elements || [])].filter(id => st.elements[id]?.type === 'processor');
        const key = String(stopTrigger).trim().toLowerCase();
        const links = procs.flatMap(p => processorTriggers(st, p).filter(t => t.name.trim().toLowerCase() === key).map(t => ({ event: t.id, proc: p })));
        if (!links.length) throw new Error(`${pr.sliceTitle(s, st)} doesn't trigger on "${stopTrigger}"`);
        links.forEach(l => c.setTrigger(l.event, l.proc, false));
      }
      if (remove?.length) {
        // All checked first: a refusal changes nothing
        const st = state();
        const key = n => String(n).trim().toLowerCase();
        const names = [].concat(remove);
        const on = s.elements.map(id => st.elements[id]).filter(Boolean);
        const hits = names.map(n => {
          const el = on.find(e => key(e.name) === key(n));
          if (!el) throw new Error(`${pr.sliceTitle(s, st)} has no sticky "${n}" (it has: ${on.map(e => e.name).join(', ') || 'nothing'})`);
          return el;
        });
        for (const type of ['command', 'readModel']) {
          const all = on.filter(e => e.type === type);
          if (all.length && all.every(e => hits.includes(e))) throw new Error(`${pr.sliceTitle(s, st)}: "${all[0].name}" is its only ${type === 'command' ? 'command (a Do slice needs one)' : 'read model (a See slice needs one)'}, so it stays`);
        }
        [...new Set(hits)].forEach(el => c.removeFromSlice(s.id, el.id));
      }
      const drafted = []; // feature: field-examples
      if (addSpecs) withExampleDrafts(() => addEvents(s.id, addSpecs), drafted); // feature: field-examples
      if (person === true) { const why = auto.runSliceByPerson({ sliceId: s.id }); if (why) throw new Error(why); }
      if (name) c.nameSlice(s.id, name);
      if (description !== undefined) c.describeSlice(s.id, description);
      if (fields) withExampleDrafts(() => addFields(s.id, fields), drafted); // feature: field-examples
      if (chapter) c.setSliceChapter(s.id, chapterId(chapter));
      if (alternateOf !== undefined) cloneMcp.pointAlternate({ slice: s, alternateOf, findSlice, state }); // feature: clone-slice
      if (confirm) { // feature: field-examples
        const drafts = pr.getDraftScenarios(s.id, state()); // feature: field-examples
        if (!drafts.length) throw new Error(`${pr.sliceTitle(s, state())} has no draft scenario to confirm`); // feature: field-examples
        drafts.forEach(x => confirmDraft(x.id)); // feature: field-examples
      } // feature: field-examples
      // Waiving is an edit too (it takes refined back), so before refined below
      const by = lib.agentName(null, process.env);
      if (waived === true) { const refused = c.waiveScenarios({ sliceId: s.id, reason: waivedReason || '', by }); if (refused) throw new Error(`${pr.sliceTitle(s, state())} can't be waived: ${refused}`); }
      if (waived === false) { const refused = c.liftScenarioWaiver({ sliceId: s.id, by }); if (refused) throw new Error(`${pr.sliceTitle(s, state())} can't be un-waived: ${refused}`); }
      // After the edits above (each of which takes refined back)
      if (refined === false) c.clearSliceRefined(s.id);
      if (refined === true) { const refused = c.markSliceRefined(s.id); if (refused) throw new Error(`${pr.sliceTitle(s, state())} can't be marked refined: ${refused}`); }
      const stickiesNow = addSpecs ? `\nStickies now: ${state().slices[s.id].elements.map(id => state().elements[id]).filter(Boolean).map(e => `${e.name} (${e.type})`).join(', ')}` : '';
      return `Updated ${nameOf(state().slices[s.id])}.${scenariosNow(state().slices[s.id])}${readsNote}${stickiesNow}${draftNote(drafted) /* feature: field-examples */}`;
    } },
  { name: 'fix_gaps', description: 'The information completeness gaps of the open model (a slice, a chapter, or the whole book), each with its why and its one-tap fixes, every fix named by an id for apply_fix: add a field to the sticky it comes from, put a command\'s field on its screen (screenfield|<screen>|<field>), hide it there (screenhidden|<screen>|<field>: the page carries it) or mark it generated by the system (generated|<command>|<field>; the likeliest of the three is listed first), draw an event into a slice, read an existing view (an automation: readview|<processor>|<read model>, instead of waking on its trigger event), set it by the system, remove it, map a field from another sticky\'s field (map|<sticky>|<field>: say which with map|<sticky>|<field>|<from sticky>|<from field>, or use map_field), or tidy field names with notes in them (pages[] (pageId, finishedAt) split on its commas; "name = how"; "name (optional)"), keeping the names and moving the notes onto them, or split a slice that shows alternate outcomes ("A and B look like alternate outcomes": splitendings|<slice>, "Split into endings", the same as split_endings), or merge two stickies of one type and one name ("Two stickies are both called X": merge|<keeper>|<twin>, "Merge them": the keeper takes the place of the twin everywhere, gains its fields, and the twin goes; one undo). The same list the person sees when they tap the count in the app. Slices that are ☑ Refined are listed but apply_fix will not change them.',
    inputSchema: { type: 'object', properties: { slice: S, chapter: S }, required: [] },
    run: ({ slice, chapter } = {}) => {
      const st = state();
      let scope = { all: true };
      if (slice) scope = { sliceId: findSlice(slice, st).id };
      else if (chapter) {
        const ch = Object.values(st.chapters).find(x => x.name.trim().toLowerCase() === chapter.trim().toLowerCase());
        if (!ch) throw new Error(`No chapter "${chapter}"`);
        scope = { chapterId: ch.id };
      }
      const view = fixl.fixList(st, scope);
      if (!view.total) return `No open questions${scope.all ? '' : ` in ${view.title}`}.`;
      const refs = new Map(sliceRefs(st).map(x => [x.slice.id, x.ref]));
      const lines = [`${view.total} ${view.total === 1 ? 'open question' : 'open questions'} (a planning guide, not a block; apply_fix {fix} applies one fix; ☑ refined slices are left to the person)`];
      view.groups.forEach(g => {
        lines.push('', `${refs.get(g.sliceId)} ${g.slice}${st.slices[g.sliceId].refined ? ' · ☑ refined: apply_fix will refuse' : ''}`);
        g.rows.forEach(r => {
          lines.push(`- ${r.field && r.field !== '(the event)' ? `${r.sticky}.${r.field}` : r.sticky}: ${r.why}`);
          r.fixes.filter(f => f.kind !== 'trace').forEach(f => lines.push(`    ${f.id}  ${f.label}`));
        });
      });
      return lines.join('\n');
    } },
  { name: 'apply_fix', edits: true, description: 'Do one fix from fix_gaps (its id as the list gives it): add the field to the sticky it comes from, put it on the screen, hide it on the screen, mark it generated, draw the event into the slice, set the field by the system (how: new id, the clock, computed from…), remove the field, or tidy field names with notes in them (keeps the names, moves the notes onto them). One undo-able step, the same code the buttons in the app run. Never changes a slice that is ☑ Refined (only the person does) and says so. Many at once: fixes: ["<fix id>", …] applies each (all checked first: one bad or refined one is named and nothing is applied), or kind: "<fix kind>" (the word before the first | of an id: tidy, system, add, draw, remove, generated, screenfield, screenhidden…) applies the open fixes of that kind in the book, or in chapter, for each gap that has exactly one such fix (a gap with several candidates, say a field any of three events could carry, is not applied: the reply lists its candidates for you to choose with fix); how goes with system. A batch is one undo; the reply counts what was applied per kind and what is left open.',
    inputSchema: { type: 'object', properties: { fix: S, how: S, fixes: { type: 'array', items: S }, kind: S, chapter: S }, required: [] },
    run: ({ fix, how, fixes, kind, chapter }) => {
      if (fix === undefined && fixes === undefined && kind === undefined) throw new Error('Give fix, fixes or kind');
      if ([fix, fixes, kind].filter(x => x !== undefined).length > 1) throw new Error('Give one of fix, fixes or kind');
      if (chapter !== undefined && kind === undefined) throw new Error('chapter goes with kind');
      if (fix !== undefined) {
        const label = fixl.fixList(state(), { all: true }).groups.flatMap(g => g.rows).flatMap(r => r.fixes).find(f => f.id === fix)?.label || fix;
        const why = withExampleDrafts(() => fixc.applyFix(fix, { how, agent: true })); // feature: field-examples
        if (why) throw new Error(`Not done: ${why}`);
        const st = state();
        return `Done: ${label.replace(/…$/, '')}${how && fix.startsWith('system|') ? ` (${how})` : ''}${gapNote(st, st.sliceOrder) || '\nNo open questions left.'}`;
      }
      const st0 = state();
      let scope = { all: true };
      if (kind !== undefined && chapter !== undefined) {
        const ch = Object.values(st0.chapters).find(x => x.name.trim().toLowerCase() === String(chapter).trim().toLowerCase());
        if (!ch) throw new Error(`No chapter "${chapter}"`);
        scope = { chapterId: ch.id };
      }
      const open = new Map();   // id -> {kind, refined, slice}
      fixl.fixList(st0, { all: true }).groups.forEach(g => g.rows.forEach(r => r.fixes.forEach(f => open.set(f.id, { kind: f.kind, refined: !!st0.slices[g.sliceId]?.refined, slice: g.slice }))));
      let ids, ambiguousNote = '';
      if (fixes !== undefined) {
        if (!Array.isArray(fixes) || !fixes.length) throw new Error('fixes is a list of fix ids from fix_gaps');
        ids = [...new Set(fixes.map(String))];
        ids.forEach(id => {
          const f = open.get(id);
          if (!f) throw new Error(`Not done: "${id}" is not an open fix (fix_gaps lists them). Nothing was applied.`);
          if (f.refined) throw new Error(`Not done: "${id}" is on ${f.slice}, which is refined: only the person changes it. Nothing was applied.`);
          if (id.startsWith('system|') && !how) throw new Error(`Not done: "${id}" needs how (how it comes about). Nothing was applied.`);
        });
      } else {
        if (!/^[a-z]+$/.test(kind)) throw new Error(`"${kind}" is not a fix kind: it is the word before the first | of a fix id (tidy, system, add, draw, remove…)`);
        if (kind === 'system' && !how) throw new Error('kind "system" needs how (how the fields come about: new id, the clock, computed from…)');
        // One gap (a row) with more than one fix of this kind (a field several events could carry) is ambiguous: which one is the person\'s choice
        const rows = fixl.fixList(st0, scope).groups.flatMap(g => g.rows.map(r => ({ r, slice: g.slice, label: r.field && r.field !== '(the event)' ? `${r.sticky}.${r.field}` : r.sticky })));
        const inScope = new Set(), ambiguous = [];
        rows.forEach(({ r, slice, label }) => {
          const of = r.fixes.filter(f => f.kind === kind);
          if (!of.length || of.every(f => open.get(f.id)?.refined)) { of.forEach(f => inScope.add(f.id)); return; }
          if (of.length === 1) inScope.add(of[0].id);
          else ambiguous.push({ slice, label, of });
        });
        ids = [...inScope].filter(id => !open.get(id)?.refined);
        const left = inScope.size - ids.length;
        ambiguousNote = ambiguous.length ? `\n${ambiguous.length} gap${ambiguous.length === 1 ? ' has' : 's have'} more than one possible "${kind}" fix, so none was applied: choose with apply_fix {fix} or {fixes}:\n${ambiguous.map(a => `- ${a.slice}: ${a.label}\n${a.of.map(f => `    ${f.id}  ${f.label}`).join('\n')}`).join('\n')}` : '';
        if (!ids.length) return `Nothing to apply: no ${ambiguous.length ? "unambiguous " : ""}open "${kind}" fix${chapter ? ` in ${chapter}` : ''}${left ? ` outside refined slices (${left} on refined slices are left to the person)` : ''}.${ambiguousNote}`;
      }
      const done = {}, skipped = [];
      ids.forEach(id => {   // one turn of the event loop: the edits share a batch, so one undo takes them all back
        const why = withExampleDrafts(() => fixc.applyFix(id, { how, agent: true })); // feature: field-examples
        if (why) skipped.push(`${id}: ${why}`);
        else done[open.get(id).kind] = (done[open.get(id).kind] || 0) + 1;
      });
      const n = Object.values(done).reduce((a, b) => a + b, 0);
      const st = state();
      const per = Object.entries(done).map(([k, v]) => `${k} ${v}`).join(', ');
      return `Applied ${n} fix${n === 1 ? '' : 'es'}${per ? ` (${per})` : ''}${how && ids.some(i => i.startsWith('system|')) ? `, how: ${how}` : ''}; one undo takes them all back.${skipped.length ? `\nNot done (${skipped.length}):\n${skipped.map(x => `- ${x}`).join('\n')}` : ''}${ambiguousNote}${gapNote(st, st.sliceOrder) || '\nNo open questions left.'}`;
    } },
  { name: 'map_field', edits: true, description: 'Say a field comes from another sticky\'s field ("Payment requested.orderRef ← Order placed.orderId"): it has a source, so it is no longer an information completeness gap, and trace_field follows it. sticky + field is the field (slice narrows it down when two stickies share a name), from is "Sticky.field" of a sticky already in the book, or just an event\'s name ("ProductConfigured") for the whole event: "products[] ← each ProductConfigured" (items: true also gives a list the event\'s fields as item fields, each mapped to its event field). A field can come from several sources: add: true makes this one an extra source (the others stay), remove: true takes exactly this one away, neither replaces the first as before. unmap: true takes every mapping back. Refused: a field that is not there, a field from itself, a loop; never changes a slice that is ☑ Refined (only the person does). The same code the app\'s Comes from… runs; one undo-able step.',
    inputSchema: { type: 'object', properties: { sticky: S, field: S, from: S, items: { type: 'boolean' }, unmap: { type: 'boolean' }, add: { type: 'boolean' }, remove: { type: 'boolean' }, slice: S }, required: ['sticky', 'field'] },
    run: ({ sticky, field, from, items, unmap, add, remove, slice }) => {
      const verb = remove ? 'dropsource' : add ? 'addsource' : 'map';
      const st = state();
      const el = stickyNamed(sticky, field, slice, st);
      if (unmap) {
        const why = withExampleDrafts(() => fixc.applyFix(`unmap|${el.id}|${field}`, { agent: true })); // feature: field-examples
        if (why) throw new Error(`Not done: ${why}`);
        return `${el.name}.${field} no longer comes from another field${gapNote(state(), state().sliceOrder)}`;
      }
      if (!from) throw new Error('from is "Sticky.field", e.g. "Order placed.orderId", or an event\'s name for the whole event, e.g. "ProductConfigured"');
      // An event's name with no ".field" is the whole event; "each" may precede it
      const wholeName = String(from).trim().replace(/^each\s+/i, '').trim();
      const at = splitStickyField(from);
      const named = n => Object.values(st.elements).filter(e => e.name.trim().toLowerCase() === n.toLowerCase());
      const events = [...new Map(named(wholeName).filter(e => e.type === 'event').map(e => [e.id, e])).values()];
      const asField = at && named(at.sticky).some(e => propOf(e, at.field));
      if (!asField && (!at || events.length)) {
        if (!events.length) throw new Error(`"${from}" is not "Sticky.field" and no event is called that: a whole source is an event`);
        if (events.length > 1) throw new Error(`${events.length} events are called "${wholeName}": rename one`);
        const why = withExampleDrafts(() => fixc.applyFix(`${verb}|${el.id}|${field}|${events[0].id}|${items && verb === 'map' ? '@event+items' : '@event'}`, { agent: true })); // feature: field-examples
        if (why) throw new Error(`Not done: ${why}`);
        const now = state(), m = mappingOf(now, now.elements[el.id], field);
        return `${el.name}.${propOf(now.elements[el.id], field).name} ← ${m ? m.sources.map(x => x.text).join(', ') : 'nothing'}${items ? ' (with the event\'s fields as item fields)' : ''}${gapNote(now, now.sliceOrder)}`;
      }
      const source = stickyNamed(at.sticky, at.field, null, st);
      const why = withExampleDrafts(() => fixc.applyFix(`${verb}|${el.id}|${field}|${source.id}|${at.field}`, { agent: true })); // feature: field-examples
      if (why) throw new Error(`Not done: ${why}`);
      const now = state();
      const mp = mappingOf(now, now.elements[el.id], field);
      return `${el.name}.${propOf(now.elements[el.id], field).name} ← ${mp ? mp.sources.map(x => x.text).join(', ') : 'nothing'}${gapNote(now, now.sliceOrder)}`;
    } },
  { name: 'trace_field', description: 'How a property travels through the book: its path in timeline order, every sticky that carries the field under the same name (case, [] and ? ignored) and the names it was mapped to or from (map_field, "orderRef ← Order placed.orderId"), each step Sticky.field with "(was name)" when it was renamed by a mapping and "⚠" when it has no source. The same path the app shows when the person taps Trace on a field.',
    inputSchema: { type: 'object', properties: { sticky: S, field: S, slice: S }, required: ['sticky', 'field'] },
    run: ({ sticky, field, slice }) => {
      const st = state();
      const el = stickyNamed(sticky, field, slice, st);
      const trace = fieldTrace(st, { elementId: el.id, field });
      if (!trace) throw new Error(`${el.name} is not on the board, so there is no path to follow`);
      return `${trace.field}: ${trace.steps.map(s => `${s.sticky}${s.whole ? ' (whole event)' : `.${s.field}`}${s.renamedFrom ? ` (was ${s.renamedFrom})` : ''}${s.gap ? ' ⚠' : ''}`).join(' ▸ ')}`;
    } },
  { name: 'set_fields', edits: true, description: 'Give one sticky of a slice (its command, event, read model, screen or automation, by name) exactly these fields: missing ones added, unlisted ones removed, types updated. "size: Large" gives the field an example ("size:number" a type); a name written alone keeps the example it has. On a command, ^sauce marks a field as coming from an earlier event (an open question until something maps it; left unmarked, a command with no screen has its fields supplied by the caller and nothing asks); on a read model, ?name marks a query parameter. A screen\'s list may carry its marks too ("guests []{Guest List}", "<requestId>", "email*", "![photoUrl]" for an image URL). The sticky is shared, so every slice it is on changes with it. When two stickies on the slice share the name (a read model and a screen both called "My ledger"), give kind: command, event, view, screen or automation; without it the call is refused and lists the kinds found.',
    inputSchema: { type: 'object', properties: { slice: S, sticky: S, fields: S, kind: KIND }, required: ['slice', 'sticky', 'fields'] },
    run: ({ slice, sticky, fields, kind }) => {
      const s = findSlice(slice), st = state();
      const own = s.elements.map(id => st.elements[id]).filter(e => e && ['command', 'event', 'readModel', 'screen', 'processor'].includes(e.type));
      const el = pickByKind(own, sticky, kind, `${pr.sliceTitle(s, st)} has no command, event, view, screen or automation "${sticky}" (it has: ${own.map(e => `${e.name} (${kindName(e.type)})`).join(', ') || 'none'})`);
      let n;
      if (el.type === 'screen') { n = ssc.replaceScreenFieldsFromText(el.id, fields); if (typeof n === 'string') throw new Error(n); }
      const drafted = []; // feature: field-examples
      if (el.type !== 'screen') n = withExampleDrafts(() => ol.setElementProperties(el.id, fields), drafted); // feature: field-examples
      return `${el.name}${props(state().elements[el.id]) || ' (no fields)'}${n ? '' : ' (unchanged)'}${draftNote(drafted) /* feature: field-examples */}`;
    } },
  { name: 'mark_event', edits: true, description: 'Change an event sticky\'s marks in place (the ⋮ menu of the app): external (true = another system\'s event, false clears it), published (false stops publishing; true or {to: "Finance"} / {to: ["Billing", "CRM"]} makes it an integration event for those systems) and storage (null makes it a plain event again; {kind: "table", name: "dbo.Sales"} says it is kept elsewhere: kind is free text such as table, config, document, "legacy table"). Give any of them, all in one call (one undo step). event is the name (slice narrows it down when two stickies share it; kind: event|command|view|screen|automation picks among stickies of different kinds sharing the name; without it such a name is refused). Refused, changing nothing: a sticky that is not an event (a command has no marks), external together with published (an external event is another system\'s, an integration event is ours; clear one in the same call to switch), a bad storage. Says "(unchanged)" when nothing would change. Shared stickies change on every slice they are on; the outline shows the marks. Never changes a slice that is ☑ Refined.',
    inputSchema: { type: 'object', properties: { event: S, slice: S, kind: KIND, external: { type: 'boolean' }, published: { description: 'false, true, or {to: "who" | ["who", ...]}' }, storage: { description: 'null, or {kind, name?}' } }, required: ['event'] },
    run: ({ event, slice, kind, external, published, storage }) => {
      if (external === undefined && published === undefined && storage === undefined) throw new Error('Say what to mark: external, published and/or storage');
      if (external !== undefined && typeof external !== 'boolean') throw new Error('external is true or false (the app keeps no system name for it)');
      const st = state();
      const pool = (slice ? findSlice(slice).elements.map(id => st.elements[id]) : Object.values(st.elements)).filter(e => e && ['command', 'event', 'readModel', 'screen', 'processor'].includes(e.type));
      const el = pickByKind(pool, event, kind, `No sticky "${event}"${slice ? ` on ${pr.sliceTitle(findSlice(slice), st)}` : ''}`, 'give slice to say which');
      if (el.type !== 'event') throw new Error(`${el.name} is a ${kindName(el.type)}: only an event has these marks`);
      // What the marks will be
      let wantPub = el.published || false, wantTo = el.to || [];
      if (published !== undefined) {
        if (published === false || published === null) { wantPub = false; wantTo = []; }
        else if (published === true) { wantPub = true; wantTo = []; }
        else if (typeof published === 'object' && !Array.isArray(published) && Object.keys(published).every(k => k === 'to')) {
          const to = [].concat(published.to ?? []).map(n => String(n).trim());
          if (!to.length || to.some(n => !n)) throw new Error('published {to} names who consumes it: {to: "Finance"} or {to: ["Billing", "CRM"]}');
          wantPub = true; wantTo = to;
        } else throw new Error('published is false, true or {to: "who"}');
      }
      const wantExt = external === undefined ? !!el.external : external;
      if (wantPub && wantExt) throw new Error(`${el.name} cannot be both external and published: an external event comes from another system, an integration event is one of ours. Clear one in the same call (external: false or published: false)`);
      let wantStorage;   // feature: stored-elsewhere
      if (storage !== undefined) {   // feature: stored-elsewhere
        if (storage === null) wantStorage = storedRules.storageOf('');   // feature: stored-elsewhere
        else {   // feature: stored-elsewhere
          const bad = storedRules.storageError(storage);   // feature: stored-elsewhere
          if (bad) throw new Error(bad);   // feature: stored-elsewhere
          wantStorage = storedRules.storageOf(storage.kind, storage.name);   // feature: stored-elsewhere
        }   // feature: stored-elsewhere
      }   // feature: stored-elsewhere
      const before = state().elements[el.id], len = es.getEventStream().length;
      // Undo first (publishing off) so a switch from published to external is allowed within one call
      if (published !== undefined && !wantPub) c.setPublished(el.id, false);
      if (external !== undefined && !!before.external !== external) es.appendEvent(es.EventTypes.ElementExternalSet, { elementId: el.id, external });
      if (published !== undefined && wantPub) c.setPublished(el.id, true, wantTo);
      if (storage !== undefined) {   // feature: stored-elsewhere
        const r = storedCmd.setStoredElsewhere({ elementId: el.id, kind: wantStorage?.kind || '', name: wantStorage?.name });   // feature: stored-elsewhere
        if (typeof r === 'string') throw new Error(r);   // feature: stored-elsewhere
      }   // feature: stored-elsewhere
      const after = state().elements[el.id];
      const changed = es.getEventStream().length > len;
      const marks = [after.external ? 'external' : '', after.published ? `integration${after.to?.length ? ' → ' + after.to.join(', ') : ''}` : '', noteOf(after).replace(/^ \(|\)$/g, '')].filter(Boolean);
      return `${after.name}: ${marks.join('; ') || 'no marks (a plain event)'}${changed ? '' : ' (unchanged)'}`;
    } },
  { name: 'rename_sticky', edits: true, description: 'Rename a sticky in place: a command, event, read model, screen or processor (by its current name; slice narrows it down when two stickies share a name, and kind: command, event, view, screen or automation picks among stickies of different kinds that share it, e.g. a read model and a screen both called "My ledger"; without kind such a name is refused and the kinds are listed). The sticky keeps its id, so every slice it is on, its fields and the scenarios that use it follow the new name. Use this rather than exporting and importing a copy.',
    inputSchema: { type: 'object', properties: { sticky: S, name: S, slice: S, kind: KIND }, required: ['sticky', 'name'] },
    run: ({ sticky, name, slice, kind }) => {
      const st = state();
      const kinds = ['command', 'event', 'readModel', 'screen', 'processor'];
      const pool = slice ? findSlice(slice).elements.map(id => st.elements[id]) : Object.values(st.elements);
      const unique = [...new Map(pool.filter(e => e && kinds.includes(e.type)).map(e => [e.id, e])).values()];
      const el = pickByKind(unique, sticky, kind, `No sticky "${sticky}"${slice ? ` on ${pr.sliceTitle(findSlice(slice), st)}` : ''}`, 'give slice to say which');
      const to = name.trim();
      if (!to) throw new Error('Give the new name');
      if (to === el.name) return `${el.name} is called that already (unchanged).`;
      const taken = ol.findByName(el.type, to, st);
      if (taken && taken.id !== el.id) throw new Error(`There is already ${el.type === 'event' ? 'an' : 'a'} ${el.type === 'readModel' ? 'read model' : el.type} called "${taken.name}" (two stickies never share a name: merge them with fix_gaps / apply_fix, or pick another name).`);
      es.appendEvent(es.EventTypes.ElementRenamed, { elementId: el.id, name: to });
      const on = Object.values(state().slices).filter(x => x.elements.includes(el.id)).length;
      return `Renamed the ${el.type === 'readModel' ? 'read model' : el.type} ${el.name} → ${to} (on ${on} ${on === 1 ? 'slice' : 'slices'}).`;
    } },
  { name: 'edit_sketch', edits: true, description: 'Set the wireframe text of a screen sticky (its sketch: first line the title, then lines such as "{ My ledger: lines, total }", "[ Amount ]", "( Add )"). The screen is found by name (slice narrows it down when two screens share a name; refused when no screen has that name, when the sticky of that name is not a screen, or when it is ambiguous). The screen is the spec of its views: the fields a { View: fields } box lists that the read model (of a slice the screen sits on) lacks are ADDED to the read model (a sketch edit never removes one), and when a read model\'s fields change later the box is rewritten to match, so the two are one list. A box naming no read model the screen sits with is a view to come. The same text again changes nothing. One undo step.',
    inputSchema: { type: 'object', properties: { screen: S, sketch: S, slice: S }, required: ['screen', 'sketch'] },
    run: ({ slice, screen, sketch }) => {
      const st = state();
      const pool = (slice ? findSlice(slice).elements.map(id => st.elements[id]) : Object.values(st.elements)).filter(e => e && ['screen', 'command', 'event', 'readModel', 'processor'].includes(e.type));
      const el = pickByKind(pool, screen, 'screen', `No screen "${screen}"${slice ? ` on ${pr.sliceTitle(findSlice(slice), st)}` : ''}`, 'give slice to say which');
      if (String(sketch ?? '').trim() === '') throw new Error('Give the sketch text');
      const changed = (el.sketch || '') !== String(sketch);
      const adds = padScreen.fieldsToAdd(String(sketch), padScreen.liveViews(st, el.id));
      const refused = sketchCmd.setScreenSketch(el.id, String(sketch));
      if (refused) throw new Error(refused);
      return `${el.name}: sketch ${changed ? 'set' : 'unchanged'}.${adds.map(a => ` Added ${a.fields.join(', ')} to ${a.name}.`).join('')}`;
    } },
  { name: 'delete_scenario', edits: true, description: 'Delete one scenario of a slice (#ref or exact title: an S-number is refused, numbers shift), by its name (to change a scenario: delete it and add it again). The reply names what was deleted and lists the scenarios it has left.',
    inputSchema: { type: 'object', properties: { slice: S, scenario: S }, required: ['slice', 'scenario'] },
    run: ({ slice, scenario }) => {
      const s = findSlice(slice, state(), { destructive: true }), st = state();
      const scns = pr.getScenariosShown(s.id, st); // feature: field-examples
      const hit = scns.find(x => (x.name || '').trim().toLowerCase() === scenario.trim().toLowerCase());
      if (!hit) throw new Error(`${pr.sliceTitle(s, st)} has no scenario "${scenario}" (it has: ${scns.map(x => x.name).join('; ') || 'none'})`);
      sc.deleteScenario(hit.id, s.id);
      return `Deleted "${hit.name}" from ${nameOf(s, st)}.${scenariosNow(s)}`;
    } },
  cloneMcp.cloneSliceTool({ findSlice, nameOf, S }), // feature: clone-slice
  ...publicMcp.publicLibraryTools({ api, connected: () => !!token(), app: APP, kept: keptBooks, stateOf: serverStateOf }), // feature: public-library
  splitMcp.splitEndingsTool({ findSlice, nameOf, S }), // feature: split-endings
  ...workLinksMcp.workItemLinkTools({ state, findSlice, nameOf, S }), // feature: work-item-links
  ...ccMcp.chapterContextTools({ state, S }), // feature: chapter-context
  ...picturesMcp.screenPictureTools({ state, findSlice, pickByKind, S, KIND, titleOf: (s, st) => pr.sliceTitle(s, st) }), // feature: screen-pictures
  flowsMcp.alternateFlowsTool(), // feature: alternate-flows
  logMcp.checkoutLogTool({ S, // feature: checkout-log
    ask: sid => api('GET', `${modelPath(sid)}/checkout-log`), // feature: checkout-log
    find: async model => { // feature: checkout-log: the book's library id: the one named (id, cloud:<id>, name), else the open one
      const norm = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); // feature: checkout-log
      if (!model) { const sid = links()[es.getCurrentModelId()]?.serverId; if (!sid) throw new Error('The open model is not a ☁ library book: say which one (model)'); return sid; } // feature: checkout-log
      const cloudId = lib.parseCloudId(model); // feature: checkout-log
      const local = es.listModels().find(m => m.id === model || norm(pr.projectState(es.readModelEvents(m.id)).modelName) === norm(model)); // feature: checkout-log
      if (local && links()[local.id]?.serverId) return links()[local.id].serverId; // feature: checkout-log
      const [cloud] = await cloudShelves(); // feature: checkout-log
      const row = (cloud || []).find(r => r.modelId === cloudId || r.modelId === model || norm(r.name) === norm(model)); // feature: checkout-log
      if (!row) throw new Error(`No ☁ library book "${model}" (connect_library, then list_models shows them)`); // feature: checkout-log
      return row.modelId; // feature: checkout-log
    } }),
  flowsMcp.renameFlowTool(), // feature: alternate-flows
  ...modelMdTools({ S }), // feature: model-md
  { name: 'remove_sticky', edits: true, description: 'Delete a sticky (an event, command, read model, screen, processor) from the whole book, by its name, but only once no slice uses it any more (take it off its slices first with edit_slice {slice, remove: ["<name>"]}); a sticky some slice still draws is refused, naming the slices, and so is one a scenario mentions (its Given, When or Then), naming the scenarios. Comments belong to slices and scenarios, never to a sticky, so none are affected. One undo.',
    inputSchema: { type: 'object', properties: { name: S, slice: { ...S, description: 'Narrows it down when two stickies share the name' } }, required: ['name'] },
    run: ({ name, slice }) => {
      const st = state();
      const key = String(name).trim().toLowerCase();
      let found = Object.values(st.elements).filter(e => (e.name || '').trim().toLowerCase() === key);
      if (!found.length) throw new Error(`No sticky "${name}" in the book`);
      if (slice) { const s = findSlice(slice); found = found.filter(e => s.elements.includes(e.id)); if (!found.length) throw new Error(`${pr.sliceTitle(s, st)} has no sticky "${name}"`); }
      if (found.length > 1) throw new Error(`${found.length} stickies are named "${name}" (${found.map(e => e.type).join(', ')}): pass slice to say which`);
      const el = found[0];
      const users = Object.values(st.slices).filter(x => x.elements.includes(el.id));
      if (users.length) throw new Error(`Not deleted: ${el.name} is still on ${users.map(x => nameOf(x, st)).join(', ')} (edit_slice {slice, remove: ["${el.name}"]} takes it off a slice)`);
      const mentions = Object.values(st.scenarios).filter(x => (x.given || []).some(g => g.elementId === el.id) || x.when?.commandId === el.id || x.then?.eventId === el.id || x.then?.readModelId === el.id);
      if (mentions.length) throw new Error(`Not deleted: ${mentions.map(x => `"${x.name}" (${st.slices[x.sliceId] ? nameOf(st.slices[x.sliceId], st) : 'no slice'})`).join(', ')} mention${mentions.length > 1 ? '' : 's'} ${el.name}: change those scenarios first`);
      es.appendEvent(es.EventTypes.ElementDeleted, { elementId: el.id });
      return `Deleted ${el.type} "${el.name}" from the book. (Comments belong to slices and scenarios, not stickies: none were affected.)`;
    } },
  { name: 'move_slice', edits: true, description: 'Put a slice (#ref, S-number or title) right after another one in the order (an automation moves with its other half). To move it to another chapter use edit_slice {chapter}.',
    inputSchema: { type: 'object', properties: { slice: S, after: S }, required: ['slice', 'after'] },
    run: ({ slice, after }) => {
      const s = findSlice(slice), a = findSlice(after), st = state();
      const halves = [s, st.slices[s.pairWith]].filter(Boolean).sort((x, y) => st.sliceOrder.indexOf(x.id) - st.sliceOrder.indexOf(y.id));
      if (halves.some(h => h.id === a.id)) throw new Error('A slice can\'t go after itself');
      let prev = a.id;
      halves.forEach(h => { placeAfter(h.id, prev); prev = h.id; });
      return `Moved ${pr.sliceTitle(s, st)} after ${pr.sliceTitle(a, st)}.`;
    } },
  { name: 'edit_chapter', edits: true, description: 'Rename a chapter, move it to a position (1 = first), set its one-line goal (goal: what the Outline shows under its heading; "" clears it), or delete it (only when it has no slices left).',
    inputSchema: { type: 'object', properties: { chapter: S, name: S, position: { type: 'number' }, goal: S, delete: { type: 'boolean' } }, required: ['chapter'] },
    run: ({ chapter, name, position, goal, delete: del }) => {
      const st = state();
      const ch = Object.values(st.chapters).find(x => x.name.trim().toLowerCase() === chapter.trim().toLowerCase());
      if (!ch) throw new Error(`No chapter "${chapter}" (chapters: ${st.chapterOrder.map(id => st.chapters[id]?.name).join('; ')})`);
      if (del) {
        const left = Object.values(st.slices).filter(x => x.chapterId === ch.id).length;
        if (left) throw new Error(`${ch.name} still has ${left} slice${left > 1 ? 's' : ''}: move or delete them first`);
        c.deleteChapter(ch.id);
        return `Deleted chapter ${ch.name}.`;
      }
      if (name) c.renameChapter(ch.id, name.trim());
      if (goal !== undefined) og.setChapterGoal(ch.id, goal); // feature: outline-goals
      if (position !== undefined) {
        const to = Math.round(position) - 1;
        if (to < 0 || to >= st.chapterOrder.length) throw new Error(`position is 1 to ${st.chapterOrder.length}`);
        const order = st.chapterOrder.filter(id => id !== ch.id);
        order.splice(to, 0, ch.id);
        const why = arr.arrangeChapters(order);
        if (why) throw new Error(why);
      }
      const now = state();
      return `Chapters: ${now.chapterOrder.map((id, i) => `${i + 1}. ${now.chapters[id].name}`).join(', ')}`;
    } },
  og.editGoalsTool({ S, findSlice, sliceLabel }), // feature: outline-goals
  ...og.linkProofTools({ S, findSlice, sliceLabel }), // feature: outline-goals
  { name: 'arrange_chapters', edits: true, description: 'Lay the chapters out: order lists every chapter once, by name (the shelf and the Outline follow it; one undo puts it back). parts (optional) groups them: each { name, starts: the chapter it starts at } starts a part there, or moves the part of that name; a part runs up to the next part\'s first chapter, and chapters before the first part are in no part. Parts not listed stay as they are. renameParts (optional) renames parts after that: each { from: the part\'s current name, to: the new name }; order is optional when you only change parts.',
    inputSchema: { type: 'object', properties: { quiet: { type: 'boolean', description: 'Reply with one line, not the outline' }, order: { type: 'array', items: S }, parts: { type: 'array', items: { type: 'object', properties: { name: S, starts: S }, required: ['name', 'starts'] } }, renameParts: { type: 'array', items: { type: 'object', properties: { from: S, to: S }, required: ['from', 'to'] } } } },
    run: ({ order, parts = [], renameParts = [], quiet = false }) => {
      const st = state();
      if (!order && !parts.length && !renameParts.length) throw new Error('Give order (every chapter once), parts, or renameParts: nothing to arrange');
      const named = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
      // Check every rename before anything is written, so a refusal leaves the book as it was
      const willHave = [...st.parts.map(p => p.name), ...parts.map(p => p.name)];
      renameParts.forEach(r => {
        if (!willHave.some(n => named(n, r.from))) throw new Error(`No part "${r.from}" (parts: ${st.parts.map(p => p.name).join('; ') || 'none'})`);
        if (!String(r.to || '').trim()) throw new Error('Give the part a name');
      });
      const given = !!order;
      order = order || st.chapterOrder.map(id => st.chapters[id].name);
      const idOf = name => Object.values(st.chapters).find(x => x.name.trim().toLowerCase() === String(name).trim().toLowerCase())?.id
        || (() => { throw new Error(`No chapter "${name}" (chapters: ${st.chapterOrder.map(id => st.chapters[id]?.name).join('; ')})`); })();
      const fail = why => { if (why) throw new Error(why); };
      const starts = parts.map(p => ({ name: p.name, first: idOf(p.starts), part: st.parts.find(x => x.name === p.name) }));
      // Existing parts move with the order, new ones start once it is in place
      fail(arr.arrangeChapters(order.map(idOf), starts.filter(x => x.part).map(x => ({ partId: x.part.id, firstChapter: x.first }))));
      starts.filter(x => !x.part).forEach(x => fail(arr.startPart(x.first, x.name)));
      const renamed = renameParts.map(r => {
        const part = state().parts.find(p => named(p.name, r.from));
        fail(arr.renamePart(part.id, r.to));
        return `Renamed part "${part.name}" to "${r.to.trim()}".`;
      });
      const head = renamed.join(' ');
      if (quiet) return `${head ? head + ' ' : ''}${(given || parts.length || !renameParts.length) ? `Arranged ${count(order.length, 'chapter')}.` : ''}`.trim();
      return head ? `${head}\n${outline()}` : outline();
    } },
  { name: 'add_comment', edits: true, talk: true, description: 'Comment on a slice, or on one of its scenarios (scenario: its name; part: given, when or then); in a literature book on one of a paragraph\'s sentences (scenario: its number in the outline, or the start of it). Signed "ItsyBOT · <as>" (as: the name of this session, e.g. Planner; else EVENTPAD_AGENT_NAME, else plain "ItsyBOT"). Works on a shelf the person has checked out too: comments are talk, not changes.',
    inputSchema: { type: 'object', properties: { slice: S, scenario: S, part: S, text: S, as: S }, required: ['slice', 'text'] },
    run: ({ slice, scenario, part, text, as }) => {
      const s = findSlice(slice), st = state();
      let scenarioId = null;
      if (scenario && litr.isLiterature(st)) {
        // A sentence, by its number in the outline or its text (the start of it will do)
        const sentences = litr.sentencesOf(st, s.id), key = scenario.trim().toLowerCase();
        const hit = /^\d+$/.test(key) ? sentences[Number(key) - 1] : sentences.find(x => x.text.toLowerCase() === key) || sentences.find(x => x.text.toLowerCase().startsWith(key));
        if (!hit) throw new Error(`${pr.sliceTitle(s, st)} has no sentence "${scenario}" (its number from the outline, or the start of it)`);
        scenarioId = hit.id;
      } else if (scenario) {
        const hit = pr.getScenariosForSlice(s.id, st).find(x => (x.name || '').trim().toLowerCase() === scenario.trim().toLowerCase());
        if (!hit) throw new Error(`${pr.sliceTitle(s, st)} has no scenario "${scenario}"`);
        scenarioId = hit.id;
      }
      { const nickWhy = cm.setNickname(lib.commentName(as)); if (nickWhy) throw new Error(nickWhy); }
      const why = cm.addComment({ sliceId: s.id, scenarioId, part: part || null, text });
      if (why) throw new Error(why);
      return `Commented on ${scenario ? `"${scenario}" in ` : ''}${pr.sliceTitle(s, st)}.`;
    } },
  { name: 'resolve_comment', edits: true, talk: true, description: 'Resolve an open comment (its id from the outline, 💬 cm_…) once it has been dealt with. Works on a shelf the person has checked out too.',
    inputSchema: { type: 'object', properties: { comment: S, as: S }, required: ['comment'] },
    run: ({ comment, as }) => {
      { const nickWhy = cm.setNickname(lib.commentName(as)); if (nickWhy) throw new Error(nickWhy); }
      const why = cm.resolveComment(comment.trim());
      if (why) throw new Error(why);
      return `Resolved ${comment.trim()}.`;
    } },
  { name: 'outline_article', description: 'Outline an article (round one) as a new book: chapters are its sections, slices its points. Each point: claim (its name), thought (what the paragraph will say, as long as it needs), sources ([{ref, public}]: a private source is cited but never linked in the post; a point may have none). The author reads it in the outline or on the slice pages, comments, and approves the structure; then write_paragraphs. keep_model puts it in the library.',
    inputSchema: { type: 'object', properties: { title: S, standfirst: S, sections: { type: 'array', items: { type: 'object' } }, quiet: { type: 'boolean' } }, required: ['title', 'sections'] },
    run: outlineArticleTool },
  { name: 'write_paragraphs', edits: true, description: 'Round two of an article: the actual text of a point (slice: S-number or its claim), one or more paragraphs in order, signed ItsyBOT · <as>. Refused until the author has approved the structure. The author edits, comments and ticks Refined on the point. Appends by default; replace: true takes the point\'s existing paragraphs out first and puts these in their place, in one action (one undo in the app reverts it). Refused, changing nothing, when any existing paragraph is the person\'s (written by someone who is not an ItsyBOT), was edited by them, or the point is ☑ Refined: the refusal names the paragraph.',
    inputSchema: { type: 'object', properties: { slice: S, paragraphs: { type: 'array', items: S }, as: S, replace: { type: 'boolean' } }, required: ['slice', 'paragraphs'] },
    run: writeParagraphsTool },
  { name: 'remove_paragraph', edits: true, description: 'Take one of the agent\'s own paragraphs out of a point (slice: S-number or its claim): index (1 is the first paragraph of that point, in the order the outline lists them) or text (the start of it). One undo in the app reverts it. Refused, naming the paragraph, when it is the person\'s (not written by an ItsyBOT), when they edited it, or when the point is ☑ Refined.',
    inputSchema: { type: 'object', properties: { slice: S, index: { type: 'integer' }, text: S }, required: ['slice'] },
    run: removeParagraphTool },
  { name: 'import_draft', description: 'Bring a Markdown draft in as a new literature book (a story, no board and no scenarios) and open it: each Markdown heading (## … ######) starts a chapter named by it (the text before the first heading is a chapter named as the book; a heading is never a paragraph), each paragraph (blank-line separated) a point named by its first few words, each sentence a line of it, verbatim and in order, signed as theirs (author; default EVENTPAD_AUTHOR). Allowed before Approve structure: it is the author\'s own text. Refused when the draft has no text. A leading "# Title" is the title. keep_model puts it in the library; outline reads it back; export_draft takes the post out.',
    inputSchema: { type: 'object', properties: { markdown: S, title: S, author: S, quiet: { type: 'boolean' } }, required: ['markdown'] },
    run: importDraftTool },
  { name: 'export_draft', description: 'The open literature book as Markdown in reading order (## per chapter, paragraphs joined from their sentences, Parked and empty points left out): the post, ready to paste into a blog or a writing tool.',
    inputSchema: { type: 'object', properties: {} },
    run: () => {
      const st = state();
      if (!litr.isLiterature(st)) throw new Error('Not a literature book: export_draft is for a draft imported with import_draft');
      const { markdown } = litr.draftMarkdown(st);
      if (!markdown) throw new Error('Nothing to export yet: no paragraph is in the story');
      return markdown;
    } },
  { name: 'add_gap', edits: true, description: 'In a FACT book: mark a gap, an open point the person fills: {slice, field?, sticky?, note}: on the slice (a step is missing here) or, with field, on one field of one of its stickies (that field has no source yet; sticky only when two stickies carry the field). It is an open question (G1, G2…) shown on the board and in the outline, counted with the other open questions, until fill_gap closes it. In a LITERATURE book: ask for a line: an empty point right after another (after: S-number; leave out for the start), named by its question, e.g. "what does developer^x mean to you?". It shows in Read as a quiet [question]; the author writes it. You can never fill a gap: comment instead.',
    inputSchema: { type: 'object', properties: { after: S, question: S, as: S, slice: S, sticky: S, field: S, note: S } },
    run: addGapTool },
  { name: 'fill_gap', edits: true, description: 'In a FACT book: fill (close) a gap by its number (gap: "G1", as the outline prints it), with answer (what was missing) or without (just done); it is then no longer an open question (the history keeps it). In a LITERATURE book it is always refused: only the author fills a gap (the author writes it, in the app); suggest the wording in a comment instead.',
    inputSchema: { type: 'object', properties: { gap: S, answer: S, as: S, slice: S, text: S } },
    run: ({ gap, answer, as, slice, text }) => { if (factGaps().isFactBook()) return factGaps().fill({ gap, answer, by: lib.agentName(as, process.env) }); // feature: fact-gaps
      if (!slice) throw new Error('Give slice (the gap\'s point)'); isLit(); const why = lit.fillGap({ sliceId: findSlice(slice).id, text, agent: true }); throw new Error(why); } },
  { name: 'suggest_edits', edits: true, description: 'Suggest smallest-possible changes to THE AUTHOR\'S sentences in a literature book, several at once: [{slice: S-number, sentence: its number in the outline (or the start of it), find: the exact words to change, which must match once in that sentence, replace: what goes there (empty = cut), why: a few words}]. Each is checked on its own and numbered per book; the refused come back with reasons. The author sees them inline as strike/insert and accepts them ("all in", "skip 2,5"): you can\'t accept them. outline lists the open ones.',
    inputSchema: { type: 'object', properties: { suggestions: { type: 'array', items: { type: 'object' } }, as: S }, required: ['suggestions'] },
    run: suggestEditsTool },
  { name: 'park_point', edits: true, description: 'Set a paragraph (S-number) aside in the Parked chapter: it stays in the book but never in the story or the post. unpark: true puts it back where it was.',
    inputSchema: { type: 'object', properties: { point: S, unpark: { type: 'boolean' } }, required: ['point'] },
    run: ({ point, unpark }) => {
      isLit();
      const sl = findSlice(point);
      const why = unpark ? lit.unparkPoint({ sliceId: sl.id }) : lit.parkPoint({ sliceId: sl.id });
      if (why) throw new Error(why);
      return `${unpark ? 'Back in the story' : 'Parked'}: ${pr.sliceTitle(sl, state())}.`;
    } },
  { name: 'press_queue', description: 'What is at the press: the plans in the library the person has sent to press, waiting for a builder (start_building takes one), and the ones being built and by whom. Reads only.',
    inputSchema: { type: 'object', properties: {} },
    run: pressQueueTool },
  { name: 'start_building', description: 'Take a plan the person has sent to press (their final go), to build it: it is checked out to you (as ItsyBOT · <as>) so nobody else edits it meanwhile, and its refined slices are listed. Refused when it is not at the press, already being built, or checked out elsewhere. Then generate_specs, build, deploy, finish_building. Report each slice\'s step as you go with report_progress (started, red, green, pr, stuck): the person sees it live on the slice and on the plan\'s spine.',
    inputSchema: { type: 'object', properties: { plan: S, as: S, from_commit: S }, required: ['plan'] },
    run: startBuildingTool },
  { name: 'finish_building', description: 'The open plan you are building, back with its build: the newest edition of the app\'s build book (published by the deploy) is attached, the slices it sent to press that the build has go Done, and it is checked back in with a build summary for the person. Slices not Done yet keep their last reported step (report_progress) until the build has them. Post the build first (let the build-book job run): a build made before building started, or at the commit you started from, is refused. On a plan already checked in (open_model {edit:true} first), it attaches a newer build of its app if the library has one. against {a build book id or exact name}: use that build book instead of "<app> · built" (the app was renamed since the plan was sent to press); with no such book, the refusal lists the closest build books to pass.',
    inputSchema: { type: 'object', properties: { as: S, against: { description: 'The build book (id or exact name) to confirm against, when it is not named "<app> · built" for the app the plan was sent to press for (e.g. the app was renamed)', ...S } } },
    run: finishBuildingTool },
  { name: 'retire_plan', description: 'Put away a plan that has shipped: every slice is looked up in the app\'s built book (matched as Compare matches: a change by its command, a view by its read model; differing details count), each not yet Done is marked built at that build\'s commit, and the plan is retired (PlanRetired, onto the Retired shelf, read only from then on). Refined is not needed (the build is the confirmation) and never set. The built book: against {a model id or name}, else the newest "<app> · built" book (this machine\'s store or the library) for the plan\'s app; one book, or a list (against: ["a · built", "b · built"]) for an app split over several: a slice counts as built when any of them has it, each is marked at the commit of the build that has it, the plan is retired (PlanRetired lists them as `against`), and a slice none of them has is refused by name. map: [{slice: ref, S-number or title of the plan slice, built: the name of the slice in the built book}] pairs a slice the build holds under another name: it counts as matched when that built slice exists (a name-matching aid, never an override; the reply says what it matched). Any slice the build still lacks: refused, naming it and the "maybe renamed" suggestion, nothing changed. Slices tested outside Given/When/Then (HTTP or store tests) stay unmatched: only the owner retires such a plan ("Retire anyway" in the app, on the owner\'s word); the refusal ends with a link (the book\'s ?book= link plus &do=retire-anyway) that opens it at that prompt: send it to the owner. evidence: [{slice, evidence: "PR #78, store tests"}] retires nothing: it is recorded on the plan and shown on the owner\'s Retire anyway prompt beside each unmatched slice, and the reply says it is waiting for the owner. anyway: {herWords, when?}: use only when the owner has said so in chat; herWords is what the owner said, quoted exactly, never paraphrased (required, non-empty; refused without it). Then the slices the build lacks no longer refuse: the plan is retired the way the in-app Retire anyway does it, those slices marked built "by owner\'s word", and the plan records the owner\'s words, the date (when: an ISO date or date words; default now) and your name; the matched ones are marked built at the build\'s commit as ever; evidence you pass is kept and shown. The Retired shelf and the plan\'s details then say "Retired on your word: "…"". reopen_plan undoes it. Already retired: nothing changed. A plan waiting at the press leaves the queue; one being built is refused unless against names its build book (a single book, from the library): it then finishes the build (what finish_building writes) and retires in one go; without against it is refused, pointing at finish_building {against}. A ☁ plan is checked out to you for it (refused while another device holds it) and checked back in. Needs connect_library only for ☁ books.', // feature: reject-plan
    inputSchema: { type: 'object', properties: { model: S, as: S, against: { description: 'The build book (id or name), or a list of them when the app was split: a slice counts as built when any of them has it', anyOf: [S, { type: 'array', items: S }] },
      map: { type: 'array', description: 'Name pairs: a plan slice the build holds under another name', items: { type: 'object', properties: { slice: S, built: S }, required: ['slice', 'built'] } },
      evidence: { type: 'array', description: 'Why unmatched slices are built anyway; recorded for the owner, never retires', items: { type: 'object', properties: { slice: S, evidence: S }, required: ['slice', 'evidence'] } },
      anyway: { type: 'object', description: 'Only when the owner has said so in chat: their words quoted exactly (herWords, required) and optionally when (ISO date or date words; default now). Unmatched slices then no longer refuse', properties: { herWords: S, when: S }, required: ['herWords'] } }, required: ['model'] },
    run: retirePlanTool },
  { name: 'supersede_build', description: 'Put away a build book that newer ones replaced (an app split per module or episode): it moves to the Retired shelf, pointing to its successors (BuildBookSuperseded). book: the build book (id or name, e.g. "hello-world · built"); by: the build books that replaced it (names or ids, at least one, each a "<app> · built" book that exists); reason optional. Refused: the book isn\'t a build book, a successor isn\'t one, or it is superseded already. A build book is never checked out: this is the one write it takes besides its builds (it goes up to the library without a checkout). Builds again later (a newer edition): it is live again.', // feature: supersede
    inputSchema: { type: 'object', properties: { book: S, by: { type: 'array', items: S, description: 'The build books that replaced it' }, reason: S, as: S }, required: ['book', 'by'] }, // feature: supersede
    run: supersedeBuildTool }, // feature: supersede
  { name: 'reject_plan', description: 'Turn a plan down without deleting it: it stays on the shelf with its reason (a quiet "Rejected" on its spine), read only, and can be reopened. A plan waiting at the press leaves it; one a builder has is refused ("Being built by <builder>: it has to come back first"); one already rejected is refused. reason is optional. The model is the plan (id or name); a ☁ plan is checked out to you for it and checked back in. Not for a plan that shipped: that is retire_plan.', // feature: reject-plan
    inputSchema: { type: 'object', properties: { model: S, reason: S, as: S }, required: ['model'] },
    run: ({ model, reason, as }) => rejectToolRun(model, 'reject', { reason, as }) }, // feature: reject-plan
  { name: 'reopen_plan', description: 'A rejected plan is a plan again (editable, and it can be sent to press once more); so is one retired on the owner\'s word with retire_plan {anyway}. Refused when it is neither (a plan retired against a build stays retired). The model is the plan (id or name); a ☁ plan is checked out to you for it and checked back in.', // feature: reject-plan
    inputSchema: { type: 'object', properties: { model: S, as: S }, required: ['model'] },
    run: ({ model, as }) => rejectToolRun(model, 'reopen', { as }) }, // feature: reject-plan
  { name: 'report_progress', edits: true, description: 'While you build a plan you took with start_building: say where a slice (S-number or title) has got to, so the person sees it live on the slice and on the plan\'s spine, before any build book exists. step: started (you begin it), red (its spec fails for the right reason), green (its scenarios pass; tests {passing, total}), pr (a pull request is open; pr: its number, url or {number, url}) or stuck (say what is in the way in note). Report each slice at each step, as you go. Refused, each in one line: the plan is not checked out to you (start_building first); no such slice; stuck without a note; pr without a number or url; tests passing more than total; a step back after green (or pr): only stuck, or started (a new round), may. A Done slice shows no progress (Done wins). Signed with your name (as: the name of this session, as in start_building).',
    inputSchema: { type: 'object', properties: { slice: S, step: { type: 'string', enum: ['started', 'red', 'green', 'pr', 'stuck'] }, note: S, pr: { type: ['number', 'string', 'object'] }, tests: { type: 'object', properties: { passing: { type: 'number' }, total: { type: 'number' } } }, as: S }, required: ['slice', 'step'] },
    run: reportProgressTool },
  { name: 'generate_specs', edits: true, description: 'Board to failing specs: write the open board\'s refined slices (not built yet) into an app\'s repo as Given/When/Then spec files, one per slice (chapter = feature, When = the exact command name, Then = the planned outcome), each beside a stub that throws NotBuiltYet. While a stub throws, its scenarios are pending ("not built yet"): CI and deploys aren\'t blocked, GWT_RUN_PENDING=1 runs them red. Spec files are generated-only: run it again after refined slices change and they are rewritten. A stub is written once: the builder writes the real slice there, and it is never overwritten. Recorded on the board, with the spec file of each slice (SpecsGenerated specs: {sliceId, file, language}, repo-relative) and its header says "Event Book slice <id> · plan <modelId>": Compare, retire_plan and the build book then pair the slice with the built code exactly, by the scenarios that sit in that spec file, whatever the names (a slice with no generated spec still pairs by name). Then report each slice\'s step as you go with report_progress (started when you begin it, red once its spec fails for the right reason). language: js (itsybit-gwt), found from the repo when left out; dir: where the specs go (default tests/gwt).',
    inputSchema: { type: 'object', properties: { repo: S, app: S, language: S, dir: S }, required: ['repo'] },
    run: a => { notLiterature('specs'); return generateSpecsTool(a); } },
  { name: 'import_file', description: 'Bring a file in as a new local model and open it: an .eventbook (or an older .json export; with or without history, found by what is inside), a clean model JSON (export_file format "model": built as add_steps builds; Refined is never set), a combined test export (-built.json, latest-built.json: built as ☰ → Import does, a snapshot with repo, commit and build), raw .test.json scenarios, a board export (-plan.json), or a plan (docs/slices.json). Only files under the home folder. keep_model then puts it in the library.',
    inputSchema: { type: 'object', properties: { path: S }, required: ['path'] }, run: importFile },
  { name: 'keep_model', description: 'Keep the open model in the library on the server (like Keep on server on the phone), checked in so the person can open it, and get its book link (?book=): how to hand over a plan, since Refined ticks and comments then reach the library. Needs connect_library.',
    inputSchema: { type: 'object', properties: {} }, run: keepModel },
  { name: 'live_view', description: 'A page on this machine that shows the open model live as you build it (opens it in the browser unless open:false). view: "pad" opens it on the Pad, to watch a sketch (pad_add_notes) grow.',
    inputSchema: { type: 'object', properties: { open: { type: 'boolean' }, view: { type: 'string', enum: ['pad'] } } },
    run: ({ open = true, view }) => `Live view: ${openLive(view, open)}` },
  { name: 'share_link', description: 'For a book in the library: its book link (?book=), the book itself. Otherwise: upload a copy (as it stands, without history) and get a ?m= link, for someone outside the library; anything done in a copy stays on that device. name: what to call the link (else the book\'s name and the date). To hand over a plan, use keep_model.',
    inputSchema: { type: 'object', properties: { name: S } }, run: shareLink },
  // feature: share-links
  { name: 'list_shares', description: 'Your share links, newest first, with their names: the copies made from your account (connect_library) and the ones made here without it.',
    inputSchema: { type: 'object', properties: {} }, run: () => shares.list() },
  { name: 'remove_share', description: 'Remove a share link (a ?m= link or its id): opening it then says it was removed by the person who shared it. Only the one who shared it can.',
    inputSchema: { type: 'object', properties: { link: S, id: S } }, run: args => shares.remove(args) },
  { name: 'export_file', description: 'Save the open model as a file. format "eventbook" (default): the whole book, to move it or keep a backup, "<Book name>.eventbook" (JSON inside) to import in Event Book (☰ → Import) or with import_file; without history unless history:true (history: false keeps everything but the past changes). format "model": the clean model JSON, only what a person sees on the board (names, kinds, fields and their marks, scenarios; no ids, Pad or field sources), for reading, diffing or another tool; import_file reads it back as a new book.',
    inputSchema: { type: 'object', properties: { path: S, history: { type: 'boolean' }, format: { type: 'string', enum: ['eventbook', 'model'] } } },
    run: ({ path: p, history, format }) => `Saved ${exportFile(p, history, format)}` },
  { name: 'connect_library', description: 'Connect to the Event Book library on the server, as one of the devices on the account. First {email} (and {invite} the first time they join): a code goes to that email. Then {code} (the person reads it to you). The device token is kept in ~/.secrets/eventpad.env and never shown.',
    inputSchema: { type: 'object', properties: { email: S, code: S, invite: S, as: S } }, run: connectLibrary },
  { name: 'disconnect_library', description: 'Sign this machine out of the library (the device is removed on the server and its token from ~/.secrets/eventpad.env).',
    inputSchema: { type: 'object', properties: {} }, run: disconnectLibrary },
  { name: 'update_eventbook', description: 'Update Event Book\'s agent tools (this MCP server): git fetch + fast-forward pull of the checkout it runs from. Refused (with the reason) when it is not a git checkout, has uncommitted changes or is not on its default branch. Reports old → new version and the new commits; then reconnect with /mcp → eventpad (a running server cannot reload itself).',
    inputSchema: { type: 'object', properties: {} }, run: () => upd.updateMcp({ dir: checkoutDir, version: SERVER_VERSION }) },
  { name: 'introduce', description: 'Call this first in a session: say which model you are, and the session\'s name as the person knows it (name: e.g. Planner, Reviewer; optional), so the person sees who is working: loans, the press, edits and "Who worked on this book" show "ItsyBOT · <name>" with the model beneath.',
    inputSchema: { type: 'object', properties: { model: S, name: S, topic: S }, required: ['model'] },
    run: ({ model, name, topic } = {}) => {
      if (!String(model ?? '').trim()) throw new Error('introduce needs the model you are, e.g. {model: "gpt-5.5"}');
      lib.introduce({ model, name });
      const label = lib.agentName(null, process.env);
      const hello = `You're ${label} for this session (shown on loans, the press and edits).`;
      if (topic === undefined || topic === '') return `${hello}\nFull notes and rules for any tool: introduce {model, topic: "<tool name>"} (or "all").`;
      const want = String(topic).trim();
      if (want === 'all') return `${hello}\n\n${[...fullNotes].map(([n, text]) => `## ${n}\n${text}`).join('\n\n')}`;
      if (!fullNotes.has(want)) throw new Error(`No tool "${want}". Topics: ${[...fullNotes.keys()].join(', ')}`);
      return `${hello}\n\n## ${want}\n${fullNotes.get(want)}`;
    } },
  ...padTools({ es, pr, state, fsrc, sliceRefs, notLiterature })
];
sdMcp.withDescriptions(tools, { state, findSlice, pickByKind }); // feature: sticky-descriptions
emdMcp.describe(tools); // feature: emd
// tools/list carries the short form of each description; the long rules stay on the tools and come out through introduce {topic}
fullNotes = applyShortDocs(tools);

// ---------- JSON-RPC over stdio ----------

const send = msg => process.stdout.write(JSON.stringify(msg) + '\n');
const reply = (id, result) => send({ jsonrpc: '2.0', id, result });

// The tools that need no open book: they open or make one, take the book they work on by name, or are not about a book
const needsNoBook = new Set(['list_models', 'open_model', 'new_model', 'import_file', 'import_draft', 'outline_article', 'press_queue', 'start_building',
  'retire_plan', 'publish_public', 'unpublish_public', 'donate_public', 'public_library', 'decide_donation',
  'checkout_log', 'connect_library', 'disconnect_library', 'list_shares', 'remove_share', 'update_eventbook', 'introduce']);
needsNoBook.add('reject_plan').add('reopen_plan'); // feature: reject-plan
needsNoBook.add('supersede_build'); // feature: supersede
let callQueue = Promise.resolve();
// A tool's old name still works (not listed): people and notes that say it aren't told "Unknown tool"
const RENAMED = { update_mcp: 'update_eventbook' };
async function callTool(id, params) {
  const asked = RENAMED[params?.name] || params?.name;
  const tool = tools.find(t => t.name === asked);
  if (!tool) return send({ jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown tool ${params?.name}` } });
  // The device token never goes out, in a reply or an error
  const clean = text => lib.scrub(text, token(), ...tokensSeen);
  const args = params.arguments || {};
  const wrong = lib.checkArgs(tool, args);
  if (wrong) return reply(id, { content: [{ type: 'text', text: wrong }], isError: true });
  // Each session has its own open book: with none open, a tool that works on "the open book" says how to open one
  if (!hasOpenBook() && !needsNoBook.has(tool.name) && !tool.name.startsWith('import_')) {
    const recent = es.listModels().slice(0, 5).map(m => `  ${pr.projectState(es.readModelEvents(m.id)).modelName || 'Untitled model'} (id=${m.id})`);
    return reply(id, { content: [{ type: 'text', text: `No book is open in this session. Open a book first: open_model {model}, or new_model / import_file.${recent.length ? `\nRecent:\n${recent.join('\n')}` : ''}` }], isError: true });
  }
  clearTimeout(idleTimer);   // busy: not idle while a tool runs
  // The first reply of a session says when the checkout is behind origin (once, quietly)
  const note = tool.name === 'update_eventbook' ? '' : await upd.updateNote({ dir: checkoutDir, version: SERVER_VERSION });
  try {
    editing = !!tool.edits;
    const before = tool.edits ? numberingBefore() : null;
    // A plan started from a build keeps its shipped slices as shipped: an edit the store refused is an error, not a silent no-op
    // (also when the tool then trips over what it could not make: the refusal is the reason, not the crash)
    const run = async () => {
      es.takeRefusals();
      let out, failed = null;
      try { out = await tool.run(args); } catch (e) { failed = e; }
      const refused = es.takeRefusals();
      if (refused.length) throw new Error(refused[0]);
      if (failed) throw failed;
      return out;
    };
    let text = String(await (tool.edits ? writeBack(run, { talk: !!tool.talk }) : tool.run(args)));
    if (tool.name === 'open_model' && es.retiredReason()) text += `\n${es.retiredReason()}.`;
    if (before) text += numberingNote(before);
    persist();
    return reply(id, { content: [{ type: 'text', text: clean(note ? `${text}\n${note}` : text) }] });
  } catch (e) {
    persist();
    return reply(id, { content: [{ type: 'text', text: clean(e.message) }], isError: true });
  } finally { touch(); }
}

async function handle(msg) {
  const { id, method, params } = msg;
  if (method === 'initialize') {
    return reply(id, { protocolVersion: params?.protocolVersion || '2025-06-18', capabilities: { tools: {} },
      serverInfo: { name: 'eventpad', version: '0.56.0' },
      instructions: 'Start: call introduce {model} first (the person sees who is working). Then outline to read the model, add_steps / add_scenarios to build it, keep_model to hand it over (send the ?book= link it gives). share_link makes a copy for people outside the library. Full rules for any tool: introduce {model, topic: "<tool>"}.' });
  }
  if (method === 'ping') return reply(id, {});
  if (method === 'tools/list') return reply(id, { tools: tools.map(({ run, edits, ...t }) => t) });
  if (method === 'tools/call') {
    // One tool at a time, in the order they came: a burst (open_model {edit:true} then map_field…) must not run its later calls
    // against the book as it was before the earlier one finished opening
    const turn = callQueue.then(() => callTool(id, params));
    callQueue = turn.catch(() => {});
    return turn;
  }
  if (id !== undefined && !method?.startsWith('notifications/')) send({ jsonrpc: '2.0', id, error: { code: -32601, message: `No method ${method}` } });
}

// What starting up wrote (the first book's place in the index) is saved now, while the file is still as read:
// kept unsaved, it would win over what other sessions save meanwhile
if (dirty.size) persist();

// The session ended (stdin closed): check in what it holds, then stop
const input = readline.createInterface({ input: process.stdin });
input.on('close', leave);
input.on('line', line => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch (e) { return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }); }
  handle(msg).catch(e => send({ jsonrpc: '2.0', id: msg.id ?? null, error: { code: -32603, message: e.message } }));
});
